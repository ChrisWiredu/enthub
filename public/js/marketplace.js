// Buyer Marketplace Management for KNUST Enterprise Hub

class BuyerMarketplace {
    constructor() {
        this.products = [];
        this.filteredProducts = [];
        this.categories = [];
        this.currentPage = 1;
        this.itemsPerPage = 12;
        this.currentFilters = {};
        this.currentSort = 'newest';
        
        this.initializeMarketplace();
    }
    
    async initializeMarketplace() {
        try {
            await this.loadCategories();
            await this.loadProducts();
            this.setupEventListeners();
            this.renderCategoryFilters();
            this.renderProducts();
        } catch (error) {
            console.error('Failed to initialize marketplace:', error);
            this.showError('Failed to load marketplace. Please refresh the page.');
        }
    }
    
    async loadCategories() {
        // For now, use predefined categories - can be loaded from backend later
        this.categories = [
            { name: 'Food & Drinks', icon: 'fas fa-utensils' },
            { name: 'Fashion', icon: 'fas fa-tshirt' },
            { name: 'Electronics', icon: 'fas fa-laptop' },
            { name: 'Services', icon: 'fas fa-tools' },
            { name: 'Books & Stationery', icon: 'fas fa-book' },
            { name: 'Health & Wellness', icon: 'fas fa-heartbeat' },
            { name: 'Other', icon: 'fas fa-ellipsis-h' }
        ];
    }
    
    async loadProducts() {
        try {
            // First try to load from API
            const response = await fetch('/api/products');
            if (response.ok) {
                const apiProducts = await response.json();
                this.products = Array.isArray(apiProducts) ? apiProducts.filter(p => p && p.is_available !== false) : [];
                console.log('✅ Loaded products from database:', this.products.length);
            }
        } catch (error) {
            console.log('⚠️ DB fetch error:', error?.message || error);
        } finally {
            // If none from API, fallback to comprehensive mock data
            if ((!this.products || this.products.length === 0) && window.mockDataService) {
                this.products = window.mockDataService.getAllProducts();
                console.log('✅ Loaded products from mock service:', this.products.length);
            }
            // Ensure all key categories have enough items and enrich with business info
            this.ensureCategoryCoverage(5);
            // Ensure we have products data
            if (this.products.length === 0) {
                this.loadSampleProducts();
            }
            
            this.filteredProducts = [...this.products];
            this.applyCurrentSort();
        }
    }
    
