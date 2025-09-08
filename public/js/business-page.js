// Business Page JavaScript
let currentBusiness = null;
let currentBusinessProducts = [];
let currentBusinessReviews = [];
let selectedRating = 0;

// Initialize business page
document.addEventListener('DOMContentLoaded', function() {
    initializeBusinessPage();
    setupEventListeners();
    loadBusinessFromURL();
});

// Initialize business page
function initializeBusinessPage() {
    console.log('Initializing business page...');
    
    // Initialize cart count (cart manager handles this)
    if (window.cartManager) {
        window.cartManager.updateCartCount();
    }
    
    // Initialize auth state
    if (window.authManager) {
        window.authManager.initializeAuth();
    }
}

// Setup event listeners
function setupEventListeners() {
    // Product search
    const productSearch = document.getElementById('productSearch');
    if (productSearch) {
        productSearch.addEventListener('input', handleProductSearch);
    }
    
    // Rating stars
    const ratingStars = document.querySelectorAll('.rating-star');
    ratingStars.forEach(star => {
        star.addEventListener('click', handleRatingClick);
        star.addEventListener('mouseover', handleRatingHover);
    });
    
    // Review form
    const reviewForm = document.getElementById('reviewForm');
    if (reviewForm) {
        reviewForm.addEventListener('submit', handleReviewSubmit);
    }

    // Review image preview
    const reviewImageInput = document.getElementById('reviewImage');
    if (reviewImageInput) {
        reviewImageInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            const container = document.getElementById('reviewImagePreview');
            const img = document.getElementById('reviewPreviewImg');
            if (file && img && container) {
                const reader = new FileReader();
                reader.onload = () => {
                    img.src = reader.result;
                    container.style.display = 'block';
                };
                reader.readAsDataURL(file);
            } else if (container) {
                container.style.display = 'none';
            }
        });
    }

    // Sort dropdown
    const sortSelect = document.getElementById('productSort');
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            if (!currentBusinessProducts.length) return;
            const val = sortSelect.value;
            const sorted = [...currentBusinessProducts];
            switch (val) {
                case 'price-asc':
                    sorted.sort((a,b) => (a.price||0) - (b.price||0));
                    break;
                case 'price-desc':
                    sorted.sort((a,b) => (b.price||0) - (a.price||0));
                    break;
                case 'name-asc':
                    sorted.sort((a,b) => String(a.name).localeCompare(String(b.name)));
                    break;
                case 'name-desc':
                    sorted.sort((a,b) => String(b.name).localeCompare(String(a.name)));
                    break;
                default:
                    break;
            }
            renderProducts(sorted);
            splitProductsAndServices(sorted);
        });
    }
}

// Load business from URL parameters
function loadBusinessFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const businessId = urlParams.get('id');
    
    if (businessId) {
        loadBusinessDetails(businessId);
    } else {
        // Redirect to home if no business ID
        window.location.href = 'index.html';
    }
}

// Load business details
function loadBusinessDetails(businessId) {
    console.log('Loading business details for ID:', businessId);
    
    // Get business data (in real app, this would be an API call)
    const business = getBusinessById(businessId);
    
    if (!business) {
        showAlert('Business not found', 'error');
        window.location.href = 'index.html';
        return;
    }
    
    currentBusiness = business;
    
    // Load business info
    loadBusinessInfo(business);
    
    // Load products and services
    loadBusinessProducts(business);
    
    // Load reviews
    loadBusinessReviews(business);
    
    // Load about info
    loadBusinessAbout(business);
}

// Get business by ID
function getBusinessById(businessId) {
    // Get all businesses from mock data service or fallback
    let allBusinesses = [];
    
    // Try mock data service first
    if (window.mockDataService) {
        allBusinesses = window.mockDataService.getAllBusinesses();
        console.log('✅ Using mock data service for business lookup');
    } else if (typeof getAllBusinesses === 'function') {
        allBusinesses = getAllBusinesses();
        console.log('⚠️ Using getAllBusinesses fallback');
    } else if (typeof getStaticBusinesses === 'function') {
        allBusinesses = getStaticBusinesses();
        console.log('⚠️ Using getStaticBusinesses fallback');
    } else {
        console.error('❌ No business data source available');
        return null;
    }
    
    const business = allBusinesses.find(b => b.id == businessId);
    console.log('🔍 Found business:', business ? business.name : 'Not found');
    
    return business;
}

