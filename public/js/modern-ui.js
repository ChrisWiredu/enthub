// Modern UI enhancements for KNUST Enterprise Hub

// Enhanced search functionality - supports both legacy and modern systems
function performSearch() {
    // Check if we're on a marketplace page with products
    if (window.marketplace && document.getElementById('searchInput')) {
        // Use legacy marketplace search for products
        console.log('🛒 Using legacy marketplace search');
        return window.marketplace.performSearch();
    }
    
    // Use modern business search
    const searchTerm = document.getElementById('globalSearch').value;
    const category = document.getElementById('categoryFilter').value;
    
    console.log('🔍 Searching businesses for:', searchTerm, 'in category:', category);
    
    try {
        // Get all businesses
        const allBusinesses = getAllBusinesses();
        let filteredBusinesses = allBusinesses;
        
        // Apply search filter
        if (searchTerm.trim()) {
            filteredBusinesses = filteredBusinesses.filter(business =>
                business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                business.description.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        // Apply category filter
        if (category) {
            filteredBusinesses = filteredBusinesses.filter(business =>
                business.category === category
            );
        }
        
        console.log('🎯 Business search results:', filteredBusinesses.length);
        
        // Render results immediately
        renderBusinesses(filteredBusinesses);
        
        // Show feedback
        if (searchTerm.trim()) {
            showAlert(`Found ${filteredBusinesses.length} results for "${searchTerm}"${category ? ` in ${category}` : ''}`, 'success');
        } else if (category) {
            showAlert(`Found ${filteredBusinesses.length} businesses in ${category}`, 'success');
        } else {
            showAlert('Please enter a search term', 'warning');
        }
        
    } catch (error) {
        console.error('❌ Error in performSearch:', error);
        showAlert('Error performing search. Please try again.', 'danger');
    }
}

// Filter businesses by category
function filterByCategory(category) {
    console.log('🔍 Filtering by category:', category);
    
    try {
    // Update the category filter dropdown
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.value = category;
    }
    
        // Get businesses directly
        const allBusinesses = getAllBusinesses();
        console.log('🏢 Total businesses:', allBusinesses.length);
        
        // Filter by category
        const filteredBusinesses = allBusinesses.filter(business => 
            business.category === category
        );
        console.log('🎯 Filtered businesses:', filteredBusinesses.length, 'for category:', category);
        
        // Render immediately without delay
        renderBusinesses(filteredBusinesses);
    
    // Show feedback
        showAlert(`Found ${filteredBusinesses.length} businesses in ${category}`, 'success');
        
    } catch (error) {
        console.error('❌ Error in filterByCategory:', error);
        showAlert('Error filtering businesses. Please try again.', 'danger');
    }
}

// Enhanced business filtering
function filterBusinesses(searchTerm = '', category = '') {
    console.log('📊 filterBusinesses called with:', { searchTerm, category });
    
    const businessGrid = document.getElementById('businessGrid');
    if (!businessGrid) {
        console.error('❌ businessGrid element not found!');
        return;
    }
    
    console.log('✅ businessGrid found:', businessGrid);
    
    // Show skeleton loading
    showSkeletonCards(businessGrid, 6);
    
    setTimeout(() => {
        // Get current businesses (this would normally come from API)
        const businesses = getStaticBusinesses();
        console.log('📋 Total businesses:', businesses.length);
        
        let filteredBusinesses = businesses;
        
        // Apply search filter
        if (searchTerm.trim()) {
            filteredBusinesses = filteredBusinesses.filter(business =>
                business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                business.description.toLowerCase().includes(searchTerm.toLowerCase())
            );
            console.log('🔍 After search filter:', filteredBusinesses.length);
        }
        
        // Apply category filter
        if (category) {
            filteredBusinesses = filteredBusinesses.filter(business =>
                business.category === category
            );
            console.log('🏷️ After category filter:', filteredBusinesses.length, 'for category:', category);
        }
        
        console.log('🎯 Final filtered businesses:', filteredBusinesses.length);
        
        // Render filtered results
        renderBusinesses(filteredBusinesses);
        
        // Update business count in hero
        const businessCount = document.getElementById('businessCount');
        if (businessCount) {
            businessCount.textContent = `${filteredBusinesses.length}+`;
        }
    }, 800);
}

// Enhanced business card rendering
function renderEnhancedBusinessCard(business, index) {
    const delay = index * 100; // Stagger animation
    
    return `
        <div class="col fade-in" style="animation-delay: ${delay}ms;">
            <div class="card h-100 business-card hover-lift">
                <div class="position-relative">
                    <img src="${business.logo_url}" class="card-img-top business-card-img" alt="${business.name}">
                    <div class="position-absolute top-0 end-0 m-2">
                        <span class="category-badge">${business.category}</span>
                    </div>
                    ${business.featured ? '<div class="position-absolute top-0 start-0 m-2"><span class="badge bg-warning text-dark"><i class="fas fa-star me-1"></i>Featured</span></div>' : ''}
                </div>
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h5 class="card-title mb-0">${business.name}</h5>
                        <div class="rating-star">
                            ${generateStarRating(business.average_rating || 0)}
                        </div>
                    </div>
                    <p class="card-text text-muted small mb-3">${business.description}</p>
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <div class="d-flex align-items-center">
                            <i class="fas fa-map-marker-alt text-muted me-1"></i>
                            <span class="text-muted small">${business.location}</span>
                        </div>
                        <div class="text-end">
                            <small class="text-muted">${business.review_count || 0} reviews</small>
                        </div>
                    </div>
                    <div class="d-flex gap-2">
                        <button class="btn btn-outline-primary btn-sm flex-fill" onclick="viewBusiness(${business.id})">
                            <i class="fas fa-eye me-1"></i> View
                        </button>
                        <button class="btn btn-primary btn-sm" onclick="quickContact(${business.id})" title="Quick Contact">
                            <i class="fas fa-phone"></i>
                        </button>
                        <button class="btn btn-outline-secondary btn-sm" onclick="addToFavorites(${business.id})" title="Add to Favorites">
                            <i class="far fa-heart"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Update the main renderBusinesses function
function renderBusinesses(businesses) {
    const container = document.querySelector('#businessGrid');
    if (!container) {
        console.error('❌ Business grid container not found!');
        return;
    }
    
    console.log('🎨 Rendering', businesses.length, 'businesses');
    console.log('📋 First 3 businesses:', businesses.slice(0, 3).map(b => ({ id: b.id, name: b.name, category: b.category })));
    
    if (businesses.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-search fa-3x text-muted mb-3"></i>
                <h4>No businesses found</h4>
                <p class="text-muted">Try adjusting your search criteria or browse all categories.</p>
                <button class="btn btn-primary" onclick="clearFilters()">
                    <i class="fas fa-refresh me-2"></i> Show All Businesses
                </button>
            </div>
        `;
        return;
    }
    
    let html = '';
    businesses.forEach((business, index) => {
        html += `
            <div class="col fade-in" style="animation-delay: ${index * 100}ms;">
                <div class="card h-100 business-card hover-lift">
                    <img src="${business.logo_url || 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(business.name)}" 
                         class="card-img-top business-card-img" alt="${business.name}">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="card-title mb-0">${business.name}</h5>
                            <span class="badge category-badge">${business.category}</span>
                        </div>
                        <p class="card-text text-muted small">${business.description}</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <div>
                                <span class="rating-star">
                                    ${generateStarRating(business.average_rating || 0)}
                                    (${business.review_count || 0})
                                </span>
                            </div>
                            <span class="text-muted small">
                                <i class="fas fa-map-marker-alt"></i> ${business.location}
                            </span>
                        </div>
                    </div>
                    <div class="card-footer bg-white border-0">
                        <button class="btn btn-sm btn-outline-primary w-100" onclick="viewBusiness(${business.id})">
                            View Business
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    
    console.log('📝 Generated HTML length:', html.length);
    console.log('🎭 Found', container.querySelectorAll('.col').length, 'business cards in DOM');
    
    // Trigger animations
    setTimeout(() => {
        container.querySelectorAll('.fade-in').forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }, 100);
}

// Quick contact functionality
function quickContact(businessId) {
    // This would open a quick contact modal or redirect to WhatsApp
    showAlert('Quick contact feature coming soon!', 'info');
}

// Add to favorites functionality
function addToFavorites(businessId) {
    const button = event.target.closest('button');
    const icon = button.querySelector('i');
    
    if (icon.classList.contains('far')) {
        icon.classList.remove('far');
        icon.classList.add('fas');
        button.classList.add('text-danger');
        showAlert('Added to favorites!', 'success');
    } else {
        icon.classList.remove('fas');
        icon.classList.add('far');
        button.classList.remove('text-danger');
        showAlert('Removed from favorites', 'info');
    }
}

// Clear all filters
function clearFilters() {
    document.getElementById('globalSearch').value = '';
    document.getElementById('categoryFilter').value = '';
    
    // Show all businesses
    const allBusinesses = getAllBusinesses();
    renderBusinesses(allBusinesses);
    showAlert(`Showing all ${allBusinesses.length} businesses`, 'info');
}

// Enhanced search with Enter key support and suggestions
function setupEnhancedSearch() {
    const searchInput = document.getElementById('globalSearch');
    if (searchInput) {
        // Create suggestions dropdown
        createSearchSuggestions();
        
        let selectedSuggestionIndex = -1;
        
        searchInput.addEventListener('keydown', function(e) {
            const suggestionsDiv = document.getElementById('searchSuggestions');
            const suggestions = suggestionsDiv.querySelectorAll('.suggestion-item');
            
            switch(e.key) {
                case 'Enter':
                    e.preventDefault();
                    if (selectedSuggestionIndex >= 0 && suggestions[selectedSuggestionIndex]) {
                        suggestions[selectedSuggestionIndex].click();
                    } else {
                        performAdvancedSearch();
                        hideSearchSuggestions();
                    }
                    break;
                    
                case 'ArrowDown':
                    e.preventDefault();
                    if (suggestions.length > 0) {
                        selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, suggestions.length - 1);
                        highlightSuggestion(suggestions, selectedSuggestionIndex);
                    }
                    break;
                    
                case 'ArrowUp':
                    e.preventDefault();
                    if (suggestions.length > 0) {
                        selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
                        highlightSuggestion(suggestions, selectedSuggestionIndex);
                    }
                    break;
                    
                case 'Escape':
                    hideSearchSuggestions();
                    selectedSuggestionIndex = -1;
                    break;
            }
        });
        
        // Add search suggestions with live filtering
        searchInput.addEventListener('input', function(e) {
            const query = e.target.value.trim();
            console.log('🔤 Search input changed:', query);
            if (query.length > 0) {
                showSearchSuggestions(query);
                // Also trigger search with debounce
                debounce(performAdvancedSearch, 300)();
            } else {
                hideSearchSuggestions();
                // Clear results when search is empty
                debounce(performAdvancedSearch, 300)();
            }
        });
        
        // Hide suggestions when clicking outside
        document.addEventListener('click', function(e) {
            if (!searchInput.contains(e.target) && !document.getElementById('searchSuggestions').contains(e.target)) {
                hideSearchSuggestions();
            }
        });
        
        // Add search button event listener
        const searchButton = document.querySelector('button[onclick="performSearch()"]');
        if (searchButton) {
            searchButton.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('🔍 Search button clicked');
                performAdvancedSearch();
            });
        }
        
        // Hide suggestions when input loses focus (with delay to allow clicking)
        searchInput.addEventListener('blur', function() {
            setTimeout(hideSearchSuggestions, 150);
        });
    }
}

// Create search suggestions dropdown
function createSearchSuggestions() {
    const searchBox = document.querySelector('.search-box');
    if (searchBox && !document.getElementById('searchSuggestions')) {
        const suggestionsDiv = document.createElement('div');
        suggestionsDiv.id = 'searchSuggestions';
        suggestionsDiv.className = 'search-suggestions';
        suggestionsDiv.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 2px solid #28a745;
            border-top: none;
            border-radius: 0 0 12px 12px;
            box-shadow: 0 8px 25px rgba(0,0,0,0.2);
            max-height: 350px;
            overflow-y: auto;
            z-index: 1000;
            display: none;
        `;
        searchBox.style.position = 'relative';
        searchBox.appendChild(suggestionsDiv);
    }
}

// Show search suggestions based on query
function showSearchSuggestions(query) {
    const suggestions = generateSearchSuggestions(query);
    const suggestionsDiv = document.getElementById('searchSuggestions');
    
    console.log('🔍 Search suggestions for "' + query + '":', suggestions);
    
    if (suggestions.length === 0) {
        hideSearchSuggestions();
        return;
    }
    
    let html = '';
    suggestions.forEach((suggestion, index) => {
        const highlightedText = highlightSearchMatch(suggestion.text, query);
        html += `
            <div class="suggestion-item" data-text="${suggestion.text}" data-type="${suggestion.type}" 
                 style="padding: 15px 20px; cursor: pointer; border-bottom: 2px solid #f8f9fa; display: flex; align-items: center; transition: all 0.2s ease; background: white;">
                <i class="fas ${suggestion.icon} me-3" style="color: #28a745; width: 18px; font-size: 16px;"></i>
                <div>
                    <div style="font-weight: 600; color: #333; font-size: 15px;">${highlightedText}</div>
                    <small style="color: #28a745; font-weight: 500;">${suggestion.category}</small>
                </div>
            </div>
        `;
    });
    
    suggestionsDiv.innerHTML = html;
    suggestionsDiv.style.display = 'block';
    
    // Add click event listeners to suggestion items
    suggestionsDiv.querySelectorAll('.suggestion-item').forEach(item => {
        item.addEventListener('click', function() {
            const text = this.getAttribute('data-text');
            const type = this.getAttribute('data-type');
            selectSuggestion(text, type);
        });
    });
    
    // Add hover effects
    suggestionsDiv.querySelectorAll('.suggestion-item').forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.backgroundColor = '#e8f5e8';
            this.style.borderLeft = '4px solid #28a745';
            this.style.transform = 'translateX(2px)';
        });
        item.addEventListener('mouseleave', function() {
            this.style.backgroundColor = 'white';
            this.style.borderLeft = 'none';
            this.style.transform = 'translateX(0)';
        });
    });
}