    loadSampleProducts() {
        // Richer sample data for demonstration (≥5 per category)
        const now = new Date().toISOString();
        this.products = [
            // Food & Drinks (5)
            { id: 'fd_1', name: 'Jollof Rice & Chicken', description: 'Delicious Ghanaian jollof with chicken', price: 25, category: 'Food & Drinks', business_name: 'Los Barbados', business_location: 'Unity Hall', is_available: true, stock_quantity: 50, created_at: now },
            { id: 'fd_2', name: 'Banku with Tilapia', description: 'Grilled tilapia with banku and pepper', price: 30, category: 'Food & Drinks', business_name: 'Los Barbados', business_location: 'Unity Hall', is_available: true, stock_quantity: 30, created_at: now },
            { id: 'fd_3', name: 'Fried Rice Special', description: 'Fried rice with veggies and chicken', price: 22, category: 'Food & Drinks', business_name: 'Mama Efya\'s Kitchen', business_location: 'Queen\'s Hall', is_available: true, stock_quantity: 40, created_at: now },
            { id: 'fd_4', name: 'Kelewele & Groundnuts', description: 'Spicy fried plantain with groundnuts', price: 8, category: 'Food & Drinks', business_name: 'Bro Yaw\'s Joint', business_location: 'Katanga Hall', is_available: true, stock_quantity: 60, created_at: now },
            { id: 'fd_5', name: 'Tropical Smoothie', description: 'Mango, pineapple and banana smoothie', price: 12, category: 'Food & Drinks', business_name: 'Campus Smoothie Bar', business_location: 'Republic Hall', is_available: true, stock_quantity: 35, created_at: now },

            // Electronics (5)
            { id: 'el_1', name: 'Laptop Screen Replacement', description: 'Screen replacement with warranty', price: 180, category: 'Electronics', business_name: 'Ayeduase Tech Solutions', business_location: 'CCB', is_available: true, stock_quantity: 10, created_at: now },
            { id: 'el_2', name: 'Phone Screen Repair', description: 'Quick screen repair for major brands', price: 80, category: 'Electronics', business_name: 'Ayeduase Tech Solutions', business_location: 'CCB', is_available: true, stock_quantity: 25, created_at: now },
            { id: 'el_3', name: 'USB-C Fast Charger', description: '25W fast charger', price: 35, category: 'Electronics', business_name: 'Campus Gadget Hub', business_location: 'Independence Hall', is_available: true, stock_quantity: 45, created_at: now },
            { id: 'el_4', name: 'Wireless Headphones', description: 'Noise-cancelling wireless headphones', price: 85, category: 'Electronics', business_name: 'Campus Gadget Hub', business_location: 'Independence Hall', is_available: true, stock_quantity: 20, created_at: now },
            { id: 'el_5', name: 'Software Installation', description: 'Windows, Office and antivirus setup', price: 25, category: 'Electronics', business_name: 'Ayeduase Tech Solutions', business_location: 'CCB', is_available: true, stock_quantity: 50, created_at: now },

            // Fashion (5)
            { id: 'fa_1', name: 'Vintage Denim Jacket', description: 'Classic denim jacket', price: 45, category: 'Fashion', business_name: "Kwaku's Thrift Collections", business_location: 'Africa Hall', is_available: true, stock_quantity: 8, created_at: now },
            { id: 'fa_2', name: 'Designer Sneakers', description: 'Pre-owned designer sneakers', price: 120, category: 'Fashion', business_name: "Kwaku's Thrift Collections", business_location: 'Africa Hall', is_available: true, stock_quantity: 12, created_at: now },
            { id: 'fa_3', name: 'Casual T-Shirts Pack', description: 'Pack of 3 quality t-shirts', price: 30, category: 'Fashion', business_name: "Kwaku's Thrift Collections", business_location: 'Africa Hall', is_available: true, stock_quantity: 25, created_at: now },
            { id: 'fa_4', name: 'African Print Dress', description: 'Elegant African print dress', price: 95, category: 'Fashion', business_name: 'Efua\'s Fashion House', business_location: 'Queen\'s Hall', is_available: true, stock_quantity: 10, created_at: now },
            { id: 'fa_5', name: 'Custom Kente Stole', description: 'Handwoven kente stole', price: 75, category: 'Fashion', business_name: 'Efua\'s Fashion House', business_location: 'Queen\'s Hall', is_available: true, stock_quantity: 15, created_at: now },

            // Services (5)
            { id: 'se_1', name: 'Mathematics Tutoring', description: 'Calculus and algebra tutoring', price: 30, category: 'Services', business_name: 'Scholar Tutoring', business_location: 'CCB', is_available: true, stock_quantity: 999, created_at: now, type: 'service' },
            { id: 'se_2', name: 'Computer Science Tutoring', description: 'Programming and data structures', price: 35, category: 'Services', business_name: 'Scholar Tutoring', business_location: 'CCB', is_available: true, stock_quantity: 999, created_at: now, type: 'service' },
            { id: 'se_3', name: 'Printing & Binding', description: 'High-quality printing and binding', price: 1, category: 'Services', business_name: 'Type & Print Express', business_location: 'Unity Hall', is_available: true, stock_quantity: 999, created_at: now, type: 'service' },
            { id: 'se_4', name: 'Document Typing', description: 'Fast typing services', price: 2, category: 'Services', business_name: 'Type & Print Express', business_location: 'Unity Hall', is_available: true, stock_quantity: 999, created_at: now, type: 'service' },
            { id: 'se_5', name: 'CV Design & Writing', description: 'Professional CV writing', price: 50, category: 'Services', business_name: 'Type & Print Express', business_location: 'Unity Hall', is_available: true, stock_quantity: 999, created_at: now, type: 'service' },

            // Books & Stationery (5)
            { id: 'bs_1', name: 'Engineering Mathematics', description: 'Core textbook', price: 100, category: 'Books & Stationery', business_name: 'Campus Bookstore', business_location: 'CCB', is_available: true, stock_quantity: 15, created_at: now },
            { id: 'bs_2', name: 'KNUST Notebooks (5)', description: 'A4 notebooks with logo', price: 30, category: 'Books & Stationery', business_name: 'Campus Bookstore', business_location: 'CCB', is_available: true, stock_quantity: 50, created_at: now },
            { id: 'bs_3', name: 'Scientific Calculator', description: 'Casio FX-991EX', price: 75, category: 'Books & Stationery', business_name: 'Campus Bookstore', business_location: 'CCB', is_available: true, stock_quantity: 35, created_at: now },
            { id: 'bs_4', name: 'Graph Paper Pack', description: 'Pack of 50 sheets', price: 10, category: 'Books & Stationery', business_name: 'Study Essentials', business_location: 'Queen\'s Hall', is_available: true, stock_quantity: 60, created_at: now },
            { id: 'bs_5', name: 'Exam Pads (Pack of 10)', description: 'A4 exam pads', price: 18, category: 'Books & Stationery', business_name: 'Study Essentials', business_location: 'Queen\'s Hall', is_available: true, stock_quantity: 45, created_at: now },

            // Health & Wellness (5)
            { id: 'hw_1', name: 'Gym Membership (1 month)', description: 'Access to gym and classes', price: 100, category: 'Health & Wellness', business_name: 'FitLife Gym', business_location: 'Katanga Hall', is_available: true, stock_quantity: 999, created_at: now, type: 'service' },
            { id: 'hw_2', name: 'Personal Training (1h)', description: 'One-on-one session', price: 70, category: 'Health & Wellness', business_name: 'FitLife Gym', business_location: 'Katanga Hall', is_available: true, stock_quantity: 999, created_at: now, type: 'service' },
            { id: 'hw_3', name: 'Protein Shake', description: 'Post-workout shake', price: 25, category: 'Health & Wellness', business_name: 'FitLife Gym', business_location: 'Katanga Hall', is_available: true, stock_quantity: 60, created_at: now },
            { id: 'hw_4', name: 'Yoga Class (group)', description: 'Group yoga session', price: 20, category: 'Health & Wellness', business_name: 'FitLife Gym', business_location: 'Katanga Hall', is_available: true, stock_quantity: 999, created_at: now, type: 'service' },
            { id: 'hw_5', name: 'Vitamin C Supplements', description: '60 tablets', price: 35, category: 'Health & Wellness', business_name: 'Campus Pharmacy', business_location: 'Republic Hall', is_available: true, stock_quantity: 80, created_at: now }
        ];
        this.filteredProducts = [...this.products];
        this.applyCurrentSort();
    }
    
