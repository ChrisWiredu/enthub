// Navigation Functions
window.showRegisterBusinessModal = function(event) {
    event.preventDefault();
    console.log('Register Business clicked!');
    
    // Check if user is authenticated first
    const auth = window.authManager;
    if (!auth || !auth.currentUser) {
        // Create enhanced login requirement modal
        createLoginRequiredModal('register a business');
        return;
    }
    
    // Check if user is verified (if verification system is enabled)
    if (auth.currentUser && !auth.currentUser.verified) {
        createVerificationRequiredModal();
        return;
    }
    
    // Scroll to the register business section
    const registerSection = document.querySelector('#register-business');
    if (registerSection) {
        // First make the section visible
        registerSection.style.display = 'block';
        
        // Hide other sections
        const businessList = document.querySelector('#business-list');
        const businessDetail = document.querySelector('#business-detail');
        if (businessList) businessList.style.display = 'none';
        if (businessDetail) businessDetail.style.display = 'none';
        
        // Scroll to the section
        registerSection.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    } else {
        // If section doesn't exist, show the modal
        const registerModal = document.querySelector('#businessRegistrationModal');
        if (registerModal) {
            const modal = new bootstrap.Modal(registerModal);
            modal.show();
        } else {
            showAlert('Register business feature will be available soon!', 'info');
        }
    }
};

// Create login required modal
function createLoginRequiredModal(action) {
    // Remove existing modal
    const existingModal = document.getElementById('loginRequiredModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modalHTML = `
        <div class="modal fade" id="loginRequiredModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header bg-warning text-dark">
                        <h5 class="modal-title">
                            <i class="fas fa-lock me-2"></i>Authentication Required
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body text-center py-4">
                        <i class="fas fa-user-shield fa-3x text-warning mb-3"></i>
                        <h4>Login Required</h4>
                        <p class="text-muted mb-4">
                            You need to be logged in to ${action}. Join our community of KNUST student entrepreneurs!
                        </p>
                        <div class="d-grid gap-2">
                            <button class="btn btn-primary btn-lg" onclick="showUnifiedAuth('login')">
                                <i class="fas fa-sign-in-alt me-2"></i>Login Now
                            </button>
                            <button class="btn btn-outline-success" onclick="showUnifiedAuth('register')">
                                <i class="fas fa-user-plus me-2"></i>Create Account
                            </button>
                        </div>
                        <small class="text-muted mt-3 d-block">
                            Join over 500+ KNUST student businesses!
                        </small>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('loginRequiredModal'));
    modal.show();
    
    // Remove modal from DOM when hidden
    document.getElementById('loginRequiredModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('loginRequiredModal').remove();
    });
}

// Create verification required modal
function createVerificationRequiredModal() {
    // Remove existing modal
    const existingModal = document.getElementById('verificationRequiredModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modalHTML = `
        <div class="modal fade" id="verificationRequiredModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header bg-info text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-id-card me-2"></i>Verification Required
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body text-center py-4">
                        <i class="fas fa-shield-alt fa-3x text-info mb-3"></i>
                        <h4>Account Verification Needed</h4>
                        <p class="text-muted mb-4">
                            To ensure trust and safety in our marketplace, please verify your KNUST student ID before registering a business.
                        </p>
                        <div class="alert alert-info">
                            <i class="fas fa-info-circle me-2"></i>
                            <strong>Required Documents:</strong><br>
                            • Valid KNUST Student ID<br>
                            • Clear photo of yourself<br>
                            • Phone number verification
                        </div>
                        <button class="btn btn-info btn-lg" onclick="startVerificationProcess()">
                            <i class="fas fa-camera me-2"></i>Start Verification
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('verificationRequiredModal'));
    modal.show();
    
    // Remove modal from DOM when hidden
    document.getElementById('verificationRequiredModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('verificationRequiredModal').remove();
    });
}

// Unified authentication functions - redirect to dedicated pages
window.showUnifiedAuth = function(type = 'login') {
    // Always redirect to dedicated pages
    if (type === 'login') {
        window.location.href = 'login.html';
    } else {
        window.location.href = 'register.html';
    }
};

// Legacy redirect functions - now use unified system
function redirectToLogin() {
    window.showUnifiedAuth('login');
}

function redirectToRegister() {
    window.showUnifiedAuth('register');
}

// Start verification process
function startVerificationProcess() {
    // Close current modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('verificationRequiredModal'));
    modal.hide();
    
    // Show verification modal
    createStudentVerificationModal();
}