// Generate search suggestions based on query
function generateSearchSuggestions(query) {
    const businesses = getAllBusinesses();
    const suggestions = [];
    const queryLower = query.toLowerCase();
    
    // Add business name suggestions
    businesses.forEach(business => {
        if (business.name.toLowerCase().includes(queryLower)) {
            suggestions.push({
                text: business.name,
                type: 'business',
                category: business.category,
                icon: 'fa-store'
            });
        }
    });
    
    // Add category suggestions
    const categories = ['Food & Drinks', 'Electronics', 'Fashion', 'Services', 'Books & Stationery', 'Health & Wellness'];
    categories.forEach(category => {
        if (category.toLowerCase().includes(queryLower)) {
            suggestions.push({
                text: category,
                type: 'category',
                category: 'Category',
                icon: 'fa-tags'
            });
        }
    });
    
    // Add service/product type suggestions
    const serviceTypes = [
        { text: 'Hair styling', category: 'Beauty Services', icon: 'fa-cut' },
        { text: 'Phone repair', category: 'Electronics Services', icon: 'fa-mobile-alt' },
        { text: 'Laptop repair', category: 'Electronics Services', icon: 'fa-laptop' },
        { text: 'Food delivery', category: 'Food Services', icon: 'fa-truck' },
        { text: 'Laundry service', category: 'Personal Services', icon: 'fa-tshirt' },
        { text: 'Textbooks', category: 'Educational', icon: 'fa-book' },
        { text: 'Phone accessories', category: 'Electronics', icon: 'fa-headphones' },
        { text: 'Fitness equipment', category: 'Health & Wellness', icon: 'fa-dumbbell' },
        { text: 'African prints', category: 'Fashion', icon: 'fa-palette' },
        { text: 'Smoothies', category: 'Food & Drinks', icon: 'fa-glass-whiskey' }
    ];
    
    serviceTypes.forEach(service => {
        if (service.text.toLowerCase().includes(queryLower)) {
            suggestions.push(service);
        }
    });
    
    // Add location suggestions
    const locations = ['Unity Hall', 'Africa Hall', 'Independence Hall', 'Queen\'s Hall', 'Katanga Hall', 'Republic Hall', 'CCB', 'Ayeduase', 'Kotei', 'Hall 6'];
    locations.forEach(location => {
        if (location.toLowerCase().includes(queryLower)) {
            suggestions.push({
                text: location,
                type: 'location',
                category: 'Location',
                icon: 'fa-map-marker-alt'
            });
        }
    });
    
    // Remove duplicates and limit to 8 suggestions
    const uniqueSuggestions = suggestions.filter((item, index, arr) => 
        arr.findIndex(i => i.text === item.text) === index
    );
    
    return uniqueSuggestions.slice(0, 8);
}

