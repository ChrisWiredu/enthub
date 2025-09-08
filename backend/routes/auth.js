// Authentication routes for KNUST Enterprise Hub
const express = require('express');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const { config } = require('../config/env');
const { generateToken, authenticateToken, getUserFromToken } = require('../middleware/auth');

const router = express.Router();
const pool = new Pool(config.database);

// RBAC helpers: map roles to user_roles
async function assignRolesToUser(userId, roleNames) {
    try {
        if (!Array.isArray(roleNames) || roleNames.length === 0) return;
        const roleRes = await pool.query(
            'SELECT id, name FROM roles WHERE name = ANY($1)',
            [roleNames]
        );
        for (const row of roleRes.rows) {
            await pool.query(
                'INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                [userId, row.id]
            );
        }
    } catch (e) {
        console.warn('assignRolesToUser failed:', e.message);
    }
}

async function ensureUserRolesMapping(user) {
    try {
        const check = await pool.query('SELECT 1 FROM user_roles WHERE user_id = $1 LIMIT 1', [user.id]);
        if (check.rows.length === 0) {
            const fallbackRoles = Array.isArray(user.roles) && user.roles.length ? user.roles : ['buyer'];
            await assignRolesToUser(user.id, fallbackRoles);
        }
    } catch (e) {
        console.warn('ensureUserRolesMapping failed:', e.message);
    }
}

// Input validation helpers
const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const validatePassword = (password) => {
    // At least 6 characters, at least one letter and one number
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;
    return passwordRegex.test(password);
};

// Allow any email domain now
const validateKNUSTEmail = (_email) => true;

const validateIndexNumber = (indexNumber) => {
    const indexRegex = /^[0-9]{8,10}$/;
    return indexNumber ? indexRegex.test(indexNumber) : true;
};