    renderCategoryFilters() {
        const container = document.getElementById('categoryFilters');
        container.innerHTML = this.categories.map(category => `
            <div class="category-item">
                <input type="checkbox" id="cat-${category.name}" 
                       value="${category.name}">
                <label for="cat-${category.name}" class="mb-0">
                    <i class="${category.icon} me-2"></i>${category.name}
                </label>
            </div>
        `).join('');
    }
    
    renderProducts() {
        const container = document.getElementById('productsContainer');
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const pageProducts = this.filteredProducts.slice(startIndex, endIndex);
        
        if (pageProducts.length === 0) {
            container.innerHTML = `
                <div class="no-products">
                    <i class="fas fa-search"></i>
                    <h4>No products found</h4>
                    <p>Try adjusting your search terms or filters</p>
                </div>
            `;
        } else {
            container.innerHTML = `
                <div class="product-grid">
                    ${pageProducts.map(product => this.renderProductCard(product)).join('')}
                </div>
            `;
        }
        
        this.updateResultsCount();
        this.renderPagination();
    }
    
    renderProductCard(product) {
        const price = parseFloat(product.price || 0);
        const businessName = product.business_name || 'Business';
        const businessLocation = product.business_location || 'KNUST';
        const isService = (product.type && String(product.type).toLowerCase() === 'service') ||
                          product.category === 'Services' ||
                          /service/i.test(product.name || '');
        
        return `
            <div class="product-card">
                <div class="product-image">
                    ${product.image_url ? 
                        `<img src="${product.image_url}" alt="${product.name}">` : 
                        `<i class="fas fa-image"></i>`
                    }
                    ${product.is_available ? 
                        '<span class="product-badge">Available</span>' : 
                        '<span class="product-badge bg-secondary">Out of Stock</span>'
                    }
                </div>
                <div class="product-info">
                    <h6 class="product-title">${product.name}</h6>
                    <p class="product-description">${product.description || 'No description available'}</p>
                    <div class="product-business">
                        <i class="fas fa-store"></i>
                        ${businessName} • ${businessLocation}
                    </div>
                    ${isService ? '' : `<div class="product-price">GHS ${price.toFixed(2)}</div>`}
                    <div class="product-actions">
                        ${isService
                            ? `<button class="btn btn-view-details" onclick="marketplace.viewProduct('${String(product.id)}')">
                                   <i class=\"fas fa-eye\"></i>
                               </button>`
                            : `<button class=\"btn btn-add-cart\" onclick=\"marketplace.addToCart('${String(product.id)}')\" ${!product.is_available ? 'disabled' : ''}>
                                   <i class=\"fas fa-shopping-cart me-2\"></i>${product.is_available ? 'Add to Cart' : 'Out of Stock'}
                               </button>
                               <button class=\"btn btn-view-details\" onclick=\"marketplace.viewProduct('${String(product.id)}')\">
                                   <i class=\"fas fa-eye\"></i>
                               </button>`}
                    </div>
                </div>
            </div>
        `;
    }
    