// Highlight matching text in suggestions
function highlightSearchMatch(text, query) {
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<span style="background-color: #28a745; color: white; padding: 2px 4px; border-radius: 3px; font-weight: bold;">$1</span>');
}

// Select a suggestion
function selectSuggestion(text, type) {
    const searchInput = document.getElementById('globalSearch');
    searchInput.value = text;
    
    // Perform search based on suggestion type
    if (type === 'category') {
        filterByCategory(text);
    } else {
        performAdvancedSearch();
    }
    
    hideSearchSuggestions();
}

// Hide search suggestions
function hideSearchSuggestions() {
    const suggestionsDiv = document.getElementById('searchSuggestions');
    if (suggestionsDiv) {
        suggestionsDiv.style.display = 'none';
    }
}

// Highlight selected suggestion for keyboard navigation
function highlightSuggestion(suggestions, selectedIndex) {
    suggestions.forEach((item, index) => {
        if (index === selectedIndex) {
            item.style.backgroundColor = '#28a745';
            item.style.color = 'white';
            item.style.borderLeft = '4px solid #155724';
            item.style.transform = 'translateX(3px)';
        } else {
            item.style.backgroundColor = 'white';
            item.style.color = '#333';
            item.style.borderLeft = 'none';
            item.style.transform = 'translateX(0)';
        }
    });
}