// Register new user
router.post('/register', async (req, res) => {
    try {
        // Accept both camelCase and snake_case payloads
        const username = (req.body.username || '').trim();
        const email = (req.body.email || '').trim();
        const password = req.body.password || '';
        const confirmPassword = req.body.confirmPassword || req.body.password_confirmation || '';
        const firstName = (req.body.firstName || req.body.first_name || '').trim();
        const lastName = (req.body.lastName || req.body.last_name || '').trim();
        const indexNumber = (req.body.indexNumber || req.body.index_number || '').toString().trim();
        const hallOfResidence = (req.body.hallOfResidence || req.body.hall_of_residence || '').trim();
        const department = (req.body.department || req.body.department_name || 'N/A').trim();
        const phoneNumber = (req.body.phoneNumber || req.body.phone_number || '').toString().trim();
        const roles = Array.isArray(req.body.roles)
            ? req.body.roles
            : (req.body.role ? [req.body.role] : ['buyer']);

        // Input validation
        const errors = [];

        if (!username || username.length < 3) {
            errors.push('Username must be at least 3 characters long');
        }

        if (!email || !validateEmail(email)) {
            errors.push('Please provide a valid email address');
        }

        // KNUST email requirement removed
        // if (!validateKNUSTEmail(email)) { errors.push('Please use your KNUST email address'); }

        if (!password || !validatePassword(password)) {
            errors.push('Password must be at least 6 characters long and contain at least one letter and one number');
        }

        if (password !== confirmPassword) {
            errors.push('Password confirmation does not match');
        }

        if (!firstName || firstName.length < 2) {
            errors.push('First name must be at least 2 characters long');
        }

        if (!lastName || lastName.length < 2) {
            errors.push('Last name must be at least 2 characters long');
        }

        // Index number no longer required
        if (indexNumber && !validateIndexNumber(indexNumber)) {
            errors.push('Please provide a valid index number (8-10 digits) or leave it blank');
        }

        if (!hallOfResidence) {
            errors.push('Hall of residence is required');
        }

        if (!department) {
            errors.push('Department is required');
        }

        if (!phoneNumber || phoneNumber.length < 9) {
            errors.push('Please provide a valid phone number');
        }

        // Validate roles
        const validRoles = ['buyer', 'seller', 'service_provider', 'admin'];
        if (!Array.isArray(roles) || roles.length === 0) {
            errors.push('At least one role must be selected');
        } else {
            const invalidRoles = roles.filter(role => !validRoles.includes(role));
            if (invalidRoles.length > 0) {
                errors.push(`Invalid roles: ${invalidRoles.join(', ')}`);
            }
        }

        if (errors.length > 0) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: errors 
            });
        }

        // Check if user already exists
        const existingUser = await pool.query(
            'SELECT id FROM users WHERE username = $1 OR email = $2',
            [username, email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({ 
                error: 'User already exists with this username or email' 
            });
        }

        // Hash password
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Add roles column if it doesn't exist (migration) - ignore errors in restricted envs
        try {
            const colCheck = await pool.query(`
                SELECT 1
                FROM information_schema.columns 
                WHERE table_name = 'users' AND column_name = 'roles'
            `);
            if (colCheck.rows.length === 0) {
                await pool.query(`
                    ALTER TABLE users 
                    ADD COLUMN IF NOT EXISTS roles TEXT[] DEFAULT ARRAY['buyer']::TEXT[]
                `);
            }
        } catch (e) {
            console.warn('Skipping roles column migration (insufficient privileges?):', e.message);
            // Continue; INSERT below will still work if column already exists
        }

        // Create user
        const result = await pool.query(`
            INSERT INTO users (
                username, email, password_hash, first_name, last_name,
                index_number, hall_of_residence, department, phone_number, roles
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING id, username, email, first_name, last_name, index_number,
                      hall_of_residence, department, phone_number, roles
        `, [
            username, email, hashedPassword, firstName, lastName,
            (indexNumber === undefined || indexNumber === null ? '' : String(indexNumber)),
            hallOfResidence, department, phoneNumber, roles
        ]);

        const user = result.rows[0];
        await ensureUserRolesMapping(user);

        // Generate JWT token
        const token = generateToken(user);

        // Set secure cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        // Attach roles/capabilities to response
        const requestedRoles = Array.isArray(roles) && roles.length ? roles : ['buyer'];
        let assignedRoles = requestedRoles;
        try {
            const { getUserContext } = require('../middleware/rbac');
            const ctx = await getUserContext(user.id);
            assignedRoles = ctx.roles?.length ? ctx.roles : requestedRoles;
            return res.status(201).json({
                message: 'Registration successful! Welcome to KNUST Enterprise Hub!',
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    indexNumber: user.index_number,
                    hallOfResidence: user.hall_of_residence,
                    department: user.department,
                    phoneNumber: user.phone_number,
                    roles: assignedRoles,
                    isSellerVerified: false,
                    businessVerified: false, // New users don't have verified businesses yet
                    capabilities: ctx.capabilities
                },
                token
            });
        } catch (_) {
            return res.status(201).json({
                message: 'Registration successful! Welcome to KNUST Enterprise Hub!',
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    indexNumber: user.index_number,
                    hallOfResidence: user.hall_of_residence,
                    department: user.department,
                    phoneNumber: user.phone_number,
                    roles: assignedRoles,
                    isSellerVerified: false,
                    businessVerified: false // New users don't have verified businesses yet
                },
                token
            });
        }

    } catch (error) {
        console.error('Registration error:', error);
        const isProd = process.env.NODE_ENV === 'production';
        res.status(500).json({ 
            error: 'Registration failed. Please try again.',
            ...(isProd ? {} : { detail: error.message })
        });
    }
});

// Login user
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ 
                error: 'Username and password are required' 
            });
        }

        // Find user by username or email with business verification status
        const result = await pool.query(`
            SELECT u.id, u.username, u.email, u.password_hash, u.first_name, u.last_name,
                   u.index_number, u.hall_of_residence, u.department, u.phone_number,
                   u.is_verified, u.roles,
                   CASE WHEN b.id IS NOT NULL THEN b.is_verified ELSE false END as business_verified
            FROM users u
            LEFT JOIN businesses b ON u.id = b.owner_id AND b.is_active = true
            WHERE u.username = $1 OR u.email = $1
        `, [username]);

        if (result.rows.length === 0) {
            return res.status(401).json({ 
                error: 'Invalid username or password' 
            });
        }

        const user = result.rows[0];
        await ensureUserRolesMapping(user);

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);

        if (!isValidPassword) {
            return res.status(401).json({ 
                error: 'Invalid username or password' 
            });
        }

        // Generate JWT token
        const token = generateToken(user);

        // Set secure cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        // Update last login (optional)
        await pool.query(
            'UPDATE users SET updated_at = NOW() WHERE id = $1',
            [user.id]
        );

        try {
            const { getUserContext } = require('../middleware/rbac');
            const ctx = await getUserContext(user.id);
            return res.json({
                message: 'Login successful!',
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    indexNumber: user.index_number,
                    hallOfResidence: user.hall_of_residence,
                    department: user.department,
                    phoneNumber: user.phone_number,
                    isVerified: user.is_verified,
                    isSellerVerified: user.is_seller_verified,
                    businessVerified: user.business_verified,
                    roles: ctx.roles,
                    capabilities: ctx.capabilities
                },
                token
            });
        } catch (_) {
            return res.json({
            message: 'Login successful!',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                indexNumber: user.index_number,
                hallOfResidence: user.hall_of_residence,
                department: user.department,
                phoneNumber: user.phone_number,
                isVerified: user.is_verified,
                isSellerVerified: user.is_seller_verified,
                businessVerified: user.business_verified
            },
            token
        });
        }

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            error: 'Login failed. Please try again.' 
        });
    }
});