// Create student verification modal
function createStudentVerificationModal() {
    // Remove existing modal
    const existingModal = document.getElementById('studentVerificationModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modalHTML = `
        <div class="modal fade" id="studentVerificationModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header bg-success text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-shield-check me-2"></i>KNUST Student ID Verification
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <h6 class="text-success">
                                    <i class="fas fa-id-card me-2"></i>Step 1: Upload Student ID
                                </h6>
                                <div class="upload-area border-2 border-dashed border-success rounded p-4 text-center mb-3" 
                                     onclick="document.getElementById('studentIdUpload').click()" 
                                     style="cursor: pointer; min-height: 200px; display: flex; flex-direction: column; justify-content: center;">
                                    <i class="fas fa-cloud-upload-alt fa-3x text-success mb-3"></i>
                                    <p class="mb-2"><strong>Upload your KNUST Student ID</strong></p>
                                    <small class="text-muted">Click to select or drag and drop<br>JPG, PNG, PDF up to 5MB</small>
                                    <input type="file" id="studentIdUpload" accept="image/*,.pdf" style="display: none;" onchange="previewStudentId(this)">
                                </div>
                                <div id="studentIdPreview" style="display: none;">
                                    <img id="studentIdImage" class="img-fluid rounded border" style="max-height: 200px;">
                                </div>
                            </div>
                            <div class="col-md-6">
                                <h6 class="text-success">
                                    <i class="fas fa-camera me-2"></i>Step 2: Take Selfie
                                </h6>
                                <div class="upload-area border-2 border-dashed border-success rounded p-4 text-center mb-3" 
                                     onclick="document.getElementById('selfieUpload').click()" 
                                     style="cursor: pointer; min-height: 200px; display: flex; flex-direction: column; justify-content: center;">
                                    <i class="fas fa-user-circle fa-3x text-success mb-3"></i>
                                    <p class="mb-2"><strong>Upload a clear selfie</strong></p>
                                    <small class="text-muted">Hold your ID next to your face<br>JPG, PNG up to 5MB</small>
                                    <input type="file" id="selfieUpload" accept="image/*" style="display: none;" onchange="previewSelfie(this)">
                                </div>
                                <div id="selfiePreview" style="display: none;">
                                    <img id="selfieImage" class="img-fluid rounded border" style="max-height: 200px;">
                                </div>
                            </div>
                        </div>
                        
                        <div class="row mt-4">
                            <div class="col-12">
                                <h6 class="text-success">
                                    <i class="fas fa-phone me-2"></i>Step 3: Verify Phone Number
                                </h6>
                                <div class="input-group mb-3">
                                    <span class="input-group-text">+233</span>
                                    <input type="tel" class="form-control" id="verificationPhone" placeholder="Enter phone number" maxlength="9">
                                    <button class="btn btn-success" type="button" onclick="sendVerificationCode()">
                                        <i class="fas fa-paper-plane me-1"></i>Send Code
                                    </button>
                                </div>
                                <div id="verificationCodeSection" style="display: none;">
                                    <div class="input-group mb-3">
                                        <input type="text" class="form-control" id="verificationCode" placeholder="Enter 6-digit code" maxlength="6">
                                        <button class="btn btn-outline-success" type="button" onclick="verifyCode()">
                                            <i class="fas fa-check me-1"></i>Verify
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="alert alert-info">
                            <i class="fas fa-info-circle me-2"></i>
                            <strong>Why do we verify?</strong><br>
                            • Ensures only KNUST students can sell<br>
                            • Builds trust in our marketplace<br>
                            • Prevents fraud and fake accounts<br>
                            • Your data is secure and encrypted
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-success" id="submitVerification" onclick="submitVerification()" disabled>
                            <i class="fas fa-check-circle me-2"></i>Submit for Review
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('studentVerificationModal'));
    modal.show();
    
    // Remove modal from DOM when hidden
    document.getElementById('studentVerificationModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('studentVerificationModal').remove();
    });
}

// Preview student ID
function previewStudentId(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('studentIdImage').src = e.target.result;
            document.getElementById('studentIdPreview').style.display = 'block';
            checkVerificationComplete();
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// Preview selfie
function previewSelfie(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('selfieImage').src = e.target.result;
            document.getElementById('selfiePreview').style.display = 'block';
            checkVerificationComplete();
        };
        reader.readAsDataURL(input.files[0]);
    }
}

// Send verification code
function sendVerificationCode() {
    const phone = document.getElementById('verificationPhone').value;
    if (phone.length !== 9) {
        showAlert('Please enter a valid 9-digit phone number', 'warning');
        return;
    }
    
    // Simulate sending SMS code
    showAlert('Verification code sent to +233' + phone, 'success');
    document.getElementById('verificationCodeSection').style.display = 'block';
    
    // Store phone for verification
    window.verificationPhone = phone;
}