// Smooth scrolling for navigation
function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            
            // Skip if it's just "#" or empty
            if (!href || href === '#') {
                return;
            }
            
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Lazy loading for images
function setupLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Add floating action button for quick business registration
function addFloatingActionButton() {
    const fab = document.createElement('button');
    fab.className = 'fab d-lg-none'; // Only show on mobile
    fab.innerHTML = '<i class="fas fa-plus"></i>';
    fab.title = 'Register Business';
    fab.onclick = () => {
        if (authManager && authManager.isAuthenticated()) {
            window.location.hash = '#register-business';
        } else {
            authManager.showAuthRequiredMessage('register a business');
        }
    };
    
    document.body.appendChild(fab);
}

// Parallax effect for hero section
function setupParallaxEffect() {
    const hero = document.querySelector('.hero-section');
    if (hero) {
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const parallax = scrolled * 0.5;
            hero.style.transform = `translateY(${parallax}px)`;
        });
    }
}

// Initialize all modern UI features
function initializeModernUI() {
    setupEnhancedSearch();
    setupSmoothScrolling();
    setupLazyLoading();
    addFloatingActionButton();
    // setupParallaxEffect(); // Disabled for better performance
    
    // Load businesses with enhanced rendering
    if (window.location.hash === '#business-list' || !window.location.hash) {
        setTimeout(() => {
            const allBusinesses = getAllBusinesses();
            console.log('🏢 Loading', allBusinesses.length, 'businesses for homepage display');
            renderBusinesses(allBusinesses);
            console.log('✅ Initial businesses loaded');
        }, 500);
    }
}

// Advanced Filters Functionality
function toggleAdvancedFilters() {
    const panel = document.getElementById('advancedFiltersPanel');
    if (panel) {
        panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    }
}