// Logout user
router.post('/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
});

// Get current user info
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, username, email, first_name, last_name,
                   index_number, hall_of_residence, department, phone_number,
                   is_verified, is_seller_verified, profile_picture_url, created_at
            FROM users 
            WHERE id = $1
        `, [req.user.id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = result.rows[0];
        let payload = {
                id: user.id,
                username: user.username,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                indexNumber: user.index_number,
                hallOfResidence: user.hall_of_residence,
                department: user.department,
                phoneNumber: user.phone_number,
                isVerified: user.is_verified,
                isSellerVerified: user.is_seller_verified,
                profilePictureUrl: user.profile_picture_url,
                createdAt: user.created_at
        };
        try {
            const { getUserContext } = require('../middleware/rbac');
            const ctx = await getUserContext(user.id);
            payload.roles = ctx.roles;
            payload.capabilities = ctx.capabilities;
            // Compute best role for convenience
            const priority = ['admin','seller','service_provider','buyer'];
            payload.role = (ctx.roles || []).sort((a,b) => priority.indexOf(a) - priority.indexOf(b))[0] || 'buyer';
        } catch (_) {}

        // Check if user has at least one registered business
        try {
            const biz = await pool.query('SELECT 1 FROM businesses WHERE owner_id = $1 LIMIT 1', [user.id]);
            payload.businessRegistered = biz.rows.length > 0;
        } catch (_) {
            payload.businessRegistered = false;
        }

        res.json({ user: payload });

    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to get user information' });
    }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            hallOfResidence,
            department,
            phoneNumber,
            profilePictureUrl
        } = req.body;

        const result = await pool.query(`
            UPDATE users 
            SET first_name = COALESCE($1, first_name),
                last_name = COALESCE($2, last_name),
                hall_of_residence = COALESCE($3, hall_of_residence),
                department = COALESCE($4, department),
                phone_number = COALESCE($5, phone_number),
                profile_picture_url = COALESCE($6, profile_picture_url),
                updated_at = NOW()
            WHERE id = $7
            RETURNING id, username, email, first_name, last_name,
                      hall_of_residence, department, phone_number, profile_picture_url
        `, [firstName, lastName, hallOfResidence, department, phoneNumber, profilePictureUrl, req.user.id]);

        const user = result.rows[0];

        res.json({
            message: 'Profile updated successfully',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                hallOfResidence: user.hall_of_residence,
                department: user.department,
                phoneNumber: user.phone_number,
                profilePictureUrl: user.profile_picture_url
            }
        });

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// Change password
router.put('/change-password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({ 
                error: 'All password fields are required' 
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ 
                error: 'New password confirmation does not match' 
            });
        }

        if (!validatePassword(newPassword)) {
            return res.status(400).json({ 
                error: 'New password must be at least 6 characters long and contain at least one letter and one number' 
            });
        }

        // Get current password hash
        const result = await pool.query(
            'SELECT password_hash FROM users WHERE id = $1',
            [req.user.id]
        );

        const user = result.rows[0];

        // Verify current password
        const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);

        if (!isValidPassword) {
            return res.status(401).json({ 
                error: 'Current password is incorrect' 
            });
        }

        // Hash new password
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

        // Update password
        await pool.query(
            'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
            [hashedPassword, req.user.id]
        );

        res.json({ message: 'Password changed successfully' });

    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
});

// Verify token endpoint (for frontend to check if user is still logged in)
router.get('/verify', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const headerToken = authHeader && authHeader.split(' ')[1];
    const cookieToken = req.cookies?.token;
    
    const token = headerToken || cookieToken;
    
    if (!token) {
        return res.status(401).json({ valid: false, message: 'No token provided' });
    }
    
    const user = getUserFromToken(token);
    
    if (!user) {
        return res.status(401).json({ valid: false, message: 'Invalid token' });
    }
    
    try {
        const { getUserContext } = require('../middleware/rbac');
        const ctx = await getUserContext(user.id);
        return res.json({ valid: true, user: { ...user, roles: ctx.roles, capabilities: ctx.capabilities } });
    } catch (e) {
        console.warn('RBAC context fetch failed:', e.message);
        return res.json({ valid: true, user });
    }
});

module.exports = router;
