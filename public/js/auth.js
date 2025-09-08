// Authentication system for KNUST Enterprise Hub Frontend

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.token = null;
        this.initialized = false;
        this.init();
    }

    // Update navbar role-based visibility (MVP helper)
    updateNavbar(user) {
        try {
            const dropdown = document.getElementById('user-dropdown') || document.getElementById('authNavText');
            const sellerLinks = document.querySelectorAll('.nav-seller');
            const buyerLinks = document.querySelectorAll('.nav-buyer');
            const myOrdersLink = document.getElementById('nav-my-orders');
            const registerBusinessLink = document.getElementById('nav-register-business');
            const myBusinessLink = document.getElementById('nav-my-business');
            const verifySellerLink = document.getElementById('nav-verify-seller');

            // Hide everything by default
            sellerLinks.forEach(el => el.style.display = 'none');
            buyerLinks.forEach(el => el.style.display = 'none');
            if (myOrdersLink) myOrdersLink.style.display = 'none';
            if (registerBusinessLink) registerBusinessLink.style.display = 'none';
            if (myBusinessLink) myBusinessLink.style.display = 'none';
            if (verifySellerLink) verifySellerLink.style.display = 'none';

            // My Orders is ALWAYS visible when logged in
            const role = user.role || (Array.isArray(user.roles) ? (['admin','seller','service_provider','buyer'].find(r => user.roles.includes(r)) || 'buyer') : 'buyer');
            const isAdmin = role === 'admin';
            if (!isAdmin) {
                if (myOrdersLink) myOrdersLink.style.display = 'block';
            }

            // Seller logic based on verification and business status
            if (role === 'seller') {
                const isVerified = !!user.isSellerVerified;
                const hasBiz = !!user.businessRegistered;
                
                if (!isVerified) {
                    if (verifySellerLink) verifySellerLink.style.display = 'block';
                } else if (isVerified && !hasBiz) {
                    if (registerBusinessLink) registerBusinessLink.style.display = 'block';
                } else if (isVerified && hasBiz) {
                    if (myBusinessLink) myBusinessLink.style.display = 'block';
                }
            }

            if (dropdown) dropdown.textContent = user.username || user.firstName || 'User';
        } catch (_) {}
    }

    async init() {
        // Check if user is already logged in
        await this.checkAuthStatus();
        this.updateUI();
        this.setupEventListeners();
        this.initialized = true;
    }

    // Check authentication status
    async checkAuthStatus() {
        try {
            // Check for token in localStorage first
            const storedToken = localStorage.getItem('token');
            
            if (!storedToken) {
                this.currentUser = null;
                this.token = null;
                return false;
            }

            // Verify token with backend
            const response = await fetch('/api/auth/verify', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${storedToken}`
                },
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                if (data.valid && data.user) {
                    this.currentUser = data.user;
                    this.token = storedToken;
                    // Enrich current user with /auth/me (flags: role, isSellerVerified, businessRegistered)
                    try {
                        const me = await fetch('/api/auth/me', {
                            headers: { 'Authorization': `Bearer ${storedToken}` },
                            credentials: 'include'
                        }).then(r => r.ok ? r.json() : null);
                        if (me?.user) {
                            this.currentUser = { ...this.currentUser, ...me.user };
                        } else {
                            // Fallback: merge full stored user to preserve profile fields when /me is unavailable
                            const storedUserRaw = localStorage.getItem('currentUser');
                            const storedUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;
                            if (storedUser) {
                                this.currentUser = { ...storedUser, ...this.currentUser };
                            }
                        }
                        // Persist enriched user
                        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                    } catch (_) {}
                    return true;
                }
            }
        } catch (error) {
            console.error('Auth check failed:', error);
        }

        // Fallback to localStorage user if backend verify is unavailable
        try {
            const storedUser = localStorage.getItem('currentUser');
            if (storedUser) {
                this.currentUser = JSON.parse(storedUser);
                this.token = localStorage.getItem('token');
                return true;
            }
        } catch (_) {}

        // Clear invalid auth data
        this.currentUser = null;
        this.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        return false;
    }

    // Optional initializer used by some pages
    async initializeAuth() {
        await this.checkAuthStatus();
        this.updateUI();
    }

    // Check if current user has at least one registered business (client-side store)
    userHasBusiness(userId) {
        try {
            const raw = localStorage.getItem('businessRegistrations');
            if (!raw) return false;
            const regs = JSON.parse(raw);
            if (!Array.isArray(regs)) return false;
            return regs.some(r => String(r.userId) === String(userId));
        } catch (_) {
            return false;
        }
    }

    // Update UI based on authentication status
    updateUI() {
        const authNavLink = document.getElementById('authNavLink');
        const authNavText = document.getElementById('authNavText');
        const userDropdownAnchor = document.getElementById('user-dropdown');
        const authDropdownMenu = document.getElementById('authDropdownMenu');
        
        // Also update any standalone login/register links to use modals
        this.updateStandaloneAuthLinks();
        
        if (this.currentUser) {
            // User is logged in - update the welcome text and dropdown
            if (authNavText) {
                const displayName = this.currentUser.firstName || this.currentUser.username || 'User';
                authNavText.textContent = displayName;
            }
            if (userDropdownAnchor) {
                const displayName = this.currentUser.username || this.currentUser.firstName || 'User';
                userDropdownAnchor.textContent = displayName;
            }

            // Update dropdown menu for logged in user
            if (authDropdownMenu) {
                const userRoles = this.currentUser.roles || ['buyer'];
                const isSeller = userRoles.includes('seller');
                const isServiceProvider = userRoles.includes('service_provider');
                const isAdmin = userRoles.includes('admin');
                const displayName = `${this.currentUser.firstName || ''} ${this.currentUser.lastName || ''}`.trim() || (this.currentUser.username || 'User');
                const emailText = this.currentUser.email || '';
                const hasBusiness = this.userHasBusiness(this.currentUser.id);
                const isSellerVerified = !!this.currentUser.isSellerVerified;

                if (isAdmin) {
                    authDropdownMenu.innerHTML = `
                        <li class="px-3 py-2">
                            <div class="d-flex align-items-start">
                                <div class="me-2 bg-light rounded-circle d-flex align-items-center justify-content-center" style="width:36px;height:36px;">
                                    <i class="fas fa-user text-secondary"></i>
                                </div>
                                <div class="small">
                                    <div class="fw-semibold text-dark">${displayName}</div>
                                    ${emailText ? `<div class="text-muted">${emailText}</div>` : ''}
                                </div>
                            </div>
                        </li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item" href="profile.html" id="profileLink">
                            <i class="fas fa-user me-2"></i> Profile
                        </a></li>
                        <li><a class="dropdown-item" href="admin.html" id="nav-admin-dashboard">
                            <i class="fas fa-shield-alt me-2"></i> Admin Dashboard
                        </a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item text-danger" href="#" id="logoutBtn">
                            <i class="fas fa-sign-out-alt me-2"></i> Logout
                        </a></li>
                    `;
                } else {
                    authDropdownMenu.innerHTML = `
                        <li class="px-3 py-2">
                            <div class="d-flex align-items-start">
                                <div class="me-2 bg-light rounded-circle d-flex align-items-center justify-content-center" style="width:36px;height:36px;">
                                    <i class="fas fa-user text-secondary"></i>
                                </div>
                                <div class="small">
                                    <div class="fw-semibold text-dark">${displayName}</div>
                                    ${emailText ? `<div class="text-muted">${emailText}</div>` : ''}
                                </div>
                            </div>
                        </li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item" href="profile.html" id="profileLink">
                            <i class="fas fa-user me-2"></i> Profile
                        </a></li>
                        <li><a class="dropdown-item" href="marketplace.html">
                            <i class="fas fa-shopping-bag me-2"></i> Marketplace
                        </a></li>
                        <li><a class="dropdown-item" href="buyer-dashboard.html" id="nav-my-orders">
                            <i class="fas fa-shopping-cart me-2"></i> My Orders
                        </a></li>
                        <li><a class="dropdown-item nav-seller" href="#" id="nav-verify-seller">
                            <i class="fas fa-id-card me-2"></i> Verify as Seller
                        </a></li>
                        <li><a class="dropdown-item nav-seller" href="register-business.html" id="nav-register-business">
                            <i class="fas fa-file-signature me-2"></i> Register Business
                        </a></li>
                        <li><a class="dropdown-item nav-seller" href="seller-dashboard.html" id="nav-my-business" data-visible-for="seller,service_provider">
                            <i class="fas fa-store me-2"></i> My Business
                        </a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item text-danger" href="#" id="logoutBtn">
                            <i class="fas fa-sign-out-alt me-2"></i> Logout
                        </a></li>
                    `;
                }

                // Add event listeners for dropdown items
                document.getElementById('profileLink')?.addEventListener('click', (e) => {
                    // Let the browser navigate to profile.html
                    window.location.href = 'profile.html';
                });

                document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.logout();
                });

                // (Manage Roles removed from dropdown per MVP)

                // Seller verification (MVP: auto-verify)
                const ensureVerifyModal = () => {
                    if (document.getElementById('sellerVerifyModal')) return;
                    document.body.insertAdjacentHTML('beforeend', `
                      <div class="modal fade" id="sellerVerifyModal" tabindex="-1" aria-hidden="true">
                        <div class="modal-dialog">
                          <div class="modal-content">
                            <div class="modal-header"><h5 class="modal-title"><i class="fas fa-id-card me-2"></i>Verify as Seller</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
                            <div class="modal-body">
                              <div class="mb-3">
                                <label class="form-label">Upload Student ID (image)</label>
                                <input type="file" id="studentIdFile" accept="image/*" class="form-control">
                              </div>
                              <div class="mb-3">
                                <label class="form-label">Upload Business Document (optional)</label>
                                <input type="file" id="businessDocFile" accept="image/*,application/pdf" class="form-control">
                              </div>
                              <div id="verifyPreview" class="small text-muted"></div>
                            </div>
                            <div class="modal-footer">
                              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                              <button type="button" class="btn btn-primary" id="submitVerifyBtn">Submit</button>
                            </div>
                          </div>
                        </div>
                      </div>`);
                };
                const readAsBase64 = (file) => new Promise((resolve,reject)=>{ const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=reject; r.readAsDataURL(file); });
                const openVerifyModal = () => {
                    ensureVerifyModal();
                    const modal = new bootstrap.Modal(document.getElementById('sellerVerifyModal'));
                    const btn = document.getElementById('submitVerifyBtn');
                    const newBtn = btn.cloneNode(true);
                    btn.parentNode.replaceChild(newBtn, btn);
                    newBtn.addEventListener('click', async ()=>{
                        try {
                            const idFile = document.getElementById('studentIdFile').files[0];
                            const bizFile = document.getElementById('businessDocFile').files[0];
                            if (!idFile) { showAlert('Please upload your student ID image.', 'warning'); return; }
                            const imagesBase64 = [];
                            imagesBase64.push(await readAsBase64(idFile));
                            if (bizFile) imagesBase64.push(await readAsBase64(bizFile));
                            const resp = await fetch('/api/users/verifications', {
                                method: 'POST',
                                headers: { 'Authorization': `Bearer ${this.token}`, 'Content-Type': 'application/json' },
                                credentials: 'include',
                                body: JSON.stringify({ role: 'seller', imagesBase64 })
                            });
                            const data = await resp.json();
                            if (!resp.ok) throw new Error(data.error || 'Submission failed');
                            modal.hide();
                            showAlert('Verification submitted. Admin will review shortly.', 'success');
                        } catch (e) {
                            showAlert(e.message || 'Failed to submit verification', 'danger');
                        }
                    });
                    modal.show();
                };
                const attachVerifyHandler = (el) => el && el.addEventListener('click', (e) => { e.preventDefault(); openVerifyModal(); });
                attachVerifyHandler(document.getElementById('verifySellerLink'));
                attachVerifyHandler(document.getElementById('nav-verify-seller'));
                
                // Update user role manager display
                if (window.userRoleManager) {
                    window.userRoleManager.updateUserRoleDisplay();
                }

                // Update navigation visibility and role-based content (after role manager to remove any top-nav role items)
                this.updateNavigationVisibility(userRoles);
                this.applyRoleVisibility(userRoles);
                this.enforcePageRoleRequirement(userRoles);
                this.setupRoleProtectedLinks(userRoles);

                // Apply navbar role-based toggles using the requested hooks
                try { this.updateNavbar(this.currentUser); } catch (_) {}
            }

            // Show success welcome message (only once per session)
            if (!sessionStorage.getItem('welcomeShown')) {
                this.showWelcomeMessage();
                sessionStorage.setItem('welcomeShown', 'true');
            }

        } else {
            // User is not logged in - show login/register options
            if (authNavText) {
                authNavText.textContent = 'Sign in / Register';
            }
            if (userDropdownAnchor) {
                userDropdownAnchor.textContent = 'Sign in / Register';
            }

            // Update dropdown menu for guest user
            if (authDropdownMenu) {
                authDropdownMenu.innerHTML = `
                    <li><a class="dropdown-item" href="#" id="loginLink">
                        <i class="fas fa-sign-in-alt me-2"></i> Login
                    </a></li>
                    <li><a class="dropdown-item" href="#" id="registerLink">
                        <i class="fas fa-user-plus me-2"></i> Register
                    </a></li>
                `;

                // Add event listeners for auth links
                document.getElementById('loginLink')?.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.showAuthModal('login');
                });

                document.getElementById('registerLink')?.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.showAuthModal('register');
                });
            }

            // Hide seller-only content for guests and enforce page guards
            this.applyRoleVisibility([]);
            this.enforcePageRoleRequirement([]);
            this.setupRoleProtectedLinks([]);
        }
    }

    // Update standalone auth links to use modals instead of redirecting to pages
    updateStandaloneAuthLinks() {
        // Find all login/register links and convert them to modal triggers
        const loginLinks = document.querySelectorAll('a[href="login.html"], a[href*="login.html"]');
        const registerLinks = document.querySelectorAll('a[href="register.html"], a[href*="register.html"]');
        
        loginLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.showAuthModal('login');
            });
        });
        
        registerLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.showAuthModal('register');
            });
        });
        
        // Also handle any buttons that might redirect to auth pages
        const loginButtons = document.querySelectorAll('button[onclick*="login.html"]');
        const registerButtons = document.querySelectorAll('button[onclick*="register.html"]');
        
        loginButtons.forEach(button => {
            button.onclick = (e) => {
                e.preventDefault();
                this.showAuthModal('login');
            };
        });
        
        registerButtons.forEach(button => {
            button.onclick = (e) => {
                e.preventDefault();
                this.showAuthModal('register');
            };
        });
    }

    // Legacy custom dropdown removed (use Bootstrap dropdown in HTML)
    createUserDropdown() {}

    // Setup event listeners
    setupEventListeners() {
        // Cart toggle in navbar
        const cartToggle = document.getElementById('cartToggle');
        if (cartToggle) {
            cartToggle.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.cartManager) {
                    window.cartManager.showCart(e);
                }
            });
        }

        // Also support legacy cart anchor with class
        document.querySelectorAll('.nav-cart-item').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.cartManager) window.cartManager.showCart(e);
            });
        });
        // Business registration form handling
        // Skip overriding on dedicated register-business page; that page has its own controller
        const businessForm = document.getElementById('businessRegistrationForm');
        const isBusinessRegPage = ((window.location.pathname || '').toLowerCase().includes('register-business.html'));
        if (businessForm && !isBusinessRegPage) {
            // Remove existing listeners and add auth check (for embedded/legacy forms only)
            const newForm = businessForm.cloneNode(true);
            businessForm.parentNode.replaceChild(newForm, businessForm);

            newForm.addEventListener('submit', (e) => {
                e.preventDefault();
                if (!this.currentUser) {
                    this.showAuthRequiredMessage('register a business');
                    return;
                }
                this.handleBusinessRegistration(e);
            });
        }
    }

    // Show welcome message
    showWelcomeMessage() {
        if (this.currentUser) {
            const displayName = (this.currentUser.firstName && this.currentUser.firstName.trim()) || this.currentUser.username || 'User';
            showAlert(`Welcome back, ${displayName}!`, 'success');
        }
    }

    // Show authentication required message
    showAuthRequiredMessage(action) {
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-info alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3';
        alertDiv.style.zIndex = '1200';
        alertDiv.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="fas fa-info-circle me-2"></i>
                <div>
                    <strong>Authentication Required</strong><br>
                    Please <a href="#" class="alert-link" onclick="authManager.showLoginModal()">login</a> 
                    or <a href="#" class="alert-link" onclick="authManager.showRegisterModal()">register</a> 
                    to ${action}.
                </div>
            </div>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.body.appendChild(alertDiv);

        setTimeout(() => {
            if (alertDiv.parentNode) {
                const bsAlert = bootstrap.Alert.getInstance(alertDiv);
                if (bsAlert) {
                    bsAlert.close();
                } else {
                    alertDiv.remove();
                }
            }
        }, 8000);
    }

    // Show login modal
    showLoginModal() {
        this.createAuthModal('login');
    }

    // Show register modal
    showRegisterModal() {
        this.createAuthModal('register');
    }

    // Ensure profile modal exists in DOM
    ensureProfileModal() {
        if (document.getElementById('profileModal')) return;
        const modalHtml = `
            <div class="modal fade" id="profileModal" tabindex="-1" aria-hidden="true">
              <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                  <div class="modal-header">
                    <h5 class="modal-title"><i class="fas fa-user me-2"></i>My Profile</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                  </div>
                  <div class="modal-body">
                    <form id="profileForm">
                      <div class="row g-3">
                        <div class="col-md-6">
                          <label class="form-label" for="profileFirstName">First Name</label>
                          <input id="profileFirstName" type="text" class="form-control" placeholder="First name">
                        </div>
                        <div class="col-md-6">
                          <label class="form-label" for="profileLastName">Last Name</label>
                          <input id="profileLastName" type="text" class="form-control" placeholder="Last name">
                        </div>
                        <div class="col-md-12">
                          <label class="form-label" for="profileEmail">Email</label>
                          <input id="profileEmail" type="email" class="form-control" placeholder="Email" disabled>
                        </div>
                        <div class="col-md-6">
                          <label class="form-label" for="profilePhone">Phone Number</label>
                          <input id="profilePhone" type="tel" class="form-control" placeholder="257270471">
                        </div>
                        <div class="col-md-6">
                          <label class="form-label" for="profileIndexNumber">Index Number</label>
                          <input id="profileIndexNumber" type="text" class="form-control" placeholder="20512345">
                        </div>
                        <div class="col-md-12">
                          <label class="form-label" for="profileHall">Hall of Residence</label>
                          <select id="profileHall" class="form-select">
                            <option value="">Select your hall</option>
                            <option value="Unity Hall">Unity Hall</option>
                            <option value="University Hall">University Hall</option>
                            <option value="Republic Hall">Republic Hall</option>
                            <option value="Independence Hall">Independence Hall</option>
                            <option value="Queen Elizabeth II Hall">Queen Elizabeth II Hall</option>
                            <option value="Africa Hall">Africa Hall</option>
                            <option value="Jean Nelson Aka Hall">Jean Nelson Aka Hall</option>
                            <option value="Brunei Hall">Brunei Hall</option>
                            <option value="Katanga Hall">Katanga Hall</option>
                            <option value="CCB Hostel">CCB Hostel</option>
                            <option value="Off Campus">Off Campus</option>
                          </select>
                        </div>
                      </div>
                    </form>
                  </div>
                  <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-primary" id="profileSaveBtn">Save Changes</button>
                  </div>
                </div>
              </div>
            </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    // Show profile modal
    showProfileModal() {
        if (!this.currentUser) return;
        this.ensureProfileModal();
        const modalEl = document.getElementById('profileModal');
        const profileModal = new bootstrap.Modal(modalEl);
        this.populateProfileForm();
        this.setupProfileFormHandler();
        profileModal.show();
    }

    // Setup profile form submission handler
    setupProfileFormHandler() {
        const saveButton = document.querySelector('#profileModal #profileSaveBtn');
        if (!saveButton) return;
        const newSaveButton = saveButton.cloneNode(true);
        saveButton.parentNode.replaceChild(newSaveButton, saveButton);
        newSaveButton.addEventListener('click', async (e) => {
            e.preventDefault();
            await this.handleProfileUpdate();
        });
    }

    // Handle profile update
    async handleProfileUpdate() {
        const saveButton = document.querySelector('#profileModal #profileSaveBtn');
        try {
            showButtonLoading(saveButton, 'Saving...');

            const updateData = {
                firstName: document.getElementById('profileFirstName')?.value?.trim(),
                lastName: document.getElementById('profileLastName')?.value?.trim(),
                hallOfResidence: document.getElementById('profileHall')?.value?.trim(),
                phoneNumber: document.getElementById('profilePhone')?.value?.replace(/\D/g, '')?.trim(),
            };

            // Remove empty fields
            Object.keys(updateData).forEach((k) => (updateData[k] ? null : delete updateData[k]));

            const response = await fetch('/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                credentials: 'include',
                body: JSON.stringify(updateData)
            });

            const data = await response.json();
            if (response.ok) {
                this.currentUser = { ...this.currentUser, ...data.user };
                this.updateUI();
                const modal = bootstrap.Modal.getInstance(document.getElementById('profileModal'));
                modal.hide();
                showAlert('Profile updated successfully!', 'success');
            } else {
                throw new Error(data.error || 'Profile update failed');
            }
        } catch (error) {
            console.error('Profile update error:', error);
            showAlert(error.message || 'Failed to update profile. Please try again.', 'danger');
        } finally {
            hideButtonLoading(saveButton);
        }
    }

    // Legacy method - no longer used, kept for compatibility
    createAuthModal(type) {
        console.warn('createAuthModal is deprecated. Use redirectToAuth instead.');
        this.redirectToAuth(type);
    }

    // Legacy modal form builders removed (using dedicated pages)
    getLoginFormHTML() { return ''; }

    getRegisterFormHTML() { return ''; }

    // Handle login
    async handleLogin(event) {
        const submitBtn = document.getElementById('authSubmitBtn');
        
        try {
            showButtonLoading(submitBtn, 'Logging in...');

            const formData = {
                username: document.getElementById('loginUsernameOrEmail').value, // Now accepts username or email
                password: document.getElementById('loginPassword').value
            };

            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                // Store token and user data
                localStorage.setItem('token', data.token);
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                // Capture registration for admin fallback list
                try {
                    const regKey = 'registered_users';
                    const bucket = JSON.parse(localStorage.getItem(regKey) || '[]');
                    if (!bucket.find(u => String(u.id) === String(data.user.id))) {
                        bucket.unshift({ id: data.user.id, username: data.user.username, email: data.user.email, roles: data.user.roles || ['buyer'] });
                        localStorage.setItem(regKey, JSON.stringify(bucket));
                    }
                } catch (_) {}
                this.currentUser = data.user;
                this.token = data.token;

                // Fetch enriched user context and update navbar
                try {
                    const me = await fetch('/api/auth/me', {
                        headers: { 'Authorization': `Bearer ${this.token}` },
                        credentials: 'include'
                    }).then(r => r.ok ? r.json() : null);
                    if (me?.user) {
                        this.currentUser = { ...this.currentUser, ...me.user };
                        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                        this.updateNavbar(this.currentUser);
                    }
                } catch (_) {}

                // Close modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('authModal'));
                if (modal) modal.hide();

                // Update UI
                this.updateUI();

                // Show success message with roles
                const roleNames = (Array.isArray(this.currentUser?.roles) ? this.currentUser.roles : [this.currentUser?.role || 'buyer']).join(', ');
                showAlert(`Welcome back, ${data.user.firstName}! Role(s): ${roleNames}`, 'success');

                // Redirect based on context or user preference (sellers should NOT be forced to register business)
                setTimeout(() => {
                    const intendedUrl = sessionStorage.getItem('intendedUrl');
                    const intended = (intendedUrl || '').toLowerCase();
                    if (intendedUrl && intended && !/register-business\.html/.test(intended)) {
                        sessionStorage.removeItem('intendedUrl');
                        window.location.href = intendedUrl;
                    } else {
                        // Default to home page for all users, including sellers
                        try { sessionStorage.removeItem('intendedUrl'); } catch(_) {}
                        window.location.href = 'index.html';
                    }
                }, 1500);

            } else {
                throw new Error(data.error || 'Login failed');
            }

        } catch (error) {
            console.error('Login error:', error);
            showAlert(error.message || 'Login failed. Please try again.', 'danger');
        } finally {
            hideButtonLoading(submitBtn);
        }
    }

    // Handle registration
    async handleRegister(event) {
        const submitBtn = document.getElementById('authSubmitBtn');
        
        try {
            showButtonLoading(submitBtn, 'Creating account...');

            // Validate passwords match
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('registerConfirmPassword').value;
            
            if (password !== confirmPassword) {
                throw new Error('Passwords do not match');
            }

            // Map to API-friendly payload; omit optional/empty fields
            const payload = {
                username: document.getElementById('registerUsername').value?.trim(),
                email: document.getElementById('registerEmail').value?.trim(),
                first_name: document.getElementById('registerFirstName').value?.trim(),
                last_name: document.getElementById('registerLastName').value?.trim(),
                hall_of_residence: document.getElementById('registerHall').value?.trim(),
                department: document.getElementById('registerDepartment').value?.trim(),
                phone_number: document.getElementById('registerPhone').value?.trim(),
                password: password,
                password_confirmation: confirmPassword
            };
            const idx = document.getElementById('registerIndexNumber')?.value?.trim();
            if (idx) payload.index_number = idx;
            Object.keys(payload).forEach(k => { if (payload[k] === '' || payload[k] == null) delete payload[k]; });

            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify(payload)
            });

            let data = {};
            try { data = await response.json(); } catch(_) { data = {}; }

            if (response.ok) {
                // Store token and user data
                localStorage.setItem('token', data.token);
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                this.currentUser = data.user;
                this.token = data.token;

                // Fetch enriched user context and update navbar
                try {
                    const me = await fetch('/api/auth/me', {
                        headers: { 'Authorization': `Bearer ${this.token}` },
                        credentials: 'include'
                    }).then(r => r.ok ? r.json() : null);
                    if (me?.user) {
                        this.currentUser = { ...this.currentUser, ...me.user };
                        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                        this.updateNavbar(this.currentUser);
                    }
                } catch (_) {}

                // Close modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('authModal'));
                if (modal) modal.hide();

                // Update UI
                this.updateUI();

                // Show success message
                showAlert(`Welcome to KNUST Enterprise Hub, ${data.user.firstName}!`, 'success');

            } else {
                // Handle validation errors from backend
                if (data.details && Array.isArray(data.details)) {
                    throw new Error(data.details.join('\n'));
                } else {
                    throw new Error(data.error || 'Registration failed');
                }
            }

        } catch (error) {
            console.error('Registration error:', error);
            showAlert(error.message || 'Registration failed. Please try again.', 'danger');
        } finally {
            hideButtonLoading(submitBtn);
        }
    }

    // Handle business registration (protected)
    async handleBusinessRegistration(event) {
        // This would use the existing business registration logic
        // but now with authentication
        console.log('Business registration with authenticated user:', this.currentUser);
        
        // Call the existing business registration handler
        // but pass the user ID from the token
        const formData = new FormData(event.target);
        formData.append('owner_id', this.currentUser.id);
        
        // TODO: Implement actual business registration API call
        showAlert('Business registration coming soon with user authentication!', 'info');
    }

    // Populate profile form with current user data
    populateProfileForm() {
        if (!this.currentUser) return;
        const setVal = (id, val) => { const el = document.getElementById(id); if (el && val != null) el.value = val; };
        setVal('profileFirstName', this.currentUser.firstName || '');
        setVal('profileLastName', this.currentUser.lastName || '');
        setVal('profileEmail', this.currentUser.email || '');
        setVal('profilePhone', this.currentUser.phoneNumber || '');
        setVal('profileIndexNumber', this.currentUser.indexNumber || '');
        const hallSelect = document.getElementById('profileHall');
        if (hallSelect && this.currentUser.hallOfResidence) {
            hallSelect.value = this.currentUser.hallOfResidence;
        }
    }

    // Logout
    async logout() {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });

            // Clear local data regardless of response
            this.currentUser = null;
            this.token = null;
            localStorage.removeItem('token');
            sessionStorage.removeItem('welcomeShown');

            // Update UI
            this.updateUI();

            // Show logout message
            showAlert('You have been logged out successfully.', 'info');

            // Redirect to home after a short delay
            setTimeout(() => { window.location.href = 'index.html'; }, 500);

        } catch (error) {
            console.error('Logout error:', error);
            // Still clear local data
            this.currentUser = null;
            this.token = null;
            localStorage.removeItem('token');
            this.updateUI();
            setTimeout(() => { window.location.href = 'index.html'; }, 500);
        }
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!this.currentUser;
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Get auth token
    getToken() {
        return this.token;
    }

    // Redirect to auth pages instead of showing modals
    showAuthModal(type = 'login') {
        this.redirectToAuth(type);
    }
    
    // Redirect to dedicated auth pages
    redirectToAuth(type) {
        if (type === 'login') {
            window.location.href = 'login.html';
        } else if (type === 'register') {
            window.location.href = 'register.html';
        }
    }
    
    // Update navigation visibility based on user roles
    updateNavigationVisibility(userRoles) {
        // Per spec: no main-row role-specific items; only dropdown drives access
        const registerBusinessNav = document.getElementById('register-business-nav');
        if (registerBusinessNav) registerBusinessNav.style.display = 'none';
        const sellNav = document.getElementById('sell-nav');
        if (sellNav) sellNav.style.display = 'none';
        // Remove any previously injected role-nav items
        const roleSpecificItems = document.querySelectorAll('.role-nav-item');
        roleSpecificItems.forEach(item => item.remove());

        // Admins should not see Home, Marketplace, or Cart (keep brand name visible)
        try {
            const isAdmin = Array.isArray(userRoles) && userRoles.includes('admin');
            const toggleItemVisibility = (selector) => {
                document.querySelectorAll(selector).forEach(anchor => {
                    const li = anchor.closest('.nav-item') || anchor;
                    if (isAdmin) {
                        li.classList.add('d-none');
                        li.style.display = 'none';
                    } else {
                        li.classList.remove('d-none');
                        li.style.display = '';
                    }
                });
            };

            // Hide only the Home nav item, not the brand
            toggleItemVisibility('li.nav-item a[href="index.html"]');
            toggleItemVisibility('a[href="marketplace.html"]');

            const cartToggle = document.getElementById('cartToggle');
            if (cartToggle) cartToggle.style.display = isAdmin ? 'none' : '';
            document.querySelectorAll('.nav-cart-item, #cartCount').forEach(el => {
                el.style.display = isAdmin ? 'none' : '';
            });

            // Keep brand visible; disable click for admins
            const brand = document.querySelector('a.navbar-brand[href="index.html"]');
            if (brand) {
                if (isAdmin) {
                    brand.addEventListener('click', (e) => e.preventDefault(), { once: true });
                    brand.style.cursor = 'default';
                } else {
                    brand.style.cursor = '';
                }
            }
        } catch (e) {
            // noop
        }
    }
    
    // Apply role-based element visibility using data attributes
    applyRoleVisibility(userRoles = []) {
        try {
            const rolesSet = new Set(userRoles || []);
            // Elements visible only for specific roles
            document.querySelectorAll('[data-visible-for]')
                .forEach(el => {
                    const rolesAttr = el.getAttribute('data-visible-for') || '';
                    const allowedRoles = rolesAttr.split(',').map(r => r.trim()).filter(Boolean);
                    const shouldShow = allowedRoles.length === 0 || allowedRoles.some(r => rolesSet.has(r));
                    el.classList.toggle('d-none', !shouldShow);
                });

            // Elements hidden for specific roles
            document.querySelectorAll('[data-hidden-for]')
                .forEach(el => {
                    const rolesAttr = el.getAttribute('data-hidden-for') || '';
                    const hiddenRoles = rolesAttr.split(',').map(r => r.trim()).filter(Boolean);
                    const shouldHide = hiddenRoles.some(r => rolesSet.has(r));
                    el.classList.toggle('d-none', shouldHide);
                });
        } catch (e) {
            console.warn('applyRoleVisibility error:', e);
        }
    }

    // Enforce page-level role requirement via meta or known URLs
    enforcePageRoleRequirement(userRoles = []) {
        try {
            const rolesSet = new Set(userRoles || []);
            let requiredRoles = null;
            const meta = document.querySelector('meta[name="required-role"]');
            if (meta && meta.content) {
                requiredRoles = meta.content.split(',').map(r => r.trim()).filter(Boolean);
            } else {
                const path = (window.location.pathname || '').toLowerCase();
                if (path.includes('seller-dashboard.html') || path.includes('register-business.html') || path.includes('service-dashboard.html')) {
                    requiredRoles = ['seller', 'service_provider', 'admin'];
                }
            }

            if (!requiredRoles || requiredRoles.length === 0) return;

            const hasRequiredRole = requiredRoles.some(r => rolesSet.has(r));

            if (!this.currentUser) {
                // Remember intended URL then prompt auth
                try { sessionStorage.setItem('intendedUrl', window.location.href); } catch (_) {}
                this.showAuthRequiredMessage('access this page');
                return;
            }

            if (!hasRequiredRole) {
                showAlert('This page is only available to sellers.', 'warning');
                setTimeout(() => { window.location.href = 'index.html'; }, 1500);
            }
        } catch (e) {
            console.warn('enforcePageRoleRequirement error:', e);
        }
    }

    // Protect links that require specific roles
    setupRoleProtectedLinks(userRoles = []) {
        try {
            const rolesSet = new Set(userRoles || []);
            document.querySelectorAll('a[data-requires-role]')
                .forEach(link => {
                    const newLink = link.cloneNode(true);
                    link.parentNode.replaceChild(newLink, link);
                    newLink.addEventListener('click', (e) => {
                        const rolesAttr = newLink.getAttribute('data-requires-role') || '';
                        const required = rolesAttr.split(',').map(r => r.trim()).filter(Boolean);
                        const hasRole = required.some(r => rolesSet.has(r));
                        if (!hasRole) {
                            e.preventDefault();
                            if (!this.currentUser) {
                                try { sessionStorage.setItem('intendedUrl', newLink.href); } catch (_) {}
                                this.showAuthRequiredMessage('access this feature');
                            } else {
                                showAlert('This feature is only available to sellers.', 'info');
                            }
                        }
                    });
                });
        } catch (e) {
            console.warn('setupRoleProtectedLinks error:', e);
        }
    }
    
    // Helper method to add navigation items
    addNavigationItem(href, iconClass, text) {
        const navbar = document.querySelector('.navbar-nav.me-auto');
        if (navbar) {
            const navItem = document.createElement('li');
            navItem.className = 'nav-item role-nav-item';
            navItem.innerHTML = `
                <a class="nav-link" href="${href}">
                    <i class="${iconClass} me-1"></i>${text}
                </a>
            `;
            navbar.appendChild(navItem);
        }
    }
}

// Utility function to toggle password visibility
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const button = input.nextElementSibling;
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Initialize auth manager when DOM is loaded
let authManager;
document.addEventListener('DOMContentLoaded', function() {
    authManager = new AuthManager();
    
    // Make auth manager globally available
    window.authManager = authManager;
});

// Global unified auth functions - now redirect to dedicated pages
window.showUnifiedAuth = function(type = 'login') {
    if (type === 'login') {
        window.location.href = 'login.html';
    } else if (type === 'register') {
        window.location.href = 'register.html';
    }
};

window.showLoginModal = function() {
    window.location.href = 'login.html';
};

window.showRegisterModal = function() {
    window.location.href = 'register.html';
};

// Export for global use
window.AuthManager = AuthManager;
window.togglePasswordVisibility = togglePasswordVisibility;