// Verify code
function verifyCode() {
    const code = document.getElementById('verificationCode').value;
    if (code.length !== 6) {
        showAlert('Please enter the 6-digit code', 'warning');
        return;
    }
    
    // Simulate code verification (in real app, this would validate with SMS service)
    if (code === '123456' || code.match(/^\d{6}$/)) {
        showAlert('Phone number verified successfully!', 'success');
        window.phoneVerified = true;
        checkVerificationComplete();
    } else {
        showAlert('Invalid verification code', 'danger');
    }
}

// Check if verification is complete
function checkVerificationComplete() {
    const hasStudentId = document.getElementById('studentIdPreview').style.display === 'block';
    const hasSelfie = document.getElementById('selfiePreview').style.display === 'block';
    const phoneVerified = window.phoneVerified === true;
    
    const submitButton = document.getElementById('submitVerification');
    if (hasStudentId && hasSelfie && phoneVerified) {
        submitButton.disabled = false;
        submitButton.innerHTML = '<i class="fas fa-check-circle me-2"></i>Submit for Review';
    } else {
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fas fa-clock me-2"></i>Complete all steps first';
    }
}

// Submit verification
function submitVerification() {
    const formData = new FormData();
    formData.append('studentId', document.getElementById('studentIdUpload').files[0]);
    formData.append('selfie', document.getElementById('selfieUpload').files[0]);
    formData.append('phone', window.verificationPhone);
    
    // Show loading state
    const submitButton = document.getElementById('submitVerification');
    submitButton.disabled = true;
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Submitting...';
    
    // Simulate API call
    setTimeout(() => {
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('studentVerificationModal'));
        modal.hide();
        
        // Show success message
        showVerificationSubmittedModal();
        
        // Update user status (in real app, this would be done by backend after admin approval)
        if (window.authManager && window.authManager.currentUser) {
            window.authManager.currentUser.verificationStatus = 'pending';
        }
        
    }, 2000);
}

// Show verification submitted modal
function showVerificationSubmittedModal() {
    const modalHTML = `
        <div class="modal fade" id="verificationSubmittedModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header bg-success text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-check-circle me-2"></i>Verification Submitted
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body text-center py-4">
                        <i class="fas fa-clock fa-3x text-warning mb-3"></i>
                        <h4>Under Review</h4>
                        <p class="text-muted mb-4">
                            Your verification documents have been submitted successfully. Our admin team will review your application within 24-48 hours.
                        </p>
                        <div class="alert alert-info">
                            <i class="fas fa-info-circle me-2"></i>
                            <strong>What happens next?</strong><br>
                            • Admin reviews your documents<br>
                            • You'll receive an email notification<br>
                            • Once approved, you can register businesses<br>
                            • Average review time: 24 hours
                        </div>
                        <button class="btn btn-success" data-bs-dismiss="modal">
                            <i class="fas fa-check me-2"></i>Got it!
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('verificationSubmittedModal'));
    modal.show();
    
    // Remove modal from DOM when hidden
    document.getElementById('verificationSubmittedModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('verificationSubmittedModal').remove();
    });
}

window.scrollToCategories = function(event) {
    event.preventDefault();
    console.log('Categories clicked!');
    
    // Try multiple selectors to find categories section
    const selectors = [
        '[id*="categories"]',
        '.categories',
        '[class*="category"]',
        '#categories'
    ];
    
    let categoriesSection = null;
    for (const selector of selectors) {
        try {
            categoriesSection = document.querySelector(selector);
            if (categoriesSection) break;
        } catch (e) {
            // Skip invalid selectors
            continue;
        }
    }
    
    if (categoriesSection) {
        categoriesSection.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    } else {
        // Fallback: find any element with "Categories" text
        const categoryHeaders = document.querySelectorAll('h2, h3, h4, h5, h6');
        let found = false;
        categoryHeaders.forEach(header => {
            if (header.textContent.toLowerCase().includes('categories')) {
                header.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
                found = true;
                return; // Exit forEach when found
            }
        });
        
        if (!found) {
            // Try to find any section that might contain categories
            const sections = document.querySelectorAll('section');
            sections.forEach(section => {
                if (section.textContent.toLowerCase().includes('categories')) {
                    section.scrollIntoView({ 
                        behavior: 'smooth',
                        block: 'start'
                    });
                    found = true;
                    return; // Exit forEach when found
                }
            });
        }
        
        if (!found) {
            showAlert('Categories section not found. Please scroll down to view categories.', 'info');
        }
    }
};

// Ensure navbar uses light theme for readability on white headers
(function() {
    try {
        document.querySelectorAll('nav.navbar').forEach(nav => {
            nav.classList.remove('navbar-dark', 'bg-success');
            if (!nav.classList.contains('navbar-light')) {
                nav.classList.add('navbar-light');
            }
        });
    } catch (_) {}
})();

// Make functions available globally
window.addEventListener('DOMContentLoaded', function() {
    console.log('Navigation functions loaded!');
});
