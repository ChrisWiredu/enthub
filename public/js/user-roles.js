// User Roles Management for KNUST Enterprise Hub

class UserRoleManager {
    constructor() {
        this.userRoles = {
            'buyer': {
                name: 'Buyer',
                permissions: ['view_businesses', 'place_orders', 'write_reviews', 'manage_cart'],
                description: 'Can browse and purchase from businesses',
                icon: 'fas fa-shopping-cart'
            },
            'seller': {
                name: 'Seller',
                permissions: ['view_businesses', 'manage_business', 'view_orders', 'respond_reviews'],
                description: 'Can register and manage their business',
                icon: 'fas fa-store'
            },
            'service_provider': {
                name: 'Service Provider',
                permissions: ['view_businesses', 'manage_services', 'accept_bookings', 'manage_schedule'],
                description: 'Provides services like tutoring, design, etc.',
                icon: 'fas fa-handshake'
            },
            'admin': {
                name: 'Administrator',
                permissions: ['all'],
                description: 'Full platform access and management',
                icon: 'fas fa-shield-alt'
            }
        };
        
        this.initializeRoleSystem();
    }
    
    initializeRoleSystem() {
        // Add role selection to registration if needed
        this.setupRoleSelectionModal();
        
        // Setup role upgrade functionality
        this.setupRoleUpgrade();
    }
    
    // Get user roles
    getUserRoles(user) {
        if (!user) return ['buyer'];
        return user.roles || [user.role || 'buyer'];
    }
    
    // Check if user has permission
    hasPermission(user, permission) {
        const roles = this.getUserRoles(user);
        
        for (const role of roles) {
            const roleData = this.userRoles[role];
            if (roleData && (roleData.permissions.includes(permission) || roleData.permissions.includes('all'))) {
                return true;
            }
        }
        
        return false;
    }
    
    // Check if user has role
    hasRole(user, role) {
        const roles = this.getUserRoles(user);
        return roles.includes(role);
    }
    
    // Add role to user
    addRole(userId, role) {
        // In a real app, this would make an API call
        console.log(`Adding role ${role} to user ${userId}`);
        
        // For demo purposes, update current user if it matches
        if (window.authManager && window.authManager.currentUser && window.authManager.currentUser.id === userId) {
            const currentRoles = this.getUserRoles(window.authManager.currentUser);
            if (!currentRoles.includes(role)) {
                currentRoles.push(role);
                window.authManager.currentUser.roles = currentRoles;
                this.updateUserRoleDisplay();
                showAlert(`${this.userRoles[role].name} role added successfully!`, 'success');
            }
        }
    }
    
    // Setup role selection modal
    setupRoleSelectionModal() {
        // This can be called during registration to let users select additional roles
    }
    
    // Show role selection modal
    showRoleSelectionModal(currentRoles = ['buyer']) {
        const modalHTML = `
            <div class="modal fade" id="roleSelectionModal" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-primary text-white">
                            <h5 class="modal-title">
                                <i class="fas fa-user-tag me-2"></i>Select Your Roles
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="alert alert-info">
                                <i class="fas fa-info-circle me-2"></i>
                                <strong>Choose your roles in the KNUST Enterprise Hub community:</strong><br>
                                You can select multiple roles based on what you want to do on the platform.
                            </div>
                            
                            <div class="row">
                                ${Object.entries(this.userRoles).filter(([key]) => key !== 'admin').map(([key, role]) => `
                                    <div class="col-md-6 mb-3">
                                        <div class="card role-card h-100" data-role="${key}">
                                            <div class="card-body text-center">
                                                <i class="${role.icon} fa-3x text-primary mb-3"></i>
                                                <h5 class="card-title">${role.name}</h5>
                                                <p class="card-text text-muted">${role.description}</p>
                                                <div class="form-check">
                                                    <input class="form-check-input" type="checkbox" id="role_${key}" 
                                                           ${currentRoles.includes(key) ? 'checked' : ''}>
                                                    <label class="form-check-label" for="role_${key}">
                                                        Select this role
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                            
                            <div class="alert alert-warning">
                                <i class="fas fa-exclamation-triangle me-2"></i>
                                <strong>Note:</strong> Some roles require verification:
                                <ul class="mb-0 mt-2">
                                    <li><strong>Seller:</strong> Requires student ID verification</li>
                                    <li><strong>Service Provider:</strong> May require skill verification</li>
                                </ul>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" class="btn btn-primary" onclick="saveSelectedRoles()">
                                <i class="fas fa-save me-2"></i>Save Roles
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        const modal = new bootstrap.Modal(document.getElementById('roleSelectionModal'));
        modal.show();
        
        // Remove modal from DOM when hidden
        document.getElementById('roleSelectionModal').addEventListener('hidden.bs.modal', () => {
            document.getElementById('roleSelectionModal').remove();
        });
        
        // Add click handlers for role cards
        document.querySelectorAll('.role-card').forEach(card => {
            card.addEventListener('click', () => {
                const checkbox = card.querySelector('input[type="checkbox"]');
                checkbox.checked = !checkbox.checked;
            });
        });
    }
    
    // Setup role upgrade functionality
    setupRoleUpgrade() {
        // Add role upgrade button to user profile
        this.addRoleUpgradeButton();
    }
    