    updateResultsCount() {
        const resultsCount = document.getElementById('resultsCount');
        const total = this.filteredProducts.length;
        const startIndex = (this.currentPage - 1) * this.itemsPerPage + 1;
        const endIndex = Math.min(this.currentPage * this.itemsPerPage, total);
        
        if (total === 0) {
            resultsCount.textContent = 'No products found';
        } else {
            resultsCount.textContent = `Showing ${startIndex}-${endIndex} of ${total} products`;
        }
    }
    
    renderPagination() {
        const container = document.getElementById('paginationContainer');
        const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
        
        if (totalPages <= 1) {
            container.innerHTML = '';
            return;
        }
        
        let paginationHTML = '<nav><ul class="pagination">';
        
        // Previous button
        paginationHTML += `
            <li class="page-item ${this.currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="marketplace.goToPage(${this.currentPage - 1})">
                    <i class="fas fa-chevron-left"></i>
                </a>
            </li>
        `;
        
        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= this.currentPage - 2 && i <= this.currentPage + 2)) {
                paginationHTML += `
                    <li class="page-item ${i === this.currentPage ? 'active' : ''}">
                        <a class="page-link" href="#" onclick="marketplace.goToPage(${i})">${i}</a>
                    </li>
                `;
            } else if (i === this.currentPage - 3 || i === this.currentPage + 3) {
                paginationHTML += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
        }
        
        // Next button
        paginationHTML += `
            <li class="page-item ${this.currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="marketplace.goToPage(${this.currentPage + 1})">
                    <i class="fas fa-chevron-right"></i>
                </a>
            </li>
        `;
        
        paginationHTML += '</ul></nav>';
        container.innerHTML = paginationHTML;
    }
    
    goToPage(page) {
        const totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderProducts();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
    
    setupEventListeners() {
        // Search input + AI autocomplete suggestions
        const searchInput = document.getElementById('searchInput');
        const suggestionBox = document.createElement('div');
        suggestionBox.id = 'searchSuggestions';
        suggestionBox.className = 'position-absolute bg-white border rounded mt-1 w-100 shadow-sm';
        suggestionBox.style.zIndex = 1050;
        suggestionBox.style.display = 'none';
        // Ensure the suggestions appear below the input and not covering it
        suggestionBox.style.position = 'absolute';
        suggestionBox.style.top = 'calc(100% + 8px)';
        suggestionBox.style.left = '0';
        suggestionBox.style.right = '0';
        suggestionBox.style.maxHeight = '300px';
        suggestionBox.style.overflowY = 'auto';
        if (searchInput && searchInput.parentElement) {
            searchInput.parentElement.style.position = 'relative';
            searchInput.parentElement.appendChild(suggestionBox);
        }

        const renderSuggestions = (items) => {
            if (!items || items.length === 0) { suggestionBox.style.display = 'none'; return; }
            suggestionBox.innerHTML = items.slice(0, 8).map(s => `
                <div class="px-3 py-2 suggestion-item d-flex align-items-center" style="cursor:pointer; gap:8px;">
                    <i class="${s.icon || 'fas fa-lightbulb'} text-success"></i>
                    <div class="flex-grow-1">
                        <div class="fw-semibold">${s.text}</div>
                        ${s.meta ? `<small class="text-muted">${s.meta}</small>` : ''}
                    </div>
                    ${s.badge ? `<span class="badge bg-light text-success border">${s.badge}</span>` : ''}
                </div>
            `).join('');
            suggestionBox.querySelectorAll('.suggestion-item').forEach((el, idx) => {
                el.addEventListener('click', () => {
                    const item = items[idx];
                    searchInput.value = item.fill || item.text;
                    suggestionBox.style.display = 'none';
                    if (item.onSelect === 'filter-category' && item.category) {
                        const cb = document.querySelector(`#categoryFilters input[value="${item.category}"]`);
                        if (cb) cb.checked = true;
                        this.applyFilters();
                    } else if (item.onSelect === 'filter-location' && item.location) {
                        const sel = document.getElementById('locationFilter');
                        if (sel) sel.value = item.location;
                        this.applyFilters();
                    } else if (item.onSelect === 'filter-price' && item.min !== undefined) {
                        const minEl = document.getElementById('priceMin');
                        const maxEl = document.getElementById('priceMax');
                        if (minEl) minEl.value = item.min;
                        if (maxEl) maxEl.value = item.max ?? '';
                        this.applyFilters();
                    } else {
                    this.performSearch();
                    }
                });
            });
            suggestionBox.style.display = 'block';
        };

        const getAISuggestions = (q) => {
            const lc = q.toLowerCase();
            // Category suggestions
            const cat = this.categories
                .filter(c => c.name.toLowerCase().includes(lc))
                .map(c => ({ text: `Browse ${c.name}`, fill: c.name, icon: c.icon, badge: 'Category', onSelect: 'filter-category', category: c.name }));

            // Product & service suggestions (from loaded products)
            const prod = this.products
                .filter(p => (p.name||'').toLowerCase().includes(lc) || (p.description||'').toLowerCase().includes(lc))
                .slice(0, 5)
                .map(p => ({ text: p.name, meta: p.category, icon: 'fas fa-box', badge: 'Product', fill: p.name }));

            // Location suggestions
            const locations = ['Unity Hall','Africa Hall','Independence Hall','Queen\'s Hall','Katanga Hall','Republic Hall','CCB','Ayeduase','Kotei','Hall 6']
                .filter(l => l.toLowerCase().includes(lc))
                .map(l => ({ text: `Products in ${l}`, icon: 'fas fa-map-marker-alt', badge: 'Location', onSelect: 'filter-location', location: l }));

            // Price intent
            const price = [];
            if (lc.includes('cheap') || lc.includes('budget') || lc.includes('under')) price.push({ text: 'Under GHS 50', icon: 'fas fa-tag', badge: 'Price', onSelect: 'filter-price', min: 0, max: 50 });
            if (lc.includes('premium') || lc.includes('over') || lc.includes('expensive')) price.push({ text: 'Over GHS 200', icon: 'fas fa-tag', badge: 'Price', onSelect: 'filter-price', min: 200, max: 99999 });

            // Common quick terms
            const common = ['Jollof Rice','Smoothie','Laptop Repair','Printing','Tutoring','Notebooks','Kente','Sneakers','Gym']
                .filter(t => t.toLowerCase().includes(lc))
                .map(t => ({ text: t, icon: 'fas fa-search', badge: 'Popular' }));

            const merged = [...prod, ...cat, ...locations, ...price, ...common];
            const uniq = [];
            const seen = new Set();
            for (const it of merged) {
                const key = `${it.text}|${it.badge}`;
                if (!seen.has(key)) { seen.add(key); uniq.push(it); }
            }
            return uniq.slice(0, 8);
        };

        searchInput.addEventListener('input', () => {
            const q = searchInput.value.trim();
            if (q.length < 2) { suggestionBox.style.display = 'none'; return; }
            const suggestions = getAISuggestions(q);
            renderSuggestions(suggestions);
        });

        searchInput.addEventListener('blur', () => setTimeout(() => suggestionBox.style.display = 'none', 150));

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                suggestionBox.style.display = 'none';
                this.performSearch();
            }
        });
        
        // Note: Do not auto-apply filters on change. Users will click the Apply button.
    }
    
    performSearch() {
        // Try to get search term from either searchInput (legacy) or globalSearch (modern)
        const searchInput = document.getElementById('searchInput') || document.getElementById('globalSearch');
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        this.currentFilters.search = searchTerm;
        // Do not auto-apply other filters; perform a search filter pass now
        this.filteredProducts = this.products.filter(product => {
            if (!this.currentFilters.search) return true;
            const searchableText = `${product.name} ${product.description} ${product.business_name}`.toLowerCase();
            return searchableText.includes(this.currentFilters.search);
        });
        this.currentPage = 1;
        this.applyCurrentSort();
        this.renderProducts();
    }
    
    filterByCategory() {
        // No immediate application; user must click Apply Filters.
        const legacyCategories = Array.from(document.querySelectorAll('#categoryFilters input:checked'))
            .map(cb => cb.value);
            const modernCategoryFilter = document.getElementById('categoryFilter');
        if (legacyCategories.length > 0) {
            this.currentFilters.categories = legacyCategories;
        } else if (modernCategoryFilter && modernCategoryFilter.value) {
                this.currentFilters.categories = [modernCategoryFilter.value];
            } else {
                this.currentFilters.categories = [];
            }
    }
    
    applyFilters() {
        // Collect latest UI selections right now
        const selectedCategories = Array.from(document.querySelectorAll('#categoryFilters input:checked')).map(cb => cb.value);
        const searchTermInput = document.getElementById('searchInput');
        const searchTerm = (searchTermInput ? searchTermInput.value : '').toLowerCase();
        const priceMin = parseFloat(document.getElementById('priceMin')?.value || '');
        const priceMax = parseFloat(document.getElementById('priceMax')?.value || '');
        const locationVal = (document.getElementById('locationFilter')?.value || '').trim();

        this.currentFilters.categories = selectedCategories;
        this.currentFilters.search = searchTerm;

        this.filteredProducts = this.products.filter(product => {
            // Search filter
            if (this.currentFilters.search) {
                const searchableText = `${product.name} ${product.description} ${product.business_name}`.toLowerCase();
                if (!searchableText.includes(this.currentFilters.search)) return false;
            }
            
            // Category filter
            if (this.currentFilters.categories && this.currentFilters.categories.length > 0) {
                if (!this.currentFilters.categories.includes(product.category)) return false;
            }
            
            // Price filter
            const productPrice = parseFloat(product.price || 0);
            
            if (!isNaN(priceMin) && productPrice < priceMin) return false;
            if (!isNaN(priceMax) && productPrice > priceMax) return false;
            
            // Location filter
            if (locationVal && product.business_location !== locationVal) return false;
            
            return true;
        });
        
        this.currentPage = 1;
        this.applyCurrentSort();
        this.renderProducts();
    }
    
    sortProducts() {
        this.currentSort = document.getElementById('sortSelect').value;
        this.applyCurrentSort();
        this.renderProducts();
    }
    
    applyCurrentSort() {
        switch (this.currentSort) {
            case 'newest':
                this.filteredProducts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                break;
            case 'oldest':
                this.filteredProducts.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
                break;
            case 'price-low':
                this.filteredProducts.sort((a, b) => parseFloat(a.price || 0) - parseFloat(b.price || 0));
                break;
            case 'price-high':
                this.filteredProducts.sort((a, b) => parseFloat(b.price || 0) - parseFloat(a.price || 0));
                break;
            case 'popular':
                // TODO: Sort by popularity metrics when available
                this.filteredProducts.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
                break;
        }
    }

    // Ensure every key category is represented with at least `minCount` items
    ensureCategoryCoverage(minCount = 5) {
        const keyCategories = ['Food & Drinks','Electronics','Fashion','Services','Books & Stationery','Health & Wellness'];
        const businessesByCategory = {};
        if (window.mockDataService) {
            for (const cat of keyCategories) {
                businessesByCategory[cat] = window.mockDataService.businesses.filter(b => b.category === cat);
            }
        }
        for (const category of keyCategories) {
            const current = this.products.filter(p => p.category === category);
            if (current.length >= minCount) continue;
            const needed = minCount - current.length;
            const businesses = businessesByCategory[category] || [];
            for (let i = 0; i < needed; i++) {
                const biz = businesses[i % (businesses.length || 1)] || { name: category + ' Business', location: 'KNUST' };
                const id = `${category.replace(/[^a-z]/gi,'').toLowerCase()}_auto_${Date.now()}_${i}`;
                const baseName = {
                    'Food & Drinks': 'Meal',
                    'Electronics': 'Gadget',
                    'Fashion': 'Apparel',
                    'Services': 'Service',
                    'Books & Stationery': 'Stationery',
                    'Health & Wellness': 'Wellness Item'
                }[category] || 'Item';
                this.products.push({
                    id,
                    name: `${baseName} ${i+1}`,
                    description: `${baseName} by ${biz.name}`,
                    price: category === 'Services' ? 20 + i * 5 : 10 + i * 10,
                    category,
                    business_name: biz.name,
                    business_location: biz.location,
                    is_available: true,
                    stock_quantity: category === 'Services' ? 999 : 20 + i * 5,
                    created_at: new Date().toISOString()
                });
            }
        }
    }
    
    clearFilters() {
        // Clear form inputs
        document.getElementById('searchInput').value = '';
        document.getElementById('priceMin').value = '';
        document.getElementById('priceMax').value = '';
        document.getElementById('locationFilter').value = '';
        document.querySelectorAll('#categoryFilters input').forEach(cb => cb.checked = false);
        
        // Clear filters and refresh
        this.currentFilters = {};
        this.filteredProducts = [...this.products];
        this.currentPage = 1;
        this.applyCurrentSort();
        this.renderProducts();
    }
    
    addToCart(productId) {
        const product = this.products.find(p => String(p.id) === String(productId));
        if (!product) return;
        const isService = (product.type && String(product.type).toLowerCase() === 'service') ||
                          product.category === 'Services' ||
                          /service/i.test(product.name || '');
        if (isService) {
            this.showInfo('This is a service. Please contact the business to book.');
            return;
        }

        // Check if user is authenticated
        if (!window.authManager || !window.authManager.currentUser) {
            this.showInfo('Please login to add items to your cart.');
            if (window.authManager) {
                if (typeof window.authManager.showAuthModal === 'function') {
                    window.authManager.showAuthModal('login');
                } else {
                    window.location.href = 'login.html';
                }
            }
            return;
        }

        if (!window.cartManager || typeof window.cartManager.addToCart !== 'function') {
            console.error('CartManager not available');
            this.showError('Cart is temporarily unavailable.');
            return;
        }

        // Normalize product shape for cart manager
        const cartProduct = {
            id: String(product.id),
            name: product.name,
            price: parseFloat(product.price || 0),
            businessName: product.business_name || product.businessName,
            businessId: product.business_id || product.businessId || null,
            image: product.image_url || product.image || ''
        };
        if (window.cartManager && typeof window.cartManager.addToCart === 'function') {
        window.cartManager.addToCart(cartProduct);
        } else if (window.addToCart) {
            window.addToCart(String(product.id));
        }
        // Success message is handled by shared cart-manager toast/alerts for consistency
    }
    
    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        document.getElementById('cartCount').textContent = totalItems;
    }
    
    viewProduct(productId) {
        const product = this.products.find(p => p.id == productId);
        if (!product) return;
        // Navigate to business page for full details and contact
        if (product.business_id) {
            window.location.href = `business.html?id=${product.business_id}`;
            return;
        }
        // Fallback info if business_id missing
        this.showInfo('View details unavailable. Please open the business page from the homepage.');
    }
    
    showSuccess(message) {
        if (window.showAlert) {
            showAlert(message, 'success');
        } else {
            alert(message);
        }
    }
    
    showError(message) {
        if (window.showAlert) {
            showAlert(message, 'danger');
        } else {
            alert(message);
        }
    }
    
    showInfo(message) {
        if (window.showAlert) {
            showAlert(message, 'info');
        } else {
            alert(message);
        }
    }
}

