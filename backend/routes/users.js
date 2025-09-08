const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { authenticateToken } = require('../middleware/auth');
const { authorizeRole, getUserContext } = require('../middleware/rbac');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'knust_enterprise_hub',
  password: process.env.DB_PASSWORD || 'yourpassword',
  port: process.env.DB_PORT || 5432,
});

// Get all users
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, username, email, first_name, last_name, index_number, 
             hall_of_residence, department, phone_number, created_at
      FROM users
      ORDER BY created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching users' });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT id, username, email, first_name, last_name, index_number, 
             hall_of_residence, department, phone_number, created_at
      FROM users
      WHERE id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching user' });
  }
});

// Create new user
router.post('/', async (req, res) => {
  try {
    const {
      username,
      email,
      password_hash,
      first_name,
      last_name,
      index_number,
      hall_of_residence,
      department,
      phone_number
    } = req.body;

    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email, username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const result = await pool.query(`
      INSERT INTO users (username, email, password_hash, first_name, last_name, 
                        index_number, hall_of_residence, department, phone_number)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, username, email, first_name, last_name, index_number, 
                hall_of_residence, department, phone_number, created_at
    `, [username, email, password_hash, first_name, last_name, 
         index_number, hall_of_residence, department, phone_number]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error creating user' });
  }
});

// Update user
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      first_name,
      last_name,
      hall_of_residence,
      department,
      phone_number
    } = req.body;

    const result = await pool.query(`
      UPDATE users 
      SET first_name = $1, last_name = $2, hall_of_residence = $3, 
          department = $4, phone_number = $5, updated_at = NOW()
      WHERE id = $6
      RETURNING id, username, email, first_name, last_name, index_number, 
                hall_of_residence, department, phone_number, created_at
    `, [first_name, last_name, hall_of_residence, department, phone_number, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error updating user' });
  }
});

// Delete user
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error deleting user' });
  }
});

// Get user businesses
router.get('/:id/businesses', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT b.*, 
             COUNT(DISTINCT p.id) as product_count,
             AVG(r.rating) as average_rating,
             COUNT(r.id) as review_count
      FROM businesses b
      LEFT JOIN products p ON b.id = p.business_id
      LEFT JOIN reviews r ON b.id = r.business_id
      WHERE b.owner_id = $1
      GROUP BY b.id
      ORDER BY b.created_at DESC
    `, [id]);
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching user businesses' });
  }
});

// Get user orders
router.get('/:id/orders', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT o.*, b.name as business_name
      FROM orders o
      JOIN businesses b ON o.business_id = b.id
      WHERE o.user_id = $1
      ORDER BY o.created_at DESC
    `, [id]);
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching user orders' });
  }
});