// Load business info
function loadBusinessInfo(business) {
    document.getElementById('businessName').textContent = business.name;
    document.getElementById('businessCategory').textContent = business.category;
    document.getElementById('businessLocation').innerHTML = `<i class="fas fa-map-marker-alt me-2"></i>${business.location}`;
    
    // Set business logo
    const logoEl = document.getElementById('businessLogo');
    logoEl.src = business.logo || 'https://via.placeholder.com/120x120?text=' + business.name.charAt(0);
    logoEl.alt = business.name + ' Logo';
    
    // Set rating
    const ratingEl = document.getElementById('businessRating');
    ratingEl.innerHTML = generateStarRating(business.rating || 4.5) + ` <span class="ms-2">(${business.rating || 4.5})</span>`;
    
    // Update page title
    document.title = `${business.name} - KNUST Student Enterprise Hub`;

    // Availability badge based on simple hours (8:00-18:00 default)
    try {
        const now = new Date();
        const hour = now.getHours();
        const isOpen = hour >= 8 && hour < 18;
        const badge = document.getElementById('availabilityBadge');
        if (badge) {
            badge.textContent = isOpen ? 'Open now' : 'Closed';
            badge.style.background = isOpen ? '#e6f7ed' : '#ffeaea';
            badge.style.color = isOpen ? '#198754' : '#b42318';
            badge.style.border = isOpen ? '1px solid #bfe8d2' : '1px solid #ffd0d0';
        }
    } catch (_) {}

    // Build photo carousel slides
    try {
        const carouselInner = document.getElementById('businessCarouselInner');
        if (carouselInner) {
            const images = [
                business.logo,
                business.logo_url,
                business.banner_url,
                'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&h=400&fit=crop'
            ].filter(Boolean);
            if (images.length > 0) {
                carouselInner.innerHTML = images.map((src, idx) => `
                    <div class="carousel-item ${idx===0?'active':''}">
                        <img src="${src}" class="d-block w-100" style="height:280px;object-fit:cover;border-radius:12px;">
                    </div>
                `).join('');
            } else {
                document.getElementById('photoGallery').style.display = 'none';
            }
        }
    } catch (_) {}

    // Initialize favorite button state
    try {
        const btn = document.getElementById('favoriteBtn');
        if (btn) {
            const key = 'favorite_businesses';
            const favs = JSON.parse(localStorage.getItem(key) || '[]');
            const isFav = favs.includes(String(business.id));
            updateFavoriteUI(isFav);
        }
    } catch (_) {}

    // Inject report business button if container exists
    try {
        const actionsRow = document.querySelector('.d-flex.gap-2.mt-3');
        if (actionsRow && !document.getElementById('reportBusinessBtn')) {
            const btn = document.createElement('button');
            btn.id = 'reportBusinessBtn';
            btn.className = 'btn btn-outline-danger flex-fill';
            btn.innerHTML = '<i class="fas fa-flag me-2"></i>Report Business';
            btn.onclick = () => reportBusiness(business.id);
            actionsRow.appendChild(btn);
        }
    } catch (_) {}
}