// Global functions - only set if not already defined by modern-ui.js
if (!window.performSearch) {
    window.performSearch = function() {
        if (window.marketplace) {
            window.marketplace.performSearch();
        }
    };
}

if (!window.sortProducts) {
    window.sortProducts = function() {
        if (window.marketplace) {
            window.marketplace.sortProducts();
        }
    };
}

if (!window.applyFilters) {
    window.applyFilters = function() {
        if (window.marketplace) {
            window.marketplace.applyFilters();
        }
    };
}

if (!window.clearFilters) {
    window.clearFilters = function() {
        if (window.marketplace) {
            window.marketplace.clearFilters();
        }
    };
}

if (!window.refreshMarketplace) {
    window.refreshMarketplace = function() {
        if (window.marketplace) {
            window.marketplace.loadProducts().then(() => {
                window.marketplace.renderProducts();
                if (window.showAlert) {
                    showAlert('Marketplace refreshed!', 'success');
                }
            });
        }
    };
}

// Initialize marketplace when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.marketplace = new BuyerMarketplace();
    
    // Initialize cart count
    if (window.marketplace) {
        window.marketplace.updateCartCount();
    }

    // Seller reminder banner
    try {
        const cuRaw = localStorage.getItem('currentUser');
        const dismissed = localStorage.getItem('dismiss_seller_reminder') === 'true';
        const banner = document.getElementById('seller-reminder');
        if (banner && !dismissed && cuRaw) {
            const cu = JSON.parse(cuRaw);
            const roles = Array.isArray(cu?.roles) ? cu.roles : (cu?.roles ? [cu.roles] : []);
            if (roles.includes('seller')) {
                banner.style.display = 'block';
                banner.classList.remove('d-none');
                const btn = document.getElementById('dismiss-seller-reminder');
                if (btn) btn.addEventListener('click', () => { localStorage.setItem('dismiss_seller_reminder', 'true'); banner.style.display = 'none'; });
            }
        }
    } catch (_) {}
});

// Export for use in other modules
window.BuyerMarketplace = BuyerMarketplace;