    // Add role upgrade button
    addRoleUpgradeButton() {
        // This would be called when profile modal is shown
        const profileContent = document.querySelector('#profileModal .modal-body');
        if (profileContent && window.authManager && window.authManager.currentUser) {
            const upgradeButton = document.createElement('button');
            upgradeButton.className = 'btn btn-outline-primary w-100 mt-3';
            upgradeButton.innerHTML = '<i class="fas fa-arrow-up me-2"></i>Manage Roles';
            upgradeButton.onclick = () => this.showRoleUpgradeModal();
            
            // Add after user info if not already present
            if (!profileContent.querySelector('.role-upgrade-btn')) {
                upgradeButton.classList.add('role-upgrade-btn');
                profileContent.appendChild(upgradeButton);
            }
        }
    }
    
    // Show role upgrade modal
    showRoleUpgradeModal() {
        const currentUser = window.authManager?.currentUser;
        if (!currentUser) return;
        
        const currentRoles = this.getUserRoles(currentUser);
        
        this.showRoleSelectionModal(currentRoles);
    }
    
    // Update user role display
    updateUserRoleDisplay() {
        const currentUser = window.authManager?.currentUser;
        if (!currentUser) return;
        
        const roles = this.getUserRoles(currentUser);
        const roleNames = roles.map(role => this.userRoles[role]?.name || role).join(', ');
        
        // Update profile modal if it exists
        const profileRole = document.querySelector('#profileRole');
        if (profileRole) {
            profileRole.textContent = roleNames;
        }
        
        // Update navigation based on roles
        this.updateNavigationForRoles(roles);
    }
    
    // Update navigation based on user roles
    updateNavigationForRoles(roles) {
        // Do not inject role-specific items into the top navbar in MVP.
        // The auth dropdown (auth.js) handles role-based links.
        const navbar = document.querySelector('.navbar-nav');
        if (!navbar) return;
        document.querySelectorAll('.role-nav-item').forEach(item => item.remove());
    }
    
    // Get role requirements for actions
    getRoleRequirements(action) {
        const requirements = {
            'register_business': ['seller'],
            'offer_service': ['service_provider'],
            'manage_platform': ['admin'],
            'verify_users': ['admin'],
            'view_analytics': ['admin', 'seller', 'service_provider']
        };
        
        return requirements[action] || [];
    }
    
    // Check if user can perform action
    canPerformAction(user, action) {
        const requiredRoles = this.getRoleRequirements(action);
        if (requiredRoles.length === 0) return true;
        
        const userRoles = this.getUserRoles(user);
        return requiredRoles.some(role => userRoles.includes(role));
    }
}

// Save selected roles
window.saveSelectedRoles = function() {
    const selectedRoles = [];
    document.querySelectorAll('#roleSelectionModal input[type="checkbox"]:checked').forEach(checkbox => {
        const role = checkbox.id.replace('role_', '');
        selectedRoles.push(role);
    });
    
    if (selectedRoles.length === 0) {
        showAlert('Please select at least one role', 'warning');
        return;
    }
    
    // Update current user roles
    if (window.authManager && window.authManager.currentUser) {
        window.authManager.currentUser.roles = selectedRoles;
        window.userRoleManager.updateUserRoleDisplay();
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('roleSelectionModal'));
        modal.hide();
        
        showAlert('Roles updated successfully!', 'success');
        
        // Check if verification is needed for new roles
        if (selectedRoles.includes('seller') && !window.authManager.currentUser.verified) {
            setTimeout(() => {
                showAlert('Seller role requires verification. Please complete your profile verification.', 'info');
            }, 1000);
        }
    }
}

// Role-specific dashboard functions
window.showSellerDashboard = function() {
    window.location.href = 'seller-dashboard.html';
}

window.showServiceDashboard = function() {
    // For now, redirect to seller dashboard until service dashboard is created
    window.location.href = 'seller-dashboard.html';
}

window.showAdminPanel = function() {
    // Create admin panel or redirect to seller dashboard with admin view
    window.location.href = 'admin.html';
}

// Auto-redirect after login/registration based on roles
window.redirectBasedOnRoles = function(userRoles) {
    if (!userRoles || userRoles.length === 0) {
        // Default buyer role - go to marketplace
        window.location.href = 'marketplace.html';
        return;
    }
    
    // Priority: Admin > Seller > Service Provider > Buyer
    if (userRoles.includes('admin')) {
        window.location.href = 'admin.html';
    } else {
        // Non-admins go to home
        window.location.href = 'index.html';
    }
}

// Helper function to check seller business status
function checkSellerBusinessStatus() {
    try {
        const currentUser = window.authManager?.currentUser;
        if (!currentUser) return false;
        
        // Check if user has a verified business
        return currentUser.businessVerified || false;
    } catch (error) {
        console.error('Error checking business status:', error);
        return false;
    }
}

// Initialize role manager
window.userRoleManager = new UserRoleManager();

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Update role display when auth state changes
    if (window.authManager) {
        const originalUpdateUI = window.authManager.updateUI;
        window.authManager.updateUI = function() {
            originalUpdateUI.call(this);
            if (window.userRoleManager) {
                window.userRoleManager.updateUserRoleDisplay();
            }
        };
    }
});

// Export for use in other modules
window.UserRoleManager = UserRoleManager;
