// Business Registration System for KNUST Enterprise Hub

class BusinessRegistration {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 4;
        this.formData = {};
        this.selectedCategory = null;
        this.isApplyingSuggestion = false; // Flag to prevent suggestion loops
        
        this.initializeRegistration();
    }
    
    async initializeRegistration() {
        try {
            // Ensure auth is initialized before permission checks
            if (window.authManager && typeof window.authManager.initializeAuth === 'function') {
                await window.authManager.initializeAuth();
            }
            // Check if user is authenticated and has seller role
            await this.checkUserPermissions();
            
            // Setup form validation
            this.setupFormValidation();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Initialize autofill assistant
            this.initializeAutofillAssistant();
            
            console.log('Business registration initialized successfully');
        } catch (error) {
            console.error('Failed to initialize business registration:', error);
            this.showAlert('Failed to initialize registration form. Please refresh the page.', 'danger');
        }
    }
    
    async checkUserPermissions() {
        // Check if user is authenticated
        if (!window.authManager || !window.authManager.currentUser) {
            // Try one more time to initialize auth before redirecting
            try {
                if (window.authManager && typeof window.authManager.initializeAuth === 'function') {
                    await window.authManager.initializeAuth();
                }
            } catch (_) {}
        }
        if (!window.authManager || !window.authManager.currentUser) {
            this.showAlert('You must be logged in to register a business.', 'warning');
            setTimeout(() => {
                if (window.showUnifiedAuth) {
                    window.showUnifiedAuth('login');
                } else {
                    window.location.href = 'login.html';
                }
            }, 1500);
            return;
        }
        
        // Check if user has seller, service provider, or admin role
        const user = window.authManager.currentUser;
        const userRoles = user.roles || [];
        const hasAccess = userRoles.includes('seller') || 
                         userRoles.includes('service_provider') || 
                         userRoles.includes('admin');
        
        if (!hasAccess) {
            this.showAlert('Access denied. Only sellers, service providers, and admins can register businesses. Please update your roles in your profile.', 'warning');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 3000);
            return;
        }
        
        // Show welcome message for authorized users
        this.showAlert(`Welcome ${user.firstName || 'User'}! You can register your business as a ${userRoles.join(', ')}.`, 'success');
    }
    
    setupFormValidation() {
        const form = document.getElementById('businessRegistrationForm');
        if (!form) return;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitRegistration();
        });
        
        // Real-time validation for required fields
        const requiredFields = ['businessName', 'contactPerson', 'phoneNumber', 'businessLocation', 'businessDescription'];
        
        requiredFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('blur', () => this.validateField(field));
                field.addEventListener('input', () => this.clearFieldError(field));
            }
        });
    }
    
    setupEventListeners() {
        // Image upload handling
        const imageInput = document.getElementById('businessImage');
        const imageUpload = document.querySelector('.image-upload');
        const imagePreview = document.getElementById('imagePreview');
        
        if (imageInput && imageUpload && imagePreview) {
            imageInput.addEventListener('change', (e) => this.handleImageUpload(e));
            
            // Drag and drop functionality
            imageUpload.addEventListener('dragover', (e) => {
                e.preventDefault();
                imageUpload.classList.add('dragover');
            });
            
            imageUpload.addEventListener('dragleave', () => {
                imageUpload.classList.remove('dragover');
            });
            
            imageUpload.addEventListener('drop', (e) => {
                e.preventDefault();
                imageUpload.classList.remove('dragover');
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    imageInput.files = files;
                    this.handleImageUpload({ target: { files } });
                }
            });
        }
        
        // Business name suggestions
        const businessNameInput = document.getElementById('businessName');
        if (businessNameInput) {
            businessNameInput.addEventListener('input', () => {
                this.generateBusinessNameSuggestions();
            });
            
            // Hide suggestions when clicking outside or moving to other fields
            businessNameInput.addEventListener('blur', (e) => {
                // Check if the blur is caused by clicking on a suggestion
                const relatedTarget = e.relatedTarget;
                if (relatedTarget && relatedTarget.classList.contains('suggestion-item')) {
                    console.log('Blur caused by clicking suggestion, not hiding');
                    return;
                }
                
                // Delay hiding to allow clicking on suggestions
                setTimeout(() => {
                    const suggestionsDiv = document.getElementById('namesuggestions');
                    if (suggestionsDiv) {
                        suggestionsDiv.classList.remove('show');
                    }
                }, 200);
            });
            
            businessNameInput.addEventListener('focus', () => {
                // Show suggestions again if there's text
                if (businessNameInput.value.trim().length >= 3) {
                    this.generateBusinessNameSuggestions();
                }
            });
        }
        
        // Description AI assistance with real-time updates
        const descriptionInput = document.getElementById('businessDescription');
        if (descriptionInput) {
            let debounceTimer;
            descriptionInput.addEventListener('input', () => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    this.generateRealTimeDescriptionSuggestions();
                }, 1000); // Wait 1 second after user stops typing
            });
            
            descriptionInput.addEventListener('focus', () => {
                this.showDescriptionSuggestions();
            });
            
            // Hide suggestions when clicking outside or moving to other fields
            descriptionInput.addEventListener('blur', (e) => {
                // Delay hiding to allow clicking on suggestions
                setTimeout(() => {
                    const suggestionsDiv = document.getElementById('descriptionSuggestions');
                    if (suggestionsDiv) {
                        suggestionsDiv.classList.remove('show');
                    }
                }, 200);
            });
        }
        
        // Business type change handler for conditional flow
        const businessTypeCheckboxes = document.querySelectorAll('input[name="businessType"]');
        businessTypeCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateBusinessTypeFlow();
            });
        });
        
        // Operating hours toggle
        const hours247Checkbox = document.getElementById('hours_24_7');
        if (hours247Checkbox) {
            hours247Checkbox.addEventListener('change', () => {
                this.toggleOperatingHours();
            });
        }
    }
    
    initializeAutofillAssistant() {
        if (window.autoFillAssistant) {
            // Setup autofill for business description
            window.autoFillAssistant.setupAutoFillListeners();
        }
    }
    
    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';
        
        // Check if required field is empty
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        }
        
        // Specific field validations
        switch (field.id) {
            case 'businessName':
                if (value && value.length < 3) {
                    isValid = false;
                    errorMessage = 'Business name must be at least 3 characters';
                }
                break;
                
            case 'phoneNumber':
                const phoneRegex = /^\d{9}$/; // 9 digits after +233
                if (value && !phoneRegex.test(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid 9-digit phone number';
                }
                break;
                
            case 'businessEmail':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (value && !emailRegex.test(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address';
                }
                break;
                
            case 'businessDescription':
                if (value && value.length < 50) {
                    isValid = false;
                    errorMessage = 'Description should be at least 50 characters';
                }
                break;
        }
        
        // Show/hide error message
        this.showFieldError(field, isValid, errorMessage);
        
        return isValid;
    }
    
    showFieldError(field, isValid, errorMessage) {
        // Remove existing error message
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
        
        if (!isValid && errorMessage) {
            // Add error styling
            field.classList.add('is-invalid');
            
            // Add error message
            const errorDiv = document.createElement('div');
            errorDiv.className = 'field-error text-danger small mt-1';
            errorDiv.textContent = errorMessage;
            field.parentNode.appendChild(errorDiv);
        } else {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
        }
    }
    
    clearFieldError(field) {
        field.classList.remove('is-invalid');
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
    }
    
    handleImageUpload(event) {
        const file = event.target.files[0];
        const imagePreview = document.getElementById('imagePreview');
        
        if (!file) return;
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
            this.showAlert('Please select a valid image file', 'warning');
            return;
        }
        
        // Validate file size (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            this.showAlert('Image size should be less than 5MB', 'warning');
            return;
        }
        
        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            imagePreview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
    
    generateBusinessNameSuggestions() {
        // Don't generate suggestions if we're currently applying one
        if (this.isApplyingSuggestion) {
            console.log('Skipping suggestion generation - applying suggestion');
            return;
        }
        
        const businessName = document.getElementById('businessName').value.trim();
        const suggestionsContainer = document.getElementById('nameSuggestionsList');
        const suggestionsDiv = document.getElementById('namesuggestions');
        
        if (!businessName || businessName.length < 3) {
            suggestionsDiv.classList.remove('show');
            return;
        }
        
        // Generate creative business name suggestions
        const suggestions = this.getBusinessNameSuggestions(businessName);
        
        if (suggestions.length > 0) {
            // Clear previous suggestions
            suggestionsContainer.innerHTML = '';
            
            // Create suggestion items with proper event handling
            suggestions.forEach((suggestion, index) => {
                const suggestionItem = document.createElement('div');
                suggestionItem.className = 'suggestion-item';
                suggestionItem.textContent = suggestion;
                suggestionItem.style.cursor = 'pointer';
                
                // Add click event listener
                suggestionItem.addEventListener('click', (e) => {
                    console.log('Suggestion clicked:', suggestion);
                    e.preventDefault();
                    e.stopPropagation();
                    this.applyBusinessNameSuggestion(suggestion);
                });
                
                // Add mousedown event to prevent blur from interfering
                suggestionItem.addEventListener('mousedown', (e) => {
                    e.preventDefault();
                });
                
                suggestionsContainer.appendChild(suggestionItem);
            });
            
            suggestionsDiv.classList.add('show');
        } else {
            suggestionsDiv.classList.remove('show');
        }
    }
    
    applyBusinessNameSuggestion(suggestion) {
        console.log('Applying business name suggestion:', suggestion);
        
        // Set flag to prevent suggestion generation
        this.isApplyingSuggestion = true;
        
        const businessNameInput = document.getElementById('businessName');
        const suggestionsDiv = document.getElementById('namesuggestions');
        
        console.log('Business name input found:', !!businessNameInput);
        console.log('Suggestions div found:', !!suggestionsDiv);
        
        if (businessNameInput && suggestionsDiv) {
            businessNameInput.value = suggestion;
            console.log('Set business name input value to:', businessNameInput.value);
            
            suggestionsDiv.classList.remove('show');
            console.log('Hidden suggestions div');
            
            // Trigger validation
            this.validateField(businessNameInput);
            
            // Force focus back to the input to ensure it's visible
            businessNameInput.focus();
            
            // Reset flag after a short delay
            setTimeout(() => {
                this.isApplyingSuggestion = false;
                console.log('Reset suggestion flag');
            }, 500);
        } else {
            console.error('Could not find business name input or suggestions div');
            this.isApplyingSuggestion = false;
        }
    }
    
    getBusinessNameSuggestions(baseName) {
        // More intelligent business name suggestions based on context
        const location = document.getElementById('businessLocation')?.value || '';
        const businessTypeCheckboxes = document.querySelectorAll('input[name="businessType"]:checked');
        const businessTypes = Array.from(businessTypeCheckboxes).map(cb => cb.value);
        const businessType = businessTypes.length > 0 ? (businessTypes.includes('both') ? 'both' : businessTypes[0]) : 'products';
        
        console.log('Generating suggestions for:', { baseName, location, businessType, businessTypes });
        
        const suggestions = [];
        
        // Location-based suggestions
        const locationPrefixes = {
            'Unity Hall': ['Unity', 'Unity Hub', 'Unity Corner'],
            'University Hall': ['Uni', 'University', 'Uni Hub'],
            'Republic Hall': ['Republic', 'Rep', 'Republic Hub'],
            'Independence Hall': ['Independence', 'Indy', 'Independence Hub'],
            'Queen Elizabeth II Hall': ['Queen', 'QEII', 'Queen Hub'],
            'Africa Hall': ['Africa', 'African', 'Africa Hub'],
            'Jean Nelson Aka Hall': ['JNA', 'Jean Nelson', 'JNA Hub'],
            'Brunei Hall': ['Brunei', 'Brunei Hub'],
            'Katanga Hall': ['Katanga', 'Katanga Hub'],
            'CCB Hostel': ['CCB', 'CCB Hub'],
            'Ayeduase': ['Ayeduase', 'Ayeduase Hub'],
            'Kotei': ['Kotei', 'Kotei Hub'],
            'Campus Main': ['Campus', 'Main', 'Campus Hub'],
            'Off Campus': ['Off Campus', 'Campus', 'Campus Hub']
        };
        
        // Business type specific suggestions
        const typeSuffixes = {
            'products': ['Store', 'Shop', 'Mart', 'Outlet', 'Corner', 'Hub', 'Place'],
            'services': ['Services', 'Solutions', 'Hub', 'Center', 'Point', 'Express', 'Pro'],
            'both': ['Hub', 'Center', 'Place', 'Corner', 'Express', 'Solutions', 'Mart']
        };
        
        // Industry-specific suggestions
        const industryTerms = {
            'food': ['Kitchen', 'Cafe', 'Eatery', 'Food Hub', 'Dining', 'Bites', 'Grill'],
            'fashion': ['Fashion', 'Style', 'Boutique', 'Wear', 'Closet', 'Trends', 'Look'],
            'electronics': ['Tech', 'Electronics', 'Gadgets', 'Digital', 'Tech Hub', 'Electronics Hub'],
            'services': ['Services', 'Solutions', 'Hub', 'Center', 'Express', 'Pro', 'Solutions'],
            'books': ['Books', 'Library', 'Study', 'Academic', 'Textbooks', 'Stationery', 'Study Hub'],
            'health': ['Health', 'Wellness', 'Care', 'Health Hub', 'Wellness Center', 'Care Point']
        };
        
        // Generate contextual suggestions
        if (location && locationPrefixes[location]) {
            locationPrefixes[location].forEach(prefix => {
            if (!baseName.toLowerCase().includes(prefix.toLowerCase())) {
                suggestions.push(`${prefix} ${baseName}`);
            }
        });
        }
        
        // Add business type suffixes
        if (typeSuffixes[businessType]) {
            typeSuffixes[businessType].forEach(suffix => {
            if (!baseName.toLowerCase().includes(suffix.toLowerCase())) {
                suggestions.push(`${baseName} ${suffix}`);
            }
        });
        }
        
        // Add creative combinations
        const creativePrefixes = ['Elite', 'Prime', 'Royal', 'Golden', 'Smart', 'Quick', 'Easy', 'Best'];
        const creativeSuffixes = ['Express', 'Pro', 'Plus', 'Max', 'Elite', 'Prime'];
        
        creativePrefixes.forEach(prefix => {
            if (!baseName.toLowerCase().includes(prefix.toLowerCase())) {
                suggestions.push(`${prefix} ${baseName}`);
            }
        });
        
        creativeSuffixes.forEach(suffix => {
            if (!baseName.toLowerCase().includes(suffix.toLowerCase())) {
                suggestions.push(`${baseName} ${suffix}`);
            }
        });
        
        // Add KNUST-specific suggestions
        const knustTerms = ['KNUST', 'Campus', 'Student', 'University', 'Academic'];
        knustTerms.forEach(term => {
            if (!baseName.toLowerCase().includes(term.toLowerCase())) {
                suggestions.push(`${term} ${baseName}`);
                suggestions.push(`${baseName} ${term}`);
            }
        });
        
        // Remove duplicates and return first 6 suggestions
        const uniqueSuggestions = [...new Set(suggestions)];
        return uniqueSuggestions.slice(0, 6);
    }
    
    showDescriptionSuggestions() {
        const selectedCategories = this.getSelectedCategories();
        const suggestionsContainer = document.getElementById('descriptionSuggestionsList');
        const suggestionsDiv = document.getElementById('descriptionSuggestions');
        
        if (!selectedCategories || selectedCategories.length === 0) return;
        
        const suggestions = this.getDescriptionSuggestions(selectedCategories);
        
        if (suggestions.length > 0) {
            // Clear previous suggestions
            suggestionsContainer.innerHTML = '';
            
            // Create suggestion items with proper event handling
            suggestions.forEach((suggestion, index) => {
                const suggestionItem = document.createElement('div');
                suggestionItem.className = 'suggestion-item';
                suggestionItem.textContent = suggestion;
                suggestionItem.style.cursor = 'pointer';
                
                // Add click event listener
                suggestionItem.addEventListener('click', () => {
                    this.applyDescriptionSuggestion(suggestion);
                });
                
                suggestionsContainer.appendChild(suggestionItem);
            });
            
            suggestionsDiv.classList.add('show');
        }
    }
    
    applyDescriptionSuggestion(suggestion) {
        console.log('Applying description suggestion:', suggestion);
        
        // Set flag to prevent suggestion generation
        this.isApplyingSuggestion = true;
        
        const descriptionInput = document.getElementById('businessDescription');
        const suggestionsDiv = document.getElementById('descriptionSuggestions');
        
        if (descriptionInput && suggestionsDiv) {
            descriptionInput.value = suggestion;
            suggestionsDiv.classList.remove('show');
            
            // Trigger validation
            this.validateField(descriptionInput);
            
            // Force focus back to the input
            descriptionInput.focus();
            
            // Reset flag after a short delay
            setTimeout(() => {
                this.isApplyingSuggestion = false;
            }, 500);
        } else {
            this.isApplyingSuggestion = false;
        }
    }
    
    getDescriptionSuggestions(categories) {
        const suggestions = {
            food: [
                "We serve delicious and affordable meals prepared with fresh ingredients, perfect for busy students.",
                "Your go-to spot for authentic Ghanaian cuisine right on campus. Fast service, great taste!",
                "Healthy and tasty meals delivered fresh to your doorstep. Student-friendly prices guaranteed."
            ],
            fashion: [
                "Trendy and affordable fashion for the modern KNUST student. Express your style with confidence.",
                "Quality clothing and accessories that fit your budget and lifestyle. Fashion meets affordability.",
                "From casual wear to formal attire, we have everything you need to look your best on campus."
            ],
            electronics: [
                "Your trusted source for quality electronics and gadgets. Student discounts available.",
                "Latest tech products at competitive prices. Repairs and accessories also available.",
                "From laptops to smartphones, we provide reliable electronics for your academic needs."
            ],
            services: [
                "Professional services tailored for KNUST students. Quality work, reasonable prices.",
                "Reliable and efficient services to make your student life easier and more convenient.",
                "Expert services you can trust. We understand the unique needs of university students."
            ],
            books: [
                "Your one-stop shop for textbooks, novels, and stationery. New and used books available.",
                "Academic resources and study materials at student-friendly prices. Success starts here.",
                "Quality books and stationery to support your academic journey. Affordable prices guaranteed."
            ],
            health: [
                "Your health and wellness partner on campus. Quality products and professional advice.",
                "Promoting student health and wellness through quality products and reliable service.",
                "Health-conscious products and services designed for the busy student lifestyle."
            ],
            transport: [
                "Reliable transportation services for KNUST students. Safe, affordable, and convenient.",
                "Your trusted campus transportation partner. On-time service guaranteed.",
                "Making campus mobility easy and affordable for students."
            ],
            academic: [
                "Academic support services designed specifically for KNUST students. Success guaranteed.",
                "Professional academic assistance to help you excel in your studies.",
                "Your academic success partner on campus. Quality tutoring and support services."
            ]
        };
        
        // Combine suggestions from all selected categories
        let allSuggestions = [];
        categories.forEach(category => {
            if (suggestions[category]) {
                allSuggestions = allSuggestions.concat(suggestions[category]);
            }
        });
        
        // Remove duplicates and return up to 4 suggestions
        const uniqueSuggestions = [...new Set(allSuggestions)];
        return uniqueSuggestions.slice(0, 4);
    }
    
    generateRealTimeDescriptionSuggestions() {
        // Don't generate suggestions if we're currently applying one
        if (this.isApplyingSuggestion) {
            console.log('Skipping real-time suggestion generation - applying suggestion');
            return;
        }
        
        const descriptionText = document.getElementById('businessDescription').value.trim();
        const suggestionsContainer = document.getElementById('descriptionSuggestionsList');
        const suggestionsDiv = document.getElementById('descriptionSuggestions');
        
        if (!descriptionText || descriptionText.length < 10) {
            suggestionsDiv.classList.remove('show');
            return;
        }
        
        // Generate contextual suggestions based on what user is typing
        const suggestions = this.getRealTimeDescriptionSuggestions(descriptionText);
        
        if (suggestions.length > 0) {
            // Clear previous suggestions
            suggestionsContainer.innerHTML = '';
            
            // Create suggestion items with proper event handling
            suggestions.forEach((suggestion, index) => {
                const suggestionItem = document.createElement('div');
                suggestionItem.className = 'suggestion-item';
                suggestionItem.textContent = suggestion;
                suggestionItem.style.cursor = 'pointer';
                
                // Add click event listener
                suggestionItem.addEventListener('click', () => {
                    this.applyDescriptionSuggestion(suggestion);
                });
                
                suggestionsContainer.appendChild(suggestionItem);
            });
            
            suggestionsDiv.classList.add('show');
        }
    }
    
    getRealTimeDescriptionSuggestions(text) {
        const suggestions = [];
        const lowerText = text.toLowerCase();
        
        // Suggest improvements based on content
        if (lowerText.includes('food') || lowerText.includes('eat') || lowerText.includes('meal')) {
            suggestions.push("We serve delicious and affordable meals prepared with fresh ingredients, perfect for busy students.");
            suggestions.push("Your go-to spot for authentic Ghanaian cuisine right on campus. Fast service, great taste!");
        }
        
        if (lowerText.includes('fashion') || lowerText.includes('clothes') || lowerText.includes('wear')) {
            suggestions.push("Trendy and affordable fashion for the modern KNUST student. Express your style with confidence.");
            suggestions.push("Quality clothing and accessories that fit your budget and lifestyle. Fashion meets affordability.");
        }
        
        if (lowerText.includes('service') || lowerText.includes('help') || lowerText.includes('assist')) {
            suggestions.push("Professional services tailored for KNUST students. Quality work, reasonable prices.");
            suggestions.push("Reliable and efficient services to make your student life easier and more convenient.");
        }
        
        if (lowerText.includes('book') || lowerText.includes('study') || lowerText.includes('academic')) {
            suggestions.push("Your one-stop shop for textbooks, novels, and stationery. New and used books available.");
            suggestions.push("Academic resources and study materials at student-friendly prices. Success starts here.");
        }
        
        // Generic improvements
        if (lowerText.length < 50) {
            suggestions.push("Tell students more about what makes your business special and why they should choose you.");
        }
        
        if (!lowerText.includes('student') && !lowerText.includes('campus')) {
            suggestions.push("Consider mentioning how your business specifically serves KNUST students and campus life.");
        }
        
        return suggestions.slice(0, 3); // Return top 3 suggestions
    }
    
    updateBusinessTypeFlow() {
        const selectedTypes = Array.from(document.querySelectorAll('input[name="businessType"]:checked')).map(cb => cb.value);
        
        // Update business name suggestions based on type
        this.generateBusinessNameSuggestions();
        
        // Store selected types for later use
        this.selectedBusinessTypes = selectedTypes;
        
        // Update step indicator visibility based on selection
        this.updateStepIndicatorVisibility(selectedTypes);
    }
    
    updateStepIndicatorVisibility(selectedTypes) {
        // Always show step 2 indicator since we always go to step 2
        const step2Indicator = document.querySelector('.step[data-step="2"]');
        if (step2Indicator) {
            step2Indicator.style.display = 'flex';
            console.log('Showing step 2 indicator - always visible');
        }
    }
    
    updateCategoryVisibility(selectedTypes) {
        // Define category mappings
        const productCategories = ['food', 'fashion', 'electronics', 'books', 'health'];
        const serviceCategories = ['services', 'transport', 'academic'];
        
        // Show/hide categories based on business type selection
        if (selectedTypes.length === 1 && selectedTypes.includes('products')) {
            // Only products selected - hide service categories
            serviceCategories.forEach(category => {
                const categoryElement = document.querySelector(`[onclick="toggleCategory('${category}')"]`);
                if (categoryElement) {
                    categoryElement.style.display = 'none';
                    console.log(`Hiding service category: ${category}`);
                }
            });
            // Show product categories
            productCategories.forEach(category => {
                const categoryElement = document.querySelector(`[onclick="toggleCategory('${category}')"]`);
                if (categoryElement) {
                    categoryElement.style.display = 'block';
                }
            });
        } else if (selectedTypes.length === 1 && selectedTypes.includes('services')) {
            // Only services selected - hide product categories
            productCategories.forEach(category => {
                const categoryElement = document.querySelector(`[onclick="toggleCategory('${category}')"]`);
                if (categoryElement) {
                    categoryElement.style.display = 'none';
                    console.log(`Hiding product category: ${category}`);
                }
            });
            // Show service categories
            serviceCategories.forEach(category => {
                const categoryElement = document.querySelector(`[onclick="toggleCategory('${category}')"]`);
                if (categoryElement) {
                    categoryElement.style.display = 'block';
                }
            });
        } else {
            // Both selected or 'both' selected - show all categories
            [...productCategories, ...serviceCategories].forEach(category => {
                const categoryElement = document.querySelector(`[onclick="toggleCategory('${category}')"]`);
                if (categoryElement) {
                    categoryElement.style.display = 'block';
                }
            });
            console.log('Showing all categories - both types selected');
        }
    }
    
    toggleOperatingHours() {
        const hours247Checkbox = document.getElementById('hours_24_7');
        const customHoursSection = document.getElementById('customHours');
        
        if (hours247Checkbox.checked) {
            customHoursSection.style.display = 'none';
            // Clear custom hours
            ['weekdayStart', 'weekdayEnd', 'weekendStart', 'weekendEnd'].forEach(id => {
                const element = document.getElementById(id);
                if (element) element.value = '';
            });
        } else {
            customHoursSection.style.display = 'block';
        }
    }
    
    getOperatingHoursText() {
        const hours247Checkbox = document.getElementById('hours_24_7');
        const flexibleCheckbox = document.getElementById('hoursFlexible');
        
        if (hours247Checkbox.checked) {
            return '24/7 Available';
        }
        
        if (flexibleCheckbox.checked) {
            return 'Flexible hours - contact for availability';
        }
        
        const weekdayStart = document.getElementById('weekdayStart').value;
        const weekdayEnd = document.getElementById('weekdayEnd').value;
        const weekendStart = document.getElementById('weekendStart').value;
        const weekendEnd = document.getElementById('weekendEnd').value;
        
        let hoursText = '';
        
        if (weekdayStart && weekdayEnd) {
            hoursText += `Mon-Fri: ${this.formatTime(weekdayStart)}-${this.formatTime(weekdayEnd)}`;
        }
        
        if (weekendStart && weekendEnd) {
            if (hoursText) hoursText += ', ';
            hoursText += `Sat-Sun: ${this.formatTime(weekendStart)}-${this.formatTime(weekendEnd)}`;
        }
        
        return hoursText || 'Hours to be determined';
    }
    
    updateSelectedCategories() {
        const selectedCategories = Array.from(document.querySelectorAll('input[name="categories"]:checked')).map(cb => cb.value);
        this.selectedCategories = selectedCategories;
        
        // Update description suggestions based on selected categories
        this.showDescriptionSuggestions();
    }
    
    getSelectedCategories() {
        return Array.from(document.querySelectorAll('input[name="categories"]:checked')).map(cb => cb.value);
    }
    
    getSelectedBusinessTypes() {
        return Array.from(document.querySelectorAll('input[name="businessType"]:checked')).map(cb => cb.value);
    }
    
    clearAuthAndRedirect() {
        // Clear all authentication data
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        
        // Clear any auth manager state
        if (window.authManager) {
            window.authManager.currentUser = null;
        }
        
        console.log('Authentication cleared. Redirecting to login...');
        
        // Show alert and redirect
        setTimeout(() => {
            if (window.showUnifiedAuth) {
                window.showUnifiedAuth('login');
            } else {
                window.location.href = 'login.html';
            }
        }, 2000);
    }
}