// Change current user's role (MVP: one-way Buyer -> Seller)
router.put('/me/role', authenticateToken, async (req, res) => {
  try {
    const { newRole } = req.body || {};

    if (newRole !== 'seller') {
      return res.status(400).json({ error: 'Invalid role change' });
    }

    const userId = req.user.id;

    // Fetch current roles
    const rolesRes = await pool.query(`
      SELECT r.name
      FROM user_roles ur
      JOIN roles r ON r.id = ur.role_id
      WHERE ur.user_id = $1
    `, [userId]);
    const currentRoles = rolesRes.rows.map(r => r.name);

    // Disallow downgrade or re-applying
    if (currentRoles.includes('seller')) {
      return res.status(400).json({ error: 'Sellers cannot downgrade to buyer' });
    }

    // Assign seller role in mapping table
    await pool.query(`
      INSERT INTO user_roles (user_id, role_id)
      SELECT $1, r.id FROM roles r WHERE r.name = 'seller'
      ON CONFLICT DO NOTHING
    `, [userId]);

    // Ensure users.roles array includes seller and reset verification flag
    const updatedUserRes = await pool.query(`
      UPDATE users 
      SET roles = CASE 
          WHEN roles @> ARRAY['seller']::text[] THEN roles 
          ELSE ARRAY(SELECT DISTINCT unnest(roles || ARRAY['seller'])) 
        END,
          is_seller_verified = false,
          updated_at = NOW()
      WHERE id = $1
      RETURNING id, username, email, first_name, last_name, roles, is_seller_verified
    `, [userId]);

    // Build enriched context
    let ctx = { roles: [] };
    try {
      ctx = await getUserContext(userId);
    } catch (_) {}

    return res.json({ 
      message: 'Role updated to seller. Please verify before creating a business.',
      user: {
        id: updatedUserRes.rows[0]?.id || userId,
        username: updatedUserRes.rows[0]?.username,
        email: updatedUserRes.rows[0]?.email,
        firstName: updatedUserRes.rows[0]?.first_name,
        lastName: updatedUserRes.rows[0]?.last_name,
        roles: ctx.roles?.length ? ctx.roles : (updatedUserRes.rows[0]?.roles || []),
        isSellerVerified: updatedUserRes.rows[0]?.is_seller_verified || false
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to change role' });
  }
});

// User authentication (basic)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // In a real app, you'd hash the password and compare with stored hash
    const result = await pool.query(
      'SELECT id, username, email, first_name, last_name FROM users WHERE email = $1',
      [email]
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // For demo purposes, accept any password
    // In production, verify password hash
    res.json({
      message: 'Login successful',
      user: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error during login' });
  }
});

// Admin endpoints: review role verifications
router.get('/verifications', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT uv.*, u.username, u.email, b.name as business_name
      FROM user_verifications uv
      JOIN users u ON u.id = uv.user_id
      LEFT JOIN businesses b ON b.owner_id = u.id AND b.is_active = true
      ORDER BY uv.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching verifications' });
  }
});

// Simple verify-as-seller (MVP auto-verify)
router.post('/:id/verify-seller', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    // Only owner or admin can verify (MVP: allow self)
    if (String(req.user.id) !== String(id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const updated = await pool.query(
      `UPDATE users SET is_seller_verified = true, updated_at = NOW() WHERE id = $1 RETURNING id, username, email, is_seller_verified`,
      [id]
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    return res.json({ message: 'Seller verified', user: updated.rows[0] });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Failed to verify seller' });
  }
});

router.post('/verifications', authenticateToken, async (req, res) => {
  try {
    const { role, imagesBase64 = [] } = req.body;
    if (!['seller','service_provider'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role for verification' });
    }
    const result = await pool.query(
      `INSERT INTO user_verifications (user_id, role, images_base64) VALUES ($1, $2, $3) RETURNING *`,
      [req.user.id, role, imagesBase64]
    );
    // For seller role, persist the first image as student_id_url on users table for admin preview
    try {
      if (role === 'seller' && Array.isArray(imagesBase64) && imagesBase64[0]) {
        await pool.query(`UPDATE users SET student_id_url = $1, updated_at = NOW() WHERE id = $2`, [imagesBase64[0], req.user.id]);
      }
    } catch (_) {}
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error submitting verification' });
  }
});

// Business verification endpoints
router.post('/business-verifications', authenticateToken, async (req, res) => {
  try {
    const { business_id, imagesBase64 = [] } = req.body;
    
    if (!business_id) {
      return res.status(400).json({ error: 'Business ID is required' });
    }
    
    if (!Array.isArray(imagesBase64) || imagesBase64.length === 0) {
      return res.status(400).json({ error: 'At least one verification image is required' });
    }
    
    // Check if user owns the business
    const businessResult = await pool.query(
      'SELECT id FROM businesses WHERE id = $1 AND owner_id = $2 AND is_active = true',
      [business_id, req.user.id]
    );
    
    if (businessResult.rows.length === 0) {
      return res.status(403).json({ error: 'You can only verify your own businesses' });
    }
    
    // Check if there's already a pending verification for this business
    const existingVerification = await pool.query(
      'SELECT id FROM business_verifications WHERE business_id = $1 AND status = $2',
      [business_id, 'pending']
    );
    
    if (existingVerification.rows.length > 0) {
      return res.status(400).json({ error: 'A verification request is already pending for this business' });
    }
    
    const result = await pool.query(
      `INSERT INTO business_verifications (business_id, user_id, images_base64) VALUES ($1, $2, $3) RETURNING *`,
      [business_id, req.user.id, imagesBase64]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error submitting business verification' });
  }
});

router.get('/business-verifications/:business_id', authenticateToken, async (req, res) => {
  try {
    const { business_id } = req.params;
    
    // Check if user owns the business
    const businessResult = await pool.query(
      'SELECT id FROM businesses WHERE id = $1 AND owner_id = $2 AND is_active = true',
      [business_id, req.user.id]
    );
    
    if (businessResult.rows.length === 0) {
      return res.status(403).json({ error: 'You can only view verifications for your own businesses' });
    }
    
    const result = await pool.query(
      'SELECT * FROM business_verifications WHERE business_id = $1 ORDER BY created_at DESC',
      [business_id]
    );
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error fetching business verification status' });
  }
});

router.put('/verifications/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'approved' | 'rejected'
    if (!['approved','rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const updated = await pool.query(
      `UPDATE user_verifications SET status = $1, reviewer_id = $2, reviewed_at = NOW() WHERE id = $3 RETURNING *`,
      [status, req.user.id, id]
    );
    if (updated.rows.length === 0) return res.status(404).json({ error: 'Verification not found' });

    // If approved, ensure the role is assigned
    if (status === 'approved') {
      const v = updated.rows[0];
      // Assign role to user if not already
      await pool.query(`
        INSERT INTO user_roles (user_id, role_id)
        SELECT $1, r.id FROM roles r WHERE r.name = $2
        ON CONFLICT DO NOTHING
      `, [v.user_id, v.role]);

      // If seller verification, mark user as seller verified
      if (v.role === 'seller') {
        await pool.query(
          `UPDATE users SET is_seller_verified = true, updated_at = NOW() WHERE id = $1`,
          [v.user_id]
        );
      }
    }

    res.json(updated.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error updating verification status' });
  }
});

module.exports = router;

// Augment with user context endpoint
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const ctx = await getUserContext(req.user.id);
    res.json({ id: req.user.id, roles: ctx.roles, capabilities: ctx.capabilities });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch user context' });
  }
});