// Load business products and services
function loadBusinessProducts(business) {
    let products = [];
    
    // Try to get real products from mock data service first
    if (window.mockDataService) {
        const allProducts = window.mockDataService.getAllProducts();
        products = allProducts.filter(p => p.business_id === business.id);
        console.log(`✅ Found ${products.length} real products for business ${business.id}`);
    }
    
    // If no real products found, generate sample products
    if (products.length === 0) {
        products = generateBusinessProducts(business);
        console.log(`⚠️ Generated ${products.length} sample products for business ${business.id}`);
    }
    
    currentBusinessProducts = products;
    
    // Update stats
    document.getElementById('totalProducts').textContent = products.length;
    
    renderProducts(products);
    // Show separate listings for products vs services
    splitProductsAndServices(products);

    // Related businesses by category
    try {
        const section = document.getElementById('relatedBusinessesSection');
        const grid = document.getElementById('relatedBusinessesGrid');
        if (section && grid && window.mockDataService) {
            const sameCat = window.mockDataService.getAllBusinesses()
                .filter(b => b.category === business.category && b.id !== business.id)
                .slice(0, 4);
            if (sameCat.length > 0) {
                section.style.display = '';
                grid.innerHTML = sameCat.map(b => `
                    <div class="col-md-3 mb-3">
                        <div class="card h-100">
                            <img src="${b.logo_url}" class="card-img-top" style="height:140px;object-fit:cover;" alt="${b.name}">
                            <div class="card-body">
                                <h6 class="card-title mb-1">${b.name}</h6>
                                <small class="text-muted"><i class="fas fa-map-marker-alt"></i> ${b.location}</small>
                            </div>
                            <div class="card-footer bg-white border-0">
                                <a href="business.html?id=${b.id}" class="btn btn-sm btn-outline-success w-100">View</a>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        }
    } catch (_) {}
}

// Generate business products based on category
function generateBusinessProducts(business) {
    const products = [];
    const categories = {
        'Food & Beverage': [
            { name: 'Jollof Rice with Chicken', price: 15, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300' },
            { name: 'Fried Rice Special', price: 18, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300' },
            { name: 'Banku with Tilapia', price: 20, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300' },
            { name: 'Waakye Combo', price: 12, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=300' },
            { name: 'Event Catering Service', price: 500, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=300' },
            { name: 'Food Delivery Service', price: 5, type: 'service', canAddToCart: true, image: 'https://images.unsplash.com/photo-1526367790999-0150786686a2?w=300' }
        ],
        'Fashion & Clothing': [
            { name: 'KNUST Branded T-Shirt', price: 35, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300' },
            { name: 'African Print Dress', price: 80, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300' },
            { name: 'Custom Sneakers', price: 120, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300' },
            { name: 'Tailoring Service', price: 50, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300' },
            { name: 'Fashion Design Consultation', price: 100, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300' }
        ],
        'Technology': [
            { name: 'Phone Screen Repair', price: 80, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1621768216002-5ac171876625?w=300' },
            { name: 'Laptop Maintenance', price: 150, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300' },
            { name: 'Custom PC Build', price: 2000, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=300' },
            { name: 'Phone Accessories', price: 25, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=300' },
            { name: 'Bluetooth Speakers', price: 120, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300' }
        ],
        'Education & Tutoring': [
            { name: 'Mathematics Tutoring', price: 30, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=300' },
            { name: 'Engineering Notes Package', price: 50, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300' },
            { name: 'Essay Writing Service', price: 40, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=300' },
            { name: 'Study Group Sessions', price: 20, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=300' },
            { name: 'Past Questions Collection', price: 25, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300' }
        ],
        'Health & Beauty': [
            { name: 'Hair Braiding Service', price: 40, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=300' },
            { name: 'Manicure & Pedicure', price: 35, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=300' },
            { name: 'Natural Skincare Products', price: 45, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=300' },
            { name: 'Makeup Service', price: 60, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1487412912498-0447578fcca8?w=300' },
            { name: 'Hair Care Products', price: 30, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=300' }
        ],
        'Sports & Recreation': [
            { name: 'Personal Training Session', price: 50, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300' },
            { name: 'Sports Equipment Rental', price: 15, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=300' },
            { name: 'Custom Sports Jersey', price: 70, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300' },
            { name: 'Fitness Coaching', price: 80, type: 'service', canAddToCart: false, image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=300' },
            { name: 'Sports Accessories', price: 25, type: 'product', canAddToCart: true, image: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=300' }
        ]
    };
    
    // Map business.category values used across the site to local keys
    const categoryKeyMap = {
        'Food & Drinks': 'Food & Beverage',
        'Electronics': 'Technology',
        'Fashion': 'Fashion & Clothing',
        'Services': 'Education & Tutoring',
        'Books & Stationery': 'Education & Tutoring',
        'Health & Wellness': 'Sports & Recreation'
    };
    const mappedKey = categoryKeyMap[business.category] || business.category;
    const categoryProducts = categories[mappedKey] || categories['Food & Beverage'];
    
    return categoryProducts.map((product, index) => ({
        id: `${business.id}_${index}`,
        businessId: business.id,
        businessName: business.name,
        ...product,
        description: `High quality ${product.name.toLowerCase()} from ${business.name}`,
        availability: Math.random() > 0.2 ? 'available' : 'out_of_stock'
    }));
}

// Render products
function renderProducts(products) {
    const grid = document.getElementById('productsGrid');
    
    if (products.length === 0) {
        grid.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-shopping-bag fa-3x text-muted mb-3"></i>
                <h5>No products or services available</h5>
                <p class="text-muted">This business hasn't added any products or services yet.</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = products.map(product => {
        // Handle both real products and generated products
        const productType = product.type || 'product';
        const isAvailable = product.is_available !== false && product.availability !== 'out_of_stock';
        const stockQuantity = product.stock_quantity || 0;
        const imageUrl = product.image_url || product.image || 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(product.name);
        
        const isService = (productType === 'service') || product.category === 'Services';
        return `
            <div class="col-md-4 col-lg-3 mb-4 product-item" data-type="${productType}" data-availability="${isAvailable ? 'available' : 'out_of_stock'}">
                <div class="card product-card h-100">
                    <img src="${imageUrl}" class="card-img-top" alt="${product.name}" style="height: 200px; object-fit: cover;">
                    <div class="card-body d-flex flex-column">
                        <h6 class="card-title">${product.name}</h6>
                        <p class="card-text text-muted small flex-grow-1">${product.description}</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="h6 text-success mb-0">GH₵${product.price}</span>
                            <span class="badge ${isService ? 'bg-info' : 'bg-primary'}">${isService ? 'service' : 'product'}</span>
                        </div>
                        ${stockQuantity > 0 ? `<small class="text-muted">Stock: ${stockQuantity}</small>` : ''}
                        <div class="mt-2">
                            ${isService
                                ? `<a class="btn btn-outline-success btn-sm w-100" href="https://wa.me/233501234567" target="_blank">
                                       <i class="fab fa-whatsapp me-1"></i>Contact to Book
                                   </a>`
                                : (isAvailable 
                                    ? `<button class="btn btn-success btn-sm w-100" onclick="addToCart('${product.id}')">
                                         <i class="fas fa-cart-plus me-1"></i>Add to Cart
                                       </button>`
                                    : `<button class="btn btn-secondary btn-sm w-100" disabled>
                                         <i class="fas fa-times me-1"></i>Out of Stock
                                       </button>`)
                           }
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Split products vs services into separate sections if containers exist
function splitProductsAndServices(products) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    // Render single unified list; filter buttons already toggle with data-type
    grid.innerHTML = products.map(p => {
        const imageUrl = p.image_url || p.image || 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(p.name);
        const type = ((p.type||'product').toLowerCase() === 'service' || p.category === 'Services') ? 'service' : 'product';
        const isAvailable = p.is_available !== false && p.availability !== 'out_of_stock';
        return `
            <div class="col-md-4 col-lg-3 mb-4 product-item" data-type="${type}" data-availability="${isAvailable ? 'available' : 'out_of_stock'}">
                <div class="card h-100">
                    <img src="${imageUrl}" class="card-img-top" alt="${p.name}" style="height: 200px; object-fit: cover;">
                    <div class="card-body d-flex flex-column">
                        <h6 class="card-title">${p.name}</h6>
                        <p class="card-text text-muted small flex-grow-1">${p.description || ''}</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="h6 text-success mb-0">GH₵${p.price}</span>
                            <span class="badge ${type === 'service' ? 'bg-info' : 'bg-primary'}">${type}</span>
                        </div>
                        <div class="mt-2">
                            ${type === 'service'
                                ? `<a class="btn btn-outline-success btn-sm w-100" href="https://wa.me/233501234567" target="_blank">
                                       <i class="fab fa-whatsapp me-1"></i>Contact to Book
                                   </a>`
                                : (isAvailable 
                                    ? `<button class="btn btn-success btn-sm w-100" onclick="addToCart('${p.id}')">
                                         <i class="fas fa-cart-plus me-1"></i>Add to Cart
                                       </button>`
                                    : `<button class="btn btn-secondary btn-sm w-100" disabled>
                                         <i class="fas fa-times me-1"></i>Out of Stock
                                       </button>`)
                           }
                        </div>
                    </div>
                </div>
            </div>`;
    }).join('');
}

// Filter products
function filterProducts(filter, btn) {
    // Update active button
    document.querySelectorAll('.btn-outline-success').forEach(b => b.classList.remove('active'));
    if (btn) { btn.classList.add('active'); }
    
    const products = document.querySelectorAll('.product-item');
    
    products.forEach(product => {
        const type = product.dataset.type;
        const availability = product.dataset.availability;
        
        let show = false;
        
        switch(filter) {
            case 'all':
                show = true;
                break;
            case 'products':
                show = type === 'product';
                break;
            case 'services':
                show = type === 'service';
                break;
            case 'available':
                show = availability === 'available';
                break;
        }
        
        product.style.display = show ? '' : 'none';
    });
}

// Handle product search
function handleProductSearch(event) {
    const query = event.target.value.toLowerCase();
    const products = document.querySelectorAll('.product-item');
    
    products.forEach(product => {
        const title = product.querySelector('.card-title').textContent.toLowerCase();
        const description = product.querySelector('.card-text').textContent.toLowerCase();
        
        if (title.includes(query) || description.includes(query)) {
            product.style.display = 'block';
        } else {
            product.style.display = 'none';
        }
    });
}

// Add to cart (use shared cart manager)
function addToCart(productId) {
    const product = currentBusinessProducts.find(p => String(p.id) === String(productId));
    if (!product) {
        console.error('Product not found:', productId);
        return;
    }
    
    // Format product for cart manager
    // Prompt quantity
    let quantity = 1;
    try {
        const q = prompt('Quantity', '1');
        const n = parseInt(q, 10);
        if (!isNaN(n) && n > 0) quantity = n;
    } catch (_) {}

    const cartProduct = {
        id: product.id,
        name: product.name,
        price: product.price,
        businessName: currentBusiness?.name || product.businessName,
        businessId: currentBusiness?.id || product.business_id || product.businessId,
        image: product.image_url || product.image,
        description: product.description,
        quantity
    };
    
    // Use the shared cart manager
    if (window.cartManager && typeof window.cartManager.addToCart === 'function') {
        window.cartManager.addToCart(cartProduct);
        
        // Show success feedback
        const button = event?.target;
        if (button) {
            const originalText = button.innerHTML;
            button.innerHTML = '<i class="fas fa-check me-1"></i>Added!';
            button.classList.remove('btn-success');
            button.classList.add('btn-success');
            
            setTimeout(() => {
                button.innerHTML = originalText;
            }, 1000);
        }
    } else {
        console.error('Cart manager not available');
        alert('Cart functionality not available');
    }
}

// Contact for service
function contactForService(productId) {
    const product = currentBusinessProducts.find(p => p.id === productId);
    if (!product) return;
    
    const message = `Hi! I'm interested in your ${product.name} service. Could you please provide more details?`;
    const whatsappUrl = `https://wa.me/233${currentBusiness.phone || '501234567'}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
}

// Contact business
function contactBusiness() {
    if (!currentBusiness) return;
    
    const message = `Hi! I found your business "${currentBusiness.name}" on KNUST Enterprise Hub. I'd like to know more about your products and services.`;
    const whatsappUrl = `https://wa.me/233${currentBusiness.phone || '501234567'}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank');
}

// Booking modal helpers
function openBookingModal() {
    const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
    modal.show();
}

function confirmBooking() {
    if (!currentBusiness) return;
    const date = (document.getElementById('bookingDate')?.value) || '';
    const time = (document.getElementById('bookingTime')?.value) || '';
    const notes = (document.getElementById('bookingNotes')?.value || '').trim();
    const msg = `Hi ${currentBusiness.name}! I'd like to book a service${date?` on ${date}`:''}${time?` at ${time}`:''}.${notes?`\nDetails: ${notes}`:''}`;
    const url = `https://wa.me/233${currentBusiness.phone || '501234567'}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
    const modalEl = document.getElementById('bookingModal');
    if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
}

// Share
function shareBusiness() {
    if (!currentBusiness) return;
    const shareData = {
        title: currentBusiness.name,
        text: `Check out ${currentBusiness.name} on KNUST Enterprise Hub`,
        url: window.location.href
    };
    if (navigator.share) {
        navigator.share(shareData).catch(()=>{});
    } else {
        navigator.clipboard.writeText(shareData.url).then(()=>alert('Link copied'));
    }
}

// Load business reviews
function loadBusinessReviews(business) {
    // Load persisted reviews first
    let reviews = [];
    try {
        const key = `biz_reviews_${business.id}`;
        reviews = JSON.parse(localStorage.getItem(key) || '[]');
    } catch (_) { reviews = []; }
    if (reviews.length === 0) {
        reviews = generateBusinessReviews(business);
    }
    currentBusinessReviews = reviews;
    
    // Update stats
    document.getElementById('totalReviews').textContent = reviews.length;
    
    renderReviews(reviews);
    renderRatingSummary(reviews);
}

// Generate business reviews
function generateBusinessReviews(business) {
    const sampleReviews = [
        {
            id: 1,
            userName: 'Kwame A.',
            rating: 5,
            comment: 'Excellent service! Very professional and delivered on time. Highly recommended for fellow KNUST students.',
            date: '2024-01-15',
            verified: true
        },
        {
            id: 2,
            userName: 'Ama B.',
            rating: 4,
            comment: 'Good quality products and reasonable prices. The owner is very friendly and accommodating.',
            date: '2024-01-10',
            verified: true
        },
        {
            id: 3,
            userName: 'Kofi M.',
            rating: 5,
            comment: 'Outstanding! This is exactly what KNUST campus needed. Keep up the good work!',
            date: '2024-01-08',
            verified: false
        },
        {
            id: 4,
            userName: 'Sarah T.',
            rating: 4,
            comment: 'Great experience overall. Fast delivery and good customer service. Will definitely order again.',
            date: '2024-01-05',
            verified: true
        }
    ];
    
    return sampleReviews.map(review => ({
        ...review,
        businessId: business.id
    }));
}

// Render reviews
function renderReviews(reviews) {
    const reviewsList = document.getElementById('reviewsList');
    
    if (reviews.length === 0) {
        reviewsList.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-star fa-3x text-muted mb-3"></i>
                <h5>No reviews yet</h5>
                <p class="text-muted">Be the first to review this business!</p>
            </div>
        `;
        return;
    }
    
    reviewsList.innerHTML = reviews.map(review => `
        <div class="review-card p-3 mb-3">
            <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                    <h6 class="mb-1">
                        ${review.userName}
                        <button class="btn btn-sm btn-link text-danger ms-2" onclick="reportReviewFromBusiness('${review.id}')" title="Report"><i class="fas fa-flag"></i></button>
                        ${review.verified ? '<i class="fas fa-check-circle text-success ms-1" title="Verified Purchase"></i>' : ''}
                    </h6>
                    <div class="mb-1">${generateStarRating(review.rating)}</div>
                    <small class="text-muted">${formatDate(review.date)}</small>
                </div>
            </div>
            <p class="mb-2">${review.comment}</p>
            ${review.image ? `<img src="${review.image}" alt="review image" style="max-width:220px;border-radius:8px;object-fit:cover;">` : ''}
        </div>
    `).join('');
}

// Render rating summary
function renderRatingSummary(reviews) {
    if (reviews.length === 0) {
        document.getElementById('averageRating').textContent = '0.0';
        document.getElementById('averageRatingStars').innerHTML = generateStarRating(0);
        document.getElementById('reviewCount').textContent = '0';
        return;
    }
    
    const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    
    document.getElementById('averageRating').textContent = averageRating.toFixed(1);
    document.getElementById('averageRatingStars').innerHTML = generateStarRating(averageRating);
    document.getElementById('reviewCount').textContent = reviews.length;
    
    // Render rating breakdown
    const ratingCounts = [5, 4, 3, 2, 1].map(rating => ({
        rating,
        count: reviews.filter(r => Math.round(r.rating) === rating).length,
        percentage: (reviews.filter(r => Math.round(r.rating) === rating).length / reviews.length) * 100
    }));
    
    const breakdownHTML = ratingCounts.map(item => `
        <div class="d-flex align-items-center mb-2">
            <span class="me-2">${item.rating}</span>
            <i class="fas fa-star text-warning me-2"></i>
            <div class="progress flex-grow-1 me-2" style="height: 8px;">
                <div class="progress-bar bg-warning" style="width: ${item.percentage}%"></div>
            </div>
            <small class="text-muted">${item.count}</small>
        </div>
    `).join('');
    
    document.getElementById('ratingBreakdown').innerHTML = breakdownHTML;
}

// Load business about info
function loadBusinessAbout(business) {
    // Business description
    document.getElementById('businessDescription').innerHTML = `
        <p>${business.description || 'A trusted KNUST student business providing quality products and services to the campus community.'}</p>
        <div class="row mt-4">
            <div class="col-md-6">
                <h6><i class="fas fa-calendar text-success me-2"></i>Established</h6>
                <p>January 2024</p>
            </div>
            <div class="col-md-6">
                <h6><i class="fas fa-users text-success me-2"></i>Students Served</h6>
                <p>500+ satisfied customers</p>
            </div>
        </div>
    `;
    
    // Business hours
    document.getElementById('businessHours').innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <p><strong>Monday - Friday:</strong> 8:00 AM - 6:00 PM</p>
                <p><strong>Saturday:</strong> 9:00 AM - 4:00 PM</p>
                <p><strong>Sunday:</strong> Closed</p>
            </div>
            <div class="col-md-6">
                <div class="alert alert-info">
                    <i class="fas fa-clock me-2"></i>
                    <strong>Campus Hours:</strong> Available during class hours for quick deliveries
                </div>
            </div>
        </div>
    `;
    
    // Contact info
    document.getElementById('contactInfo').innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <p><i class="fas fa-phone text-success me-2"></i>+233 ${business.phone || '50 123 4567'}</p>
                <p><i class="fas fa-envelope text-success me-2"></i>${business.email || 'contact@business.com'}</p>
            </div>
            <div class="col-md-6">
                <p><i class="fas fa-map-marker-alt text-success me-2"></i>${business.location}</p>
                <p><i class="fas fa-graduation-cap text-success me-2"></i>KNUST Campus</p>
            </div>
        </div>
        <div class="mt-3">
            <button class="btn btn-success me-2" onclick="contactBusiness()">
                <i class="fab fa-whatsapp me-2"></i>WhatsApp
            </button>
            <button class="btn btn-outline-success" onclick="window.open('tel:+233${business.phone || '501234567'}')">
                <i class="fas fa-phone me-2"></i>Call Now
            </button>
        </div>
    `;
    
    // Business stats
    document.getElementById('businessStats').innerHTML = `
        <div class="mb-3">
            <div class="d-flex justify-content-between">
                <span>Response Time:</span>
                <strong class="text-success">< 1 hour</strong>
            </div>
        </div>
        <div class="mb-3">
            <div class="d-flex justify-content-between">
                <span>Delivery:</span>
                <strong class="text-success">Same Day</strong>
            </div>
        </div>
        <div class="mb-3">
            <div class="d-flex justify-content-between">
                <span>Student Verified:</span>
                <strong class="text-success"><i class="fas fa-check-circle"></i> Yes</strong>
            </div>
        </div>
        <div class="mb-3">
            <div class="d-flex justify-content-between">
                <span>Member Since:</span>
                <strong>Jan 2024</strong>
            </div>
        </div>
    `;
}

// Handle rating click
function handleRatingClick(event) {
    selectedRating = parseInt(event.target.dataset.rating);
    updateRatingDisplay();
}

// Handle rating hover
function handleRatingHover(event) {
    const rating = parseInt(event.target.dataset.rating);
    const stars = document.querySelectorAll('.rating-star');
    
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

// Update rating display
function updateRatingDisplay() {
    const stars = document.querySelectorAll('.rating-star');
    stars.forEach((star, index) => {
        if (index < selectedRating) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
}

// Handle review submit
function handleReviewSubmit(event) {
    event.preventDefault();
    
    // Check if user is logged in
    if (!window.authManager || !window.authManager.currentUser) {
        showAlert('Please log in to submit a review', 'warning');
        return;
    }
    
    if (selectedRating === 0) {
        showAlert('Please select a rating', 'warning');
        return;
    }
    
    const reviewText = document.getElementById('reviewText').value.trim();
    if (!reviewText) {
        showAlert('Please write a review', 'warning');
        return;
    }
    
    // Create and persist review (with optional image)
    const displayName = (window.authManager?.currentUser?.first_name && window.authManager?.currentUser?.last_name)
        ? `${window.authManager.currentUser.first_name} ${window.authManager.currentUser.last_name}`
        : (window.authManager?.currentUser?.username || window.authManager?.currentUser?.name || 'Anonymous');

    const baseReview = {
        id: Date.now(),
        userName: displayName,
        rating: selectedRating,
        comment: reviewText,
        date: new Date().toISOString().split('T')[0],
        verified: true,
        businessId: currentBusiness.id,
        image: ''
    };

    const file = document.getElementById('reviewImage')?.files?.[0];
    const persistAndRender = (review) => {
        currentBusinessReviews.unshift(review);
        try {
            const key = `biz_reviews_${currentBusiness.id}`;
            const existing = JSON.parse(localStorage.getItem(key) || '[]');
            existing.unshift(review);
            localStorage.setItem(key, JSON.stringify(existing));
        } catch (_) {}

        // Also save for buyer dashboard "My Reviews"
        try {
            const myKey = 'user_reviews';
            const my = JSON.parse(localStorage.getItem(myKey) || '[]');
            my.unshift({ ...review, businessName: currentBusiness.name, businessCategory: currentBusiness.category });
            localStorage.setItem(myKey, JSON.stringify(my));
        } catch (_) {}

        renderReviews(currentBusinessReviews);
        renderRatingSummary(currentBusinessReviews);
        document.getElementById('reviewForm').reset();
        selectedRating = 0;
        updateRatingDisplay();
        const prev = document.getElementById('reviewImagePreview');
        if (prev) prev.style.display = 'none';
        showAlert('Review submitted successfully!', 'success');
    };

    if (file) {
        // Compress to reduce localStorage footprint
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const img = new Image();
                img.onload = () => {
                    const maxW = 1024, maxH = 1024;
                    let { width, height } = img;
                    const ratio = Math.min(maxW / width, maxH / height, 1);
                    const w = Math.round(width * ratio);
                    const h = Math.round(height * ratio);
                    const canvas = document.createElement('canvas');
                    canvas.width = w; canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, w, h);
                    let dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                    // If still large (>500KB), lower quality
                    if ((dataUrl.length * 3) / 4 > 500 * 1024) {
                        dataUrl = canvas.toDataURL('image/jpeg', 0.5);
                    }
                    persistAndRender({ ...baseReview, image: dataUrl || '' });
                };
                img.onerror = () => persistAndRender(baseReview);
                img.src = reader.result;
            } catch (_) {
                persistAndRender(baseReview);
            }
        };
        reader.onerror = () => persistAndRender(baseReview);
        reader.readAsDataURL(file);
    } else {
        persistAndRender(baseReview);
    }
}

// Show cart (use shared cart manager)
function showCart(event) {
    if (window.cartManager) {
        window.cartManager.showCart(event);
    } else {
        console.error('Cart manager not available');
    }
}

// Cart functions are now handled by the shared cart manager
// These functions are available globally through cart-manager.js

// Proceed to checkout (use shared cart manager)
function proceedToCheckout() {
    if (window.cartManager) {
        window.cartManager.proceedToCheckout();
    } else {
        console.error('Cart manager not available');
    }
}

// Show MoMo payment modal: use centralized implementation only
function showMoMoPaymentModal(cart) {
    if (typeof window.showMoMoPaymentModal === 'function') {
        window.showMoMoPaymentModal(cart);
    }
}

// Process MoMo payment
// Process MoMo payment and success modal are centralized in js/payment.js

// Utility functions
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let html = '';
    
    for (let i = 0; i < fullStars; i++) {
        html += '<i class="fas fa-star text-warning"></i>';
    }
    
    if (hasHalfStar) {
        html += '<i class="fas fa-star-half-alt text-warning"></i>';
    }
    
    for (let i = 0; i < emptyStars; i++) {
        html += '<i class="far fa-star text-warning"></i>';
    }
    
    return html;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function showAlert(message, type) {
    // Simple alert implementation
    alert(message);
}

// Favorite handling
function updateFavoriteUI(isFav) {
    const btn = document.getElementById('favoriteBtn');
    if (!btn) return;
    const icon = btn.querySelector('i');
    if (isFav) {
        btn.classList.remove('btn-outline-danger');
        btn.classList.add('btn-danger');
        if (icon) { icon.classList.remove('far'); icon.classList.add('fas'); }
        btn.innerHTML = '<i class="fas fa-heart me-1"></i> Favorited';
    } else {
        btn.classList.add('btn-outline-danger');
        btn.classList.remove('btn-danger');
        if (icon) { icon.classList.remove('fas'); icon.classList.add('far'); }
        btn.innerHTML = '<i class="far fa-heart me-1"></i> Favorite';
    }
}

function toggleFavoriteBusiness() {
    if (!currentBusiness) return;
    const key = 'favorite_businesses';
    const id = String(currentBusiness.id);
    let favs = [];
    try { favs = JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) { favs = []; }
    const idx = favs.indexOf(id);
    let isFav = false;
    if (idx >= 0) { favs.splice(idx, 1); isFav = false; }
    else { favs.push(id); isFav = true; }
    try { localStorage.setItem(key, JSON.stringify(favs)); } catch (_) {}
    updateFavoriteUI(isFav);
}

// Report business (stores locally)
function reportBusiness(refId) {
    if (!currentBusiness) return;
    const reason = prompt('Report reason:');
    if (!reason) return;
    try {
        // Attempt to send to disputes API as a business-level dispute without order
        const token = localStorage.getItem('token');
        if (token) {
            // Fallback: store locally in admin disputes bucket if API not available
            fetch('/api/crm/disputes', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    orderId: 0,
                    title: `Business Report: ${currentBusiness.name}`,
                    description: reason,
                    disputeType: 'other',
                    priority: 'medium'
                })
            }).then(res => {
                if (!res.ok) throw new Error('fail');
                alert('Report submitted. Thank you.');
            }).catch(() => {
                const bucket = 'local_admin_disputes_reviews';
                const list = JSON.parse(localStorage.getItem(bucket) || '[]');
                list.unshift({
                    id: Date.now(),
                    type: 'business_report',
                    priority: 'medium',
                    status: 'open',
                    title: `Business Report: ${currentBusiness.name}`,
                    description: reason,
                    buyer: { name: window.authManager?.currentUser?.name || 'User', email: window.authManager?.currentUser?.email || '' },
                    seller: { name: currentBusiness?.name || 'Business', email: '' },
                    business: { name: currentBusiness?.name || 'Business' },
                    order: { id: '-', amount: 0 },
                    createdAt: new Date().toISOString()
                });
                localStorage.setItem(bucket, JSON.stringify(list));
                alert('Report submitted. Thank you.');
            });
        } else {
            const bucket = 'local_admin_disputes_reviews';
            const list = JSON.parse(localStorage.getItem(bucket) || '[]');
            list.unshift({
                id: Date.now(),
                type: 'business_report',
                priority: 'medium',
                status: 'open',
                title: `Business Report: ${currentBusiness.name}`,
                description: reason,
                buyer: { name: window.authManager?.currentUser?.name || 'User', email: window.authManager?.currentUser?.email || '' },
                seller: { name: currentBusiness?.name || 'Business', email: '' },
                business: { name: currentBusiness?.name || 'Business' },
                order: { id: '-', amount: 0 },
                createdAt: new Date().toISOString()
            });
            localStorage.setItem(bucket, JSON.stringify(list));
            alert('Report submitted. Thank you.');
        }
    } catch (_) {}
}

// Report a review to admin disputes bucket
function reportReviewFromBusiness(reviewId) {
    const reason = prompt('Why are you reporting this review?');
    if (!reason) return;
    try {
        const bucket = 'local_admin_disputes_reviews';
        const list = JSON.parse(localStorage.getItem(bucket) || '[]');
        list.unshift({
            id: Date.now(),
            type: 'review_report',
            priority: 'medium',
            status: 'open',
            title: 'Reported Review',
            description: reason,
            buyer: { name: window.authManager?.currentUser?.name || 'Buyer', email: window.authManager?.currentUser?.email || '' },
            seller: { name: currentBusiness?.name || 'Business', email: '' },
            business: { name: currentBusiness?.name || 'Business' },
            order: { id: '-', amount: 0 },
            createdAt: new Date().toISOString()
        });
        localStorage.setItem(bucket, JSON.stringify(list));
        alert('Thanks. The review has been reported to admin.');
    } catch (_) {}
}