// Global functions for the registration process
window.nextStep = function() {
    const registration = window.businessRegistration;
    if (!registration) return;
    
    console.log('Next step clicked, current step:', registration.currentStep);
    
    // Validate current step
    if (!registration.validateCurrentStep()) {
        console.log('Validation failed for step:', registration.currentStep);
        return;
    }
    
    console.log('Validation passed for step:', registration.currentStep);
    
    if (registration.currentStep < registration.totalSteps) {
        // Hide current step
        document.getElementById(`step${registration.currentStep}`).classList.remove('active');
        
        // Update step indicator
        document.querySelector(`.step[data-step="${registration.currentStep}"]`).classList.add('completed');
        document.querySelector(`.step[data-step="${registration.currentStep}"]`).classList.remove('active');
        
        // Determine next step based on business type selection
        let nextStep = registration.currentStep + 1;
        
        // Conditional flow logic
        if (registration.currentStep === 1) {
            // Coming from step 1 (business type selection)
            const selectedTypes = registration.getSelectedBusinessTypes();
            console.log('Selected business types:', selectedTypes);
            
            // Always go to step 2 (categories), but filter categories based on business type
            nextStep = 2;
            registration.updateCategoryVisibility(selectedTypes);
        }
        
        // Update current step
        registration.currentStep = nextStep;
        
        // Show the determined next step
        document.getElementById(`step${registration.currentStep}`).classList.add('active');
        document.querySelector(`.step[data-step="${registration.currentStep}"]`).classList.add('active');
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};

window.prevStep = function() {
    const registration = window.businessRegistration;
    if (!registration) return;
    
    if (registration.currentStep > 1) {
        // Hide current step
        document.getElementById(`step${registration.currentStep}`).classList.remove('active');
        
        // Update step indicator
        document.querySelector(`.step[data-step="${registration.currentStep}"]`).classList.remove('active');
        
        // Determine previous step based on business type selection
        let prevStep = registration.currentStep - 1;
        
        // No conditional logic needed for prevStep - always go back one step
        
        // Update current step
        registration.currentStep = prevStep;
        
        // Show the determined previous step
        document.getElementById(`step${registration.currentStep}`).classList.add('active');
        document.querySelector(`.step[data-step="${registration.currentStep}"]`).classList.add('active');
        document.querySelector(`.step[data-step="${registration.currentStep}"]`).classList.remove('completed');
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};

window.toggleCategory = function(category) {
    const categoryOption = document.querySelector(`[onclick="toggleCategory('${category}')"]`);
    const checkbox = document.getElementById(`cat_${category}`);
    
    if (categoryOption && checkbox) {
        // Toggle selection
        checkbox.checked = !checkbox.checked;
        
        if (checkbox.checked) {
            categoryOption.classList.add('selected');
        } else {
            categoryOption.classList.remove('selected');
        }
        
        // Update selected categories
        if (window.businessRegistration) {
            window.businessRegistration.updateSelectedCategories();
        }
    }
};

window.toggleOperatingHours = function(type) {
    if (window.businessRegistration) {
        window.businessRegistration.toggleOperatingHours();
    }
};

window.applyBusinessNameSuggestion = function(suggestion) {
    if (window.businessRegistration) {
        window.businessRegistration.applyBusinessNameSuggestion(suggestion);
    }
};

window.applyDescriptionSuggestion = function(suggestion) {
    if (window.businessRegistration) {
        window.businessRegistration.applyDescriptionSuggestion(suggestion);
    }
};

// Add validation method to BusinessRegistration class
BusinessRegistration.prototype.validateCurrentStep = function() {
    let isValid = true;
    console.log('Validating step:', this.currentStep);
    
    switch (this.currentStep) {
        case 1:
            // Validate basic information
            const basicFields = ['businessName', 'contactPerson', 'phoneNumber', 'businessLocation'];
            basicFields.forEach(fieldId => {
                const field = document.getElementById(fieldId);
                if (field && !this.validateField(field)) {
                    isValid = false;
                }
            });
            
            // Validate business type selection
            const selectedTypes = this.getSelectedBusinessTypes();
            console.log('Selected business types for validation:', selectedTypes);
            if (selectedTypes.length === 0) {
                console.log('No business types selected - validation failed');
                this.showAlert('Please select at least one business type (Products, Services, or Both)', 'warning');
                isValid = false;
            } else {
                console.log('Business types validation passed');
            }
            break;
            
        case 2:
            // Validate category selection
            const selectedCategories = document.querySelectorAll('input[name="categories"]:checked');
            if (selectedCategories.length === 0) {
                this.showAlert('Please select at least one business category', 'warning');
                isValid = false;
            }
            break;
            
        case 3:
            // Validate description
            const descField = document.getElementById('businessDescription');
            if (descField && !this.validateField(descField)) {
                isValid = false;
            }
            break;
            
        case 4:
            // Validate terms agreement
            const agreeTerms = document.getElementById('agreeTerms');
            if (!agreeTerms.checked) {
                this.showAlert('Please agree to the terms and conditions', 'warning');
                isValid = false;
            }
            break;
    }
    
    return isValid;
};

// Add form submission method
BusinessRegistration.prototype.submitRegistration = function() {
    // Final validation
    if (!this.validateCurrentStep()) {
        return;
    }
    
    // Collect all form data
    this.collectFormData();
    
    // Show loading state
    const submitBtn = document.querySelector('.btn-submit');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Registering...';
    submitBtn.disabled = true;

    // Prepare payload to backend API (only send fields that the API expects)
    const payload = {
        name: this.formData.businessName,
        description: this.formData.businessDescription,
        location: this.formData.businessLocation
    };

    console.log('Sending payload:', payload);
    const token = localStorage.getItem('token');
    console.log('Auth token:', token ? 'Present' : 'Missing');
    console.log('Token value:', token);
    
    // Check if user is logged in
    if (!token) {
        console.error('No authentication token found! User needs to be logged in.');
        this.showAlert('Please log in to register a business.', 'danger');
        return;
    }
    
    // Check if token is valid by decoding it
    try {
        const tokenPayload = JSON.parse(atob(token.split('.')[1]));
        console.log('Token payload:', tokenPayload);
        
        // Check if token is expired
        if (tokenPayload.exp && tokenPayload.exp < Date.now() / 1000) {
            console.error('Token is expired');
            this.showAlert('Your session has expired. Please log in again.', 'warning');
            this.clearAuthAndRedirect();
            return;
        }
        
        // Check if user ID exists (basic validation)
        if (!tokenPayload.id) {
            console.error('Token missing user ID');
            this.showAlert('Invalid authentication token. Please log in again.', 'warning');
            this.clearAuthAndRedirect();
            return;
        }
        
        // Check for known invalid user IDs (from database reset)
        const invalidUserIds = [6]; // Add any other invalid IDs here
        if (invalidUserIds.includes(tokenPayload.id)) {
            console.error('Token contains invalid user ID:', tokenPayload.id);
            this.showAlert('Your account was reset. Please log in again to get a fresh token.', 'warning');
            this.clearAuthAndRedirect();
            return;
        }
        
    } catch (error) {
        console.error('Invalid token format:', error);
        this.showAlert('Invalid authentication token. Please log in again.', 'warning');
        this.clearAuthAndRedirect();
        return;
    }
    fetch('/api/businesses', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify(payload)
    })
    .then(async (res) => {
        console.log('Response status:', res.status);
        console.log('Response headers:', Object.fromEntries(res.headers.entries()));
        
        let data;
        try {
            data = await res.json();
            console.log('Response data:', data);
        } catch (err) {
            console.error('Failed to parse response JSON:', err);
            data = { error: 'Invalid response format' };
        }
        
        if (!res.ok) {
            console.error('API Error Details:', {
                status: res.status,
                statusText: res.statusText,
                data: data,
                payload: payload
            });
            throw new Error(data.error || data.message || `Server error: ${res.status} ${res.statusText}`);
        }
        
        // Persist lightweight registration locally to unlock seller dashboard links
        try {
            const registrations = JSON.parse(localStorage.getItem('businessRegistrations') || '[]');
            registrations.push({ 
                userId: window.authManager?.currentUser?.id, 
                businessId: data.business?.id || data.id, 
                name: data.business?.name || data.name, 
                createdAt: new Date().toISOString() 
            });
            localStorage.setItem('businessRegistrations', JSON.stringify(registrations));
        } catch (err) {
            console.error('Error storing registration locally:', err);
        }
        this.showSuccessModal();
    })
    .catch((err) => {
        console.error('Registration error:', err);
        this.showAlert(err.message || 'Business registration failed. Please try again.', 'danger');
    })
    .finally(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
};

BusinessRegistration.prototype.collectFormData = function() {
    this.formData = {
        businessName: document.getElementById('businessName').value,
        contactPerson: document.getElementById('contactPerson').value,
        phoneNumber: document.getElementById('phoneNumber').value,
        businessEmail: document.getElementById('businessEmail').value,
        businessLocation: document.getElementById('businessLocation').value,
        categories: this.getSelectedCategories(),
        businessTypes: this.getSelectedBusinessTypes(),
        businessDescription: document.getElementById('businessDescription').value,
        operatingHours: this.getOperatingHoursText(),
        deliveryOptions: document.getElementById('deliveryOptions').value,
        paymentMethods: this.getSelectedPaymentMethods(),
        socialMedia: {
            facebook: document.getElementById('facebookLink').value,
            instagram: document.getElementById('instagramLink').value
        },
        submittedAt: new Date().toISOString(),
        status: 'pending',
        userId: window.authManager?.currentUser?.id
    };
    
    console.log('Form data collected:', this.formData);
};

BusinessRegistration.prototype.getSelectedPaymentMethods = function() {
    const methods = [];
    ['cash', 'momo', 'bank', 'card'].forEach(method => {
        const checkbox = document.getElementById(`payment_${method}`);
        if (checkbox && checkbox.checked) {
            methods.push(method);
        }
    });
    return methods;
};

BusinessRegistration.prototype.handleRegistrationSuccess = function() {
    // Store registration data locally
    const registrations = JSON.parse(localStorage.getItem('businessRegistrations') || '[]');
    registrations.push(this.formData);
    localStorage.setItem('businessRegistrations', JSON.stringify(registrations));
    
    // Show success message
    this.showSuccessModal();
};

BusinessRegistration.prototype.showSuccessModal = function() {
    const modalHTML = `
        <div class="modal fade" id="successModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-body text-center p-4">
                        <div class="mb-4">
                            <i class="fas fa-check-circle fa-5x text-success"></i>
                        </div>
                        <h4 class="mb-3">Registration Submitted Successfully!</h4>
                        <p class="mb-4">
                            Your business registration has been submitted for review. 
                            You'll receive an email notification within 24-48 hours once approved.
                        </p>
                        <div class="d-grid gap-2">
                            <button class="btn btn-success" onclick="goToMarketplace()">
                                <i class="fas fa-store me-2"></i>Go to Marketplace
                            </button>
                            <button class="btn btn-outline-secondary" onclick="goToHome()">
                                <i class="fas fa-home me-2"></i>Back to Home
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    const modal = new bootstrap.Modal(document.getElementById('successModal'));
    modal.show();
    
    // Remove modal from DOM when hidden
    document.getElementById('successModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('successModal').remove();
    });
};

// Global navigation functions
window.goToMarketplace = function() {
    window.location.href = 'marketplace.html';
};

window.goToHome = function() {
    window.location.href = 'index.html';
};

// Utility method for showing alerts
BusinessRegistration.prototype.showAlert = function(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alertDiv && alertDiv.parentNode) {
            alertDiv.parentNode.removeChild(alertDiv);
        }
    }, 5000);
};

// Initialize business registration when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.businessRegistration = new BusinessRegistration();
});

// Export for use in other modules
window.BusinessRegistration = BusinessRegistration;