// Enhanced Search and Filter Functions
function performAdvancedSearch() {
    const searchTerm = document.getElementById('globalSearch')?.value || '';
    const category = document.getElementById('categoryFilter')?.value || '';
    const location = document.getElementById('locationFilter')?.value || '';
    const minPrice = document.getElementById('minPrice')?.value || '';
    const maxPrice = document.getElementById('maxPrice')?.value || '';
    const rating = document.getElementById('ratingFilter')?.value || '';
    const sortBy = document.getElementById('sortFilter')?.value || 'name';
    const studentDiscount = document.getElementById('studentDiscount')?.checked || false;
    const deliveryAvailable = document.getElementById('deliveryAvailable')?.checked || false;
    
    console.log('Advanced search filters:', {
        searchTerm, category, location, minPrice, maxPrice, rating, sortBy, studentDiscount, deliveryAvailable
    });
    
    let filteredBusinesses = getAllBusinesses();
    
    // Apply filters
    if (searchTerm) {
        filteredBusinesses = filteredBusinesses.filter(business => 
            business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            business.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            business.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    if (category) {
        filteredBusinesses = filteredBusinesses.filter(business => 
            business.category === category
        );
    }
    
    if (location) {
        filteredBusinesses = filteredBusinesses.filter(business => 
            business.location === location
        );
    }
    
    if (rating) {
        filteredBusinesses = filteredBusinesses.filter(business => 
            business.average_rating >= parseFloat(rating)
        );
    }
    
    // Sort results
    switch (sortBy) {
        case 'rating':
            filteredBusinesses.sort((a, b) => b.average_rating - a.average_rating);
            break;
        case 'reviews':
            filteredBusinesses.sort((a, b) => b.review_count - a.review_count);
            break;
        case 'location':
            filteredBusinesses.sort((a, b) => a.location.localeCompare(b.location));
            break;
        default:
            filteredBusinesses.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    // Render filtered results
    renderBusinesses(filteredBusinesses);
    
    // Show results count
    const resultCount = document.getElementById('resultCount');
    if (resultCount) {
        resultCount.textContent = `Showing ${filteredBusinesses.length} businesses`;
    }
    
    // Update business count in hero
    const businessCount = document.getElementById('businessCount');
    if (businessCount) {
        businessCount.textContent = `${filteredBusinesses.length}+`;
    }
    
    console.log('✅ Advanced search completed:', filteredBusinesses.length, 'results');
}

// Enhanced Business Card Rendering
function renderEnhancedBusinessCard(business) {
    const badges = [];
    if (business.student_discount) badges.push('<span class="badge bg-success">Student Discount</span>');
    if (business.delivery_available) badges.push('<span class="badge bg-info">Free Delivery</span>');
    if (business.is_verified) badges.push('<span class="badge bg-warning">Verified</span>');
    
    const badgesHtml = badges.length > 0 ? `<div class="student-badges">${badges.join('')}</div>` : '';
    
    const quickActions = `
        <div class="card-overlay">
            <div class="quick-actions">
                <button class="btn btn-sm btn-light" title="Quick View" onclick="quickViewBusiness(${business.id})">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-light" title="Add to Favorites" onclick="toggleFavorite(${business.id})">
                    <i class="fas fa-heart"></i>
                </button>
                <button class="btn btn-sm btn-light" title="Share" onclick="shareBusiness(${business.id})">
                    <i class="fas fa-share"></i>
                </button>
            </div>
        </div>
    `;
    
    const priceRange = business.price_range ? 
        `<div class="price-range mb-2">
            <span class="text-success fw-bold">${business.price_range}</span>
            <small class="text-muted">per item</small>
        </div>` : '';
    
    const actionButtons = `
        <div class="action-buttons">
            <a href="#" class="btn btn-primary btn-sm w-100 mb-2" onclick="visitBusiness(${business.id})">
                <i class="fas fa-store me-1"></i>Visit Store
            </a>
            <div class="row g-1">
                <div class="col-6">
                    <button class="btn btn-outline-success btn-sm w-100" onclick="callBusiness('${business.contact_number.replace(/'/g, "\\'")}')">
                        <i class="fas fa-phone me-1"></i>Call
                    </button>
                </div>
                <div class="col-6">
                    <button class="btn btn-outline-primary btn-sm w-100" onclick="whatsappBusiness('${business.whatsapp_link.replace(/'/g, "\\'")}')">
                        <i class="fab fa-whatsapp me-1"></i>WhatsApp
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return `
        <div class="col">
            <div class="card h-100 fade-in business-card-enhanced">
                <div class="card-image-container">
                    <img src="${business.logo_url || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjNENBRjUwIi8+Cjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+QnVzaW5lc3M8L3RleHQ+Cjwvc3ZnPg=='}" class="card-img-top business-card-img" alt="${business.name}">
                    ${badgesHtml}
                    ${quickActions}
                </div>
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h5 class="card-title mb-0">${business.name}</h5>
                        <span class="badge category-badge">${getCategoryEmoji(business.category)} ${business.category}</span>
                    </div>
                    <p class="card-text text-muted small">${business.description}</p>
                    
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <div class="rating-container">
                            <span class="rating-star">${generateStarRating(business.average_rating)}</span>
                            <span class="rating-text">${business.average_rating} (${business.review_count} reviews)</span>
                        </div>
                        <span class="location-text">
                            <i class="fas fa-map-marker-alt"></i> ${business.location}
                        </span>
                    </div>
                    
                    ${priceRange}
                    ${actionButtons}
                </div>
            </div>
        </div>
    `;
}

// Helper Functions
function getCategoryEmoji(category) {
    const emojis = {
        'Food & Drinks': '🍕',
        'Fashion': '👕',
        'Electronics': '💻',
        'Services': '🛠️',
        'Books & Stationery': '📚',
        'Health & Wellness': '💪',
        'Transportation': '🚗',
        'Academic Services': '🎓'
    };
    return emojis[category] || '🏪';
}

function quickViewBusiness(businessId) {
    console.log('Quick view business:', businessId);
    // Implement quick view modal
}

function toggleFavorite(businessId) {
    console.log('Toggle favorite:', businessId);
    // Implement favorite functionality
}

function shareBusiness(businessId) {
    console.log('Share business:', businessId);
    // Implement share functionality
}

function visitBusiness(businessId) {
    console.log('Visit business:', businessId);
    // Navigate to business page
}

function callBusiness(phoneNumber) {
    console.log('Call business:', phoneNumber);
    window.open(`tel:${phoneNumber}`);
}

function whatsappBusiness(whatsappLink) {
    console.log('WhatsApp business:', whatsappLink);
    window.open(whatsappLink, '_blank');
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎉 Modern UI JavaScript loaded successfully!');
    
    // Test if functions are available
    const allBusinesses = getAllBusinesses();
    console.log('📊 Total businesses available:', allBusinesses.length);
    
    // Setup enhanced search event listeners
    setupEnhancedSearchListeners();
    
    // Initialize AI recommendations
    if (window.aiRecommendations) {
        console.log('🤖 Initializing AI recommendations...');
        window.aiRecommendations.generateRecommendations();
        window.aiRecommendations.displayRecommendations();
    }
    
    // Initialize UI components with delay to ensure mock data service is loaded
    setTimeout(() => {
        // Double-check mock data service is available
        if (window.mockDataService && window.mockDataService.getAllBusinesses) {
            console.log('🎯 Mock data service confirmed available');
        } else {
            console.log('⚠️ Mock data service still not available after delay');
        }
        initializeModernUI();
    }, 200);
});

function setupEnhancedSearchListeners() {
    // Setup enhanced search with auto-fill suggestions
    setupEnhancedSearch();
    
    // Note: setupEnhancedSearch() already handles the input event listener
    // No need to add another one here
    
    // Filter dropdowns
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', performAdvancedSearch);
    }
    
    const locationFilter = document.getElementById('locationFilter');
    if (locationFilter) {
        locationFilter.addEventListener('change', performAdvancedSearch);
    }
    
    // Advanced filters
    const ratingFilter = document.getElementById('ratingFilter');
    if (ratingFilter) {
        ratingFilter.addEventListener('change', performAdvancedSearch);
    }
    
    const sortFilter = document.getElementById('sortFilter');
    if (sortFilter) {
        sortFilter.addEventListener('change', performAdvancedSearch);
    }
    
    const studentDiscount = document.getElementById('studentDiscount');
    if (studentDiscount) {
        studentDiscount.addEventListener('change', performAdvancedSearch);
    }
    
    const deliveryAvailable = document.getElementById('deliveryAvailable');
    if (deliveryAvailable) {
        deliveryAvailable.addEventListener('change', performAdvancedSearch);
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Generate star rating HTML (shared function)
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    let html = '';
    
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            html += '<i class="fas fa-star"></i>';
        } else if (i === fullStars && hasHalfStar) {
            html += '<i class="fas fa-star-half-alt"></i>';
        } else {
            html += '<i class="far fa-star"></i>';
        }
    }
    
    return html;
}

// View business details function
function viewBusiness(businessId) {
    console.log('📖 Viewing business:', businessId);
    
    // Track business view for AI recommendations
    if (window.aiRecommendations) {
        const business = getAllBusinesses().find(b => b.id === businessId);
        window.aiRecommendations.recordView(businessId, business?.category);
    }
    
    // Track business view for seller metrics
    if (window.sellerMetrics) {
        window.sellerMetrics.trackBusinessMetric(businessId, 'view', 1);
    }
    
    // Dispatch business viewed event
    document.dispatchEvent(new CustomEvent('businessViewed', {
        detail: { businessId: businessId, category: getAllBusinesses().find(b => b.id === businessId)?.category }
    }));
    
    // Redirect to dedicated business page
    window.location.href = `business.html?id=${businessId}`;
}

// Create business detail modal
function createBusinessDetailModal(business) {
    // Remove existing modal
    const existingModal = document.getElementById('businessDetailModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modalHTML = `
        <div class="modal fade" id="businessDetailModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${business.name}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-4">
                                <img src="${business.logo_url}" class="img-fluid rounded mb-3" alt="${business.name}" 
                                     style="width: 100%; height: 200px; object-fit: cover;">
                                <div class="text-center">
                                    <span class="badge bg-success mb-2">${business.category}</span>
                                    <div class="rating-star mb-2">
                                        ${generateStarRating(business.average_rating)}
                                        <span class="ms-2">(${business.review_count} reviews)</span>
                                    </div>
                                    <p class="text-muted">
                                        <i class="fas fa-map-marker-alt me-1"></i>
                                        ${business.location}
                                    </p>
                                </div>
                            </div>
                            <div class="col-md-8">
                                <h6>About This Business</h6>
                                <p class="text-muted">${business.description}</p>
                                
                                <h6 class="mt-4">Contact Information</h6>
                                <div class="d-flex gap-2 mb-3">
                                    <button class="btn btn-success btn-sm" onclick="quickContact(${business.id})">
                                        <i class="fab fa-whatsapp me-1"></i> WhatsApp
                                    </button>
                                    <button class="btn btn-primary btn-sm" onclick="quickContact(${business.id})">
                                        <i class="fas fa-phone me-1"></i> Call
                                    </button>
                                    <button class="btn btn-outline-secondary btn-sm" onclick="addToFavorites(${business.id})">
                                        <i class="far fa-heart me-1"></i> Save
                                    </button>
                                </div>
                                
                                <h6 class="mt-4">Popular Services</h6>
                                <div class="row">
                                    ${generateSampleServices(business.category)}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        <button type="button" class="btn btn-success" onclick="quickContact(${business.id})">
                            <i class="fab fa-whatsapp me-1"></i> Contact Business
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('businessDetailModal'));
    modal.show();
    
    // Remove modal from DOM when hidden
    document.getElementById('businessDetailModal').addEventListener('hidden.bs.modal', () => {
        document.getElementById('businessDetailModal').remove();
    });
}

// Generate sample services based on category
function generateSampleServices(category) {
    const services = {
        'Food & Drinks': [
            { name: 'Jollof Rice', price: 'GHS 25', icon: 'fa-utensils' },
            { name: 'Banku & Tilapia', price: 'GHS 30', icon: 'fa-fish' },
            { name: 'Fresh Smoothies', price: 'GHS 15', icon: 'fa-glass-whiskey' }
        ],
        'Electronics': [
            { name: 'Phone Repair', price: 'GHS 50+', icon: 'fa-mobile-alt' },
            { name: 'Laptop Service', price: 'GHS 100+', icon: 'fa-laptop' },
            { name: 'Accessories', price: 'GHS 20+', icon: 'fa-headphones' }
        ],
        'Fashion': [
            { name: 'African Prints', price: 'GHS 80+', icon: 'fa-tshirt' },
            { name: 'Casual Wear', price: 'GHS 60+', icon: 'fa-user-tie' },
            { name: 'Accessories', price: 'GHS 25+', icon: 'fa-gem' }
        ],
        'Services': [
            { name: 'Hair Styling', price: 'GHS 40+', icon: 'fa-cut' },
            { name: 'Laundry', price: 'GHS 20+', icon: 'fa-tshirt' },
            { name: 'Printing', price: 'GHS 5+', icon: 'fa-print' }
        ],
        'Books & Stationery': [
            { name: 'Textbooks', price: 'GHS 50+', icon: 'fa-book' },
            { name: 'Notebooks', price: 'GHS 15+', icon: 'fa-book-open' },
            { name: 'Stationery', price: 'GHS 10+', icon: 'fa-pen' }
        ],
        'Health & Wellness': [
            { name: 'Gym Access', price: 'GHS 30/month', icon: 'fa-dumbbell' },
            { name: 'Health Consultation', price: 'GHS 25', icon: 'fa-user-md' },
            { name: 'Vitamins', price: 'GHS 40+', icon: 'fa-pills' }
        ]
    };
    
    const categoryServices = services[category] || services['Services'];
    
    let html = '';
    categoryServices.forEach(service => {
        html += `
            <div class="col-md-4 mb-3">
                <div class="card border-0 bg-light h-100">
                    <div class="card-body text-center p-3">
                        <i class="fas ${service.icon} fa-2x text-success mb-2"></i>
                        <h6 class="card-title mb-1">${service.name}</h6>
                        <p class="text-success fw-bold mb-0">${service.price}</p>
                    </div>
                </div>
            </div>
        `;
    });
    
    return html;
}

// Export functions for global use - supports both legacy and modern systems
window.performSearch = performSearch;
window.filterByCategory = filterByCategory;
window.quickContact = quickContact;
window.addToFavorites = addToFavorites;
window.clearFilters = clearFilters;
window.generateStarRating = generateStarRating;
window.viewBusiness = viewBusiness;

// Legacy marketplace function bridges
window.sortProducts = function() {
    if (window.marketplace) {
        console.log('🛒 Using legacy sortProducts');
        return window.marketplace.sortProducts();
    }
    console.log('⚠️ Marketplace not available for sorting');
};

window.applyFilters = function() {
    if (window.marketplace) {
        console.log('🛒 Using legacy applyFilters');
        return window.marketplace.applyFilters();
    }
    console.log('⚠️ Marketplace not available for filtering');
};

window.refreshMarketplace = function() {
    if (window.marketplace) {
        console.log('🛒 Using legacy refreshMarketplace');
        return window.marketplace.loadProducts().then(() => {
            window.marketplace.renderProducts();
            if (window.showAlert) {
                showAlert('Marketplace refreshed!', 'success');
            }
        });
    }
    console.log('⚠️ Marketplace not available for refresh');
};

// Ensure FAQ modal function is available (fallback)
if (!window.showFAQModal && !window.showAIFAQModal) {
    window.showFAQModal = function(event) {
        if (event) event.preventDefault();
        if (window.showAIFAQModal) {
            window.showAIFAQModal(event);
        } else {
            alert('FAQ functionality will be available soon. Please contact support for any questions.');
        }
    };
}

// Complete business data for filtering - with database fallback
function getAllBusinesses() {
    // Try to use mock data service first, then fallback to static data
    if (window.mockDataService && window.mockDataService.getAllBusinesses) {
        const businesses = window.mockDataService.getAllBusinesses();
        console.log('✅ Using comprehensive mock data service -', businesses.length, 'businesses');
        return businesses;
    }
    
    console.log('⚠️ Mock data service not available, using static fallback');
    return [
        // Food & Drinks (6 businesses)
        {
            id: 1,
            name: "Los Barbados",
            description: "Premium homemade Ghanaian and continental dishes delivered fresh to your hostel. We specialize in jollof rice, banku, fufu, and grilled meats.",
            category: "Food & Drinks",
            location: "Unity Hall",
            average_rating: 4.6,
            review_count: 127,
            logo_url: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDE1MCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTUwIiBmaWxsPSIjNENBRjUwIi8+Cjx0ZXh0IHg9Ijc1IiB5PSI3NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkxPU0I8L3RleHQ+Cjwvc3ZnPg=="
        },
        {
            id: 7,
            name: "Mama Efya's Kitchen",
            description: "Authentic Ghanaian dishes including banku, fufu, and jollof rice.",
            category: "Food & Drinks",
            location: "Queen's Hall",
            average_rating: 4.7,
            review_count: 45,
            logo_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop"
        },
        {
            id: 8,
            name: "Campus Smoothie Bar",
            description: "Fresh smoothies, juices, and healthy snacks for busy students.",
            category: "Food & Drinks",
            location: "Republic Hall",
            average_rating: 4.4,
            review_count: 38,
            logo_url: "https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=300&h=200&fit=crop"
        },
        
        // Electronics (3 businesses)
        {
            id: 2,
            name: "Ayeduase Tech Solutions",
            description: "Laptop repairs, phone screen replacements, and software installations.",
            category: "Electronics",
            location: "CCB",
            average_rating: 4.5,
            review_count: 37,
            logo_url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=300&h=200&fit=crop"
        },
        {
            id: 9,
            name: "Campus Gadget Hub",
            description: "Phone accessories, earphones, chargers, and portable speakers.",
            category: "Electronics",
            location: "Katanga Hall",
            average_rating: 4.1,
            review_count: 29,
            logo_url: "https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=300&h=200&fit=crop"
        },
        {
            id: 10,
            name: "TechWiz Repairs",
            description: "Computer repairs, data recovery, and software troubleshooting services.",
            category: "Electronics",
            location: "Hall 6",
            average_rating: 4.6,
            review_count: 52,
            logo_url: "https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=300&h=200&fit=crop"
        },
        
        // Fashion (3 businesses)
        {
            id: 3,
            name: "Kwaku's Thrift Collections",
            description: "Trendy clothes and accessories for students at student-friendly prices.",
            category: "Fashion",
            location: "Africa Hall",
            average_rating: 4.2,
            review_count: 15,
            logo_url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=200&fit=crop"
        },
        {
            id: 11,
            name: "Adamma's Boutique",
            description: "African prints, kente accessories, and custom tailoring services.",
            category: "Fashion",
            location: "Independence Hall",
            average_rating: 4.8,
            review_count: 31,
            logo_url: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=300&h=200&fit=crop"
        },
        {
            id: 12,
            name: "Student Style Hub",
            description: "Affordable casual wear, shoes, and fashion accessories for students.",
            category: "Fashion",
            location: "Unity Hall",
            average_rating: 4.3,
            review_count: 22,
            logo_url: "https://images.unsplash.com/photo-1462392246754-28dfa2df8e6b?w=300&h=200&fit=crop"
        },
        
        // Services (4 businesses)
        {
            id: 4,
            name: "Campus Hair Studio",
            description: "Professional hairstyling and braiding services for students.",
            category: "Services",
            location: "Independence Hall",
            average_rating: 4.8,
            review_count: 32,
            logo_url: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDE1MCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTUwIiBmaWxsPSIjRkY5ODAwIi8+Cjx0ZXh0IHg9Ijc1IiB5PSI3NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkhBSVI8L3RleHQ+Cjwvc3ZnPg=="
        },
        {
            id: 5,
            name: "Fresh Braids & Beauty",
            description: "Expert braiding services with modern styles and affordable prices.",
            category: "Services", 
            location: "Africa Hall",
            average_rating: 4.6,
            review_count: 28,
            logo_url: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDE1MCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTUwIiBmaWxsPSIjRTkxRTYzIi8+Cjx0ZXh0IHg9Ijc1IiB5PSI3NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkJSQUlEPC90ZXh0Pgo8L3N2Zz4="
        },
        {
            id: 6,
            name: "AA Digital Services",
            description: "Digital design, printing, and computer services for students.",
            category: "Services",
            location: "Kotei",
            average_rating: 4.3,
            review_count: 19,
            logo_url: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDE1MCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTUwIiBmaWxsPSIjMjE5NkYzIi8+Cjx0ZXh0IHg9Ijc1IiB5PSI3NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFBPC90ZXh0Pgo8L3N2Zz4="
        },
        {
            id: 13,
            name: "QuickWash Laundry",
            description: "Fast and affordable laundry services with pickup and delivery.",
            category: "Services",
            location: "Ayeduase",
            average_rating: 4.5,
            review_count: 67,
            logo_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=200&fit=crop"
        },
        
        // Books & Stationery (2 businesses)
        {
            id: 14,
            name: "Campus Bookstore Plus",
            description: "Textbooks, novels, stationery, and academic materials for all departments.",
            category: "Books & Stationery",
            location: "CCB",
            average_rating: 4.2,
            review_count: 43,
            logo_url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=200&fit=crop"
        },
        {
            id: 15,
            name: "Study Essentials",
            description: "Notebooks, pens, calculators, and study materials at student-friendly prices.",
            category: "Books & Stationery",
            location: "Queen's Hall",
            average_rating: 4.0,
            review_count: 35,
            logo_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=200&fit=crop"
        },
        
        // Health & Wellness (2 businesses)
        {
            id: 16,
            name: "FitLife Gym & Wellness",
            description: "Student fitness center with workout equipment and wellness programs.",
            category: "Health & Wellness",
            location: "Katanga Hall",
            average_rating: 4.6,
            review_count: 58,
            logo_url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=200&fit=crop"
        },
        {
            id: 17,
            name: "Campus Pharmacy Express",
            description: "Medical supplies, first aid, vitamins, and health consultations.",
            category: "Health & Wellness",
            location: "Republic Hall",
            average_rating: 4.7,
            review_count: 41,
            logo_url: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=300&h=200&fit=crop"
        }
    ];
}

// Make sure we have access to data functions
window.getAllBusinesses = getAllBusinesses;
if (typeof window.getStaticBusinesses !== 'function') {
    console.warn('⚠️ getStaticBusinesses not available, using fallback');
    window.getStaticBusinesses = getAllBusinesses;
}
