// Seller Dashboard Management for KNUST Enterprise Hub

class SellerDashboard {
    constructor() {
        this.currentUser = null;
        this.businessData = {};
        this.salesChart = null;
        this.productsChart = null;
        this.orders = [];
        this.products = this.loadProducts();
        this.analytics = {};
        
        this.initializeDashboard();
    }
    
    async initializeDashboard() {
        try {
            // Check authentication
            await this.checkAuth();
            
            // Load dashboard data
            await this.loadDashboardData();
            
            // Wait for DOM to be fully ready before setting up event listeners
            await this.waitForDOM();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Initialize charts
            this.initializeCharts();
            
            // Load initial section
            this.showSection('overview');
            
            console.log('Seller dashboard initialized successfully');
        } catch (error) {
            console.error('Failed to initialize seller dashboard:', error);
            this.showError('Failed to load dashboard. Please refresh the page.');
        }
    }
    
    waitForDOM() {
        return new Promise((resolve) => {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', resolve);
            } else {
                resolve();
            }
        });
    }
    
    async checkAuth() {
        // Check if user is authenticated and has seller role
        if (window.authManager && window.authManager.currentUser) {
            this.currentUser = window.authManager.currentUser;
            const userRoles = this.currentUser.roles || [];
            
            // Check if user has seller, service_provider, or admin role
            const hasAccess = userRoles.includes('seller') || 
                            userRoles.includes('service_provider') || 
                            userRoles.includes('admin');
            
            if (!hasAccess) {
                this.showError('Access denied. You need seller, service provider, or admin permissions to access this dashboard.');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 3000);
                return false;
            }
            
            // Check if seller has a verified business
            if (userRoles.includes('seller') || userRoles.includes('service_provider')) {
                const businessVerified = this.currentUser.businessVerified || false;
                if (!businessVerified) {
                    this.showError('You need to register and get your business verified before accessing the seller dashboard.');
                    setTimeout(() => { window.location.href = 'register-business.html'; }, 3000);
                    return false;
                }
            }
            
            // Update dashboard title based on role
            this.updateDashboardTitle(userRoles);
            return true;
        } else {
            // Give auth a chance to initialize/verify before redirecting
            if (window.authManager) {
                try {
                    if (!window.authManager.initialized && window.authManager.initializeAuth) {
                        await window.authManager.initializeAuth();
                    } else if (window.authManager.checkAuthStatus) {
                        await window.authManager.checkAuthStatus();
                    }
                } catch (_) {}

                if (window.authManager.currentUser) {
                    this.currentUser = window.authManager.currentUser;
                    const userRoles = this.currentUser.roles || [];
                    const hasAccess = userRoles.includes('seller') || 
                                      userRoles.includes('service_provider') || 
                                      userRoles.includes('admin');
                    if (!hasAccess) {
                        this.showError('Access denied. You need seller, service provider, or admin permissions to access this dashboard.');
                        setTimeout(() => { window.location.href = 'index.html'; }, 3000);
                        return false;
                    }
                    
                    // Check if seller has a verified business
                    if (userRoles.includes('seller') || userRoles.includes('service_provider')) {
                        const businessVerified = this.currentUser.businessVerified || false;
                        if (!businessVerified) {
                            this.showError('You need to register and get your business verified before accessing the seller dashboard.');
                            setTimeout(() => { window.location.href = 'register-business.html'; }, 3000);
                            return false;
                        }
                    }
                    
                    this.updateDashboardTitle(userRoles);
                    return true;
                }
            }
            // Still not authenticated after checks – redirect to login
            window.location.href = 'login.html';
            return false;
        }
    }
    
    updateDashboardTitle(userRoles) {
        const titleElement = document.querySelector('h1');
        if (titleElement) {
            if (userRoles.includes('seller')) {
                titleElement.textContent = 'Seller Dashboard';
            } else if (userRoles.includes('service_provider')) {
                titleElement.textContent = 'Service Provider Dashboard';
            } else if (userRoles.includes('admin')) {
                titleElement.textContent = 'Admin Dashboard';
            }
        }
    }
    
    async loadDashboardData() {
        try {
            // Load user's businesses and products from backend
            await this.loadUserBusinesses();
            await this.loadUserProducts();
            await this.loadUserOrders();
            await this.loadUserReviews();
            await this.loadCustomerData();
            
            // Generate analytics from real data
            this.generateAnalyticsFromData();
            
            // Update dashboard with real data
            this.updateDashboardStats();
            this.loadRecentOrders();
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
            // Fallback to sample data if backend is not available
            this.generateSampleData();
        this.updateDashboardStats();
        this.loadRecentOrders();
        }
    }
    
    loadSellerMetrics() {
        const stored = localStorage.getItem('sellerMetrics');
        if (stored) {
            return JSON.parse(stored);
        }
        return {
            totalRevenue: 0,
            totalOrders: 0,
            totalViews: 0,
            averageRating: 0,
            salesData: [],
            topProducts: [],
            monthlyGrowth: 0
        };
    }
    
    generateSampleData() {
        // Generate realistic sample data for the dashboard
        const baseRevenue = Math.floor(Math.random() * 5000) + 1000;
        const baseOrders = Math.floor(Math.random() * 50) + 10;
        const baseViews = Math.floor(Math.random() * 500) + 100;
        const baseRating = (Math.random() * 2 + 3).toFixed(1); // 3.0 - 5.0 rating
        
        this.analytics = {
            totalRevenue: baseRevenue,
            totalOrders: baseOrders,
            totalViews: baseViews,
            averageRating: parseFloat(baseRating),
            monthlyGrowth: Math.floor(Math.random() * 30) + 5, // 5-35% growth
            
            // Sales data for last 7 days
            salesData: this.generateSalesData(),
            
            // Top selling products
            topProducts: this.generateTopProducts(),
            
            // Recent orders
            recentOrders: this.generateRecentOrders()
        };
    }
    
    generateSalesData() {
        const data = [];
        const labels = [];
        const today = new Date();
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            data.push(Math.floor(Math.random() * 500) + 100);
        }
        
        return { labels, data };
    }
    
    generateTopProducts() {
        const products = [
            'Fried Rice & Chicken', 'Jollof Rice', 'Banku & Tilapia', 
            'Kelewele', 'Waakye', 'Red Red', 'Fufu & Soup'
        ];
        
        return products.slice(0, 5).map(product => ({
            name: product,
            sales: Math.floor(Math.random() * 50) + 10,
            revenue: Math.floor(Math.random() * 1000) + 200
        }));
    }
    
    generateRecentOrders() {
        const customers = [
            'Kwame Asante', 'Ama Serwaa', 'Kofi Mensah', 'Akosua Frimpong',
            'Yaw Boateng', 'Efua Ansah', 'Kwaku Owusu', 'Adwoa Adjei'
        ];
        
        const products = [
            'Fried Rice & Chicken', 'Jollof Rice', 'Banku & Tilapia', 
            'Kelewele', 'Waakye'
        ];
        
        const statuses = ['pending', 'processing', 'completed'];
        const orders = [];
        
        for (let i = 0; i < 10; i++) {
            const orderId = '#ORD' + String(Math.floor(Math.random() * 9000) + 1000);
            const customer = customers[Math.floor(Math.random() * customers.length)];
            const product = products[Math.floor(Math.random() * products.length)];
            const amount = Math.floor(Math.random() * 50) + 15;
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 7));
            
            orders.push({
                id: orderId,
                customer,
                product,
                amount,
                status,
                date: date.toLocaleDateString()
            });
        }
        
        return orders;
    }
    
    updateDashboardStats() {
        // Update stats cards
        document.getElementById('totalRevenue').textContent = `GHS ${this.analytics.totalRevenue.toLocaleString()}`;
        document.getElementById('totalOrders').textContent = this.analytics.totalOrders.toLocaleString();
        document.getElementById('totalViews').textContent = this.analytics.totalViews.toLocaleString();
        document.getElementById('averageRating').textContent = this.analytics.averageRating;
        
        // Update growth indicators
        document.getElementById('revenueChange').textContent = `+${this.analytics.monthlyGrowth}% from last month`;
        document.getElementById('ordersChange').textContent = `+${Math.floor(this.analytics.monthlyGrowth * 0.8)}% from last month`;
        document.getElementById('viewsChange').textContent = `+${Math.floor(this.analytics.monthlyGrowth * 1.2)}% from last month`;
        document.getElementById('ratingChange').textContent = `+0.${Math.floor(Math.random() * 5)} from last month`;
        
        // Update last updated time
        document.getElementById('lastUpdated').textContent = new Date().toLocaleTimeString();
    }
    
    loadRecentOrders() {
        const tbody = document.getElementById('ordersTableBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        this.analytics.recentOrders.forEach(order => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${order.id}</strong></td>
                <td>${order.customer}</td>
                <td>${order.product}</td>
                <td><strong>GHS ${order.amount}</strong></td>
                <td><span class="status-badge status-${order.status}">${order.status.toUpperCase()}</span></td>
                <td>${order.date}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="viewOrder('${order.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-success" onclick="updateOrderStatus('${order.id}')">
                        <i class="fas fa-check"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }
    
    initializeCharts() {
        this.initializeSalesChart();
        this.initializeProductsChart();
    }
    
    initializeSalesChart() {
        const ctx = document.getElementById('salesChart');
        if (!ctx) return;
        
        this.salesChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.analytics.salesData.labels,
                datasets: [{
                    label: 'Daily Revenue (GHS)',
                    data: this.analytics.salesData.data,
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 2,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0,0,0,0.05)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(0,0,0,0.05)'
                        }
                    }
                }
            }
        });
    }
    
    initializeProductsChart() {
        const ctx = document.getElementById('productsChart');
        if (!ctx) return;
        
        const productNames = this.analytics.topProducts.map(p => p.name.length > 15 ? p.name.substring(0, 15) + '...' : p.name);
        const productSales = this.analytics.topProducts.map(p => p.sales);
        
        this.productsChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: productNames,
                datasets: [{
                    data: productSales,
                    backgroundColor: [
                        '#28a745', '#007bff', '#ffc107', '#dc3545', '#6f42c1'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 1.3,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }
    
    setupEventListeners() {
        // Sidebar navigation - ensure elements exist
        const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
        console.log('Setting up sidebar navigation for', sidebarLinks.length, 'links');
        
        sidebarLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.currentTarget.dataset.section;
                console.log('Sidebar clicked:', section);
                this.showSection(section);
            });
        });
        
        // Refresh button
        window.refreshDashboard = () => {
            this.generateSampleData();
            this.updateDashboardStats();
            this.loadRecentOrders();
            this.updateCharts();
            
            // Show refresh animation
            const refreshBtn = document.querySelector('[onclick="refreshDashboard()"] i');
            if (refreshBtn) {
                refreshBtn.classList.add('fa-spin');
                setTimeout(() => refreshBtn.classList.remove('fa-spin'), 1000);
            }
            
            this.showSuccess('Dashboard refreshed successfully!');
        };
        
        // Quick action functions
        window.showAddProduct = () => {
            this.showAddProductModal();
        };
        
        window.showOrders = () => {
            this.showSection('orders');
        };
        
        window.showAnalytics = () => {
            this.showSection('analytics');
        };
        
        // Order management functions
        window.viewOrder = (orderId) => {
            this.showInfo(`Viewing order ${orderId}. Order management features coming soon!`);
        };
        
        window.updateOrderStatus = (orderId) => {
            this.showSuccess(`Order ${orderId} status updated successfully!`);
        };
    }
    
    showSection(sectionName) {
        console.log('Showing section:', sectionName);
        
        // Hide all sections
        const sections = document.querySelectorAll('.dashboard-section');
        console.log('Found', sections.length, 'dashboard sections');
        
        sections.forEach(section => {
            section.classList.add('d-none');
        });
        
        // Show selected section
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.remove('d-none');
            console.log('Successfully showed section:', sectionName);
        } else {
            console.error('Section not found:', sectionName);
        }
        
        // Update sidebar navigation
        document.querySelectorAll('.sidebar-nav a').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
            console.log('Updated active link for:', sectionName);
        } else {
            console.error('Active link not found for:', sectionName);
        }
        
        // Load section-specific data
        this.loadSectionData(sectionName);
    }
    
    loadSectionData(sectionName) {
        switch(sectionName) {
            case 'products':
                this.loadProductsSection();
                break;
            case 'orders':
                this.loadOrdersSection();
                break;
            case 'analytics':
                this.loadAnalyticsSection();
                break;
            case 'customers':
                this.loadCustomersSection();
                break;
            case 'reviews':
                this.loadReviewsSection();
                break;
            case 'settings':
                this.loadSettingsSection();
                break;
        }
    }
    
    loadProductsSection() {
        const section = document.getElementById('products-section');
        const activeProducts = this.products.filter(p => p.available !== false);
        const totalRevenue = this.products.reduce((sum, p) => sum + (p.revenue || 0), 0);
        const avgRating = this.products.length > 0 ? 
            this.products.reduce((sum, p) => sum + (p.ratings?.length > 0 ? p.ratings.reduce((a,b) => a+b, 0) / p.ratings.length : 0), 0) / this.products.length : 0;
        
        section.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4 class="mb-0">
                    <i class="fas fa-box me-2"></i>Product Management
                </h4>
                <button class="btn btn-success" onclick="window.sellerDashboard.showAddProductModal()">
                    <i class="fas fa-plus me-2"></i>Add New Product
                </button>
            </div>
            
            <div class="row">
                <div class="col-md-4 mb-3">
                    <div class="stats-card">
                        <div class="stats-icon" style="background: linear-gradient(135deg, #007bff, #0056b3);">
                            <i class="fas fa-box"></i>
                        </div>
                        <div class="stats-value">${this.products.length}</div>
                        <div class="stats-label">Total Products</div>
                    </div>
                </div>
                <div class="col-md-4 mb-3">
                    <div class="stats-card">
                        <div class="stats-icon" style="background: linear-gradient(135deg, #28a745, #20c997);">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <div class="stats-value">${activeProducts.length}</div>
                        <div class="stats-label">Active Products</div>
                    </div>
                </div>
                <div class="col-md-4 mb-3">
                    <div class="stats-card">
                        <div class="stats-icon" style="background: linear-gradient(135deg, #ffc107, #e0a800);">
                            <i class="fas fa-star"></i>
                        </div>
                        <div class="stats-value">${avgRating.toFixed(1)}</div>
                        <div class="stats-label">Avg Product Rating</div>
                    </div>
                </div>
            </div>
            
            <div class="chart-container">
                <h5 class="mb-3">Your Products</h5>
                ${this.products.length === 0 ? `
                    <div class="text-center p-5">
                        <i class="fas fa-box fa-3x text-muted mb-3"></i>
                        <h5 class="text-muted">No products yet</h5>
                        <p class="text-muted mb-4">Start by adding your first product to showcase to customers</p>
                        <button class="btn btn-success" onclick="window.sellerDashboard.showAddProductModal()">
                            <i class="fas fa-plus me-2"></i>Add Your First Product
                        </button>
                    </div>
                ` : `
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Product Name</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                                ${this.products.map(product => `
                                    <tr>
                                        <td>
                                            <strong>${product.name}</strong>
                                            ${product.description ? `<br><small class="text-muted">${product.description.substring(0, 50)}${product.description.length > 50 ? '...' : ''}</small>` : ''}
                                        </td>
                                        <td>
                                            <span class="badge bg-secondary">${product.category || 'Other'}</span>
                                            ${product.featured ? '<br><span class="badge bg-warning mt-1">Featured</span>' : ''}
                                        </td>
                                        <td><strong>GHS ${product.price || 0}</strong></td>
                                        <td>${product.stock || 'N/A'}</td>
                                        <td>
                                            <span class="status-badge ${product.available !== false ? 'status-completed' : 'status-pending'}">
                                                ${product.available !== false ? 'ACTIVE' : 'INACTIVE'}
                                            </span>
                                        </td>
                                        <td>
                                            <button class="btn btn-sm btn-outline-primary me-1" onclick="window.sellerDashboard.showEditProductModal('${product.id}')" title="Edit Product">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                            <button class="btn btn-sm btn-outline-danger" onclick="window.sellerDashboard.deleteProduct('${product.id}')" title="Delete Product">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                `}
            </div>
        `;
    }
    
    loadOrdersSection() {
        const section = document.getElementById('orders-section');
        section.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4 class="mb-0">
                    <i class="fas fa-shopping-bag me-2"></i>Order Management
                </h4>
                <div>
                    <button class="btn btn-outline-secondary me-2">
                        <i class="fas fa-filter me-2"></i>Filter
                    </button>
                    <button class="btn btn-success">
                        <i class="fas fa-download me-2"></i>Export
                    </button>
                </div>
            </div>
            
            <div class="row mb-4">
                <div class="col-md-3 mb-3">
                    <div class="stats-card">
                        <div class="stats-icon" style="background: linear-gradient(135deg, #ffc107, #e0a800);">
                            <i class="fas fa-clock"></i>
                        </div>
                        <div class="stats-value">${this.analytics.recentOrders.filter(o => o.status === 'pending').length}</div>
                        <div class="stats-label">Pending Orders</div>
                    </div>
                </div>
                <div class="col-md-3 mb-3">
                    <div class="stats-card">
                        <div class="stats-icon" style="background: linear-gradient(135deg, #007bff, #0056b3);">
                            <i class="fas fa-cog"></i>
                        </div>
                        <div class="stats-value">${this.analytics.recentOrders.filter(o => o.status === 'processing').length}</div>
                        <div class="stats-label">Processing</div>
                    </div>
                </div>
                <div class="col-md-3 mb-3">
                    <div class="stats-card">
                        <div class="stats-icon" style="background: linear-gradient(135deg, #28a745, #20c997);">
                            <i class="fas fa-check"></i>
                        </div>
                        <div class="stats-value">${this.analytics.recentOrders.filter(o => o.status === 'completed').length}</div>
                        <div class="stats-label">Completed</div>
                    </div>
                </div>
                <div class="col-md-3 mb-3">
                    <div class="stats-card">
                        <div class="stats-icon" style="background: linear-gradient(135deg, #dc3545, #c82333);">
                            <i class="fas fa-dollar-sign"></i>
                        </div>
                        <div class="stats-value">GHS ${this.analytics.recentOrders.reduce((sum, o) => sum + o.amount, 0)}</div>
                        <div class="stats-label">Total Value</div>
                    </div>
                </div>
            </div>
            
            <div class="chart-container">
                <h5 class="mb-3">All Orders</h5>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Product</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.analytics.recentOrders.map(order => `
                                <tr>
                                    <td><strong>${order.id}</strong></td>
                                    <td>${order.customer}</td>
                                    <td>${order.product}</td>
                                    <td><strong>GHS ${order.amount}</strong></td>
                                    <td><span class="status-badge status-${order.status}">${order.status.toUpperCase()}</span></td>
                                    <td>${order.date}</td>
                                    <td>
                                        <button class="btn btn-sm btn-outline-primary" onclick="viewOrder('${order.id}')">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                        <button class="btn btn-sm btn-outline-success" onclick="updateOrderStatus('${order.id}')">
                                            <i class="fas fa-check"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }
    
    loadAnalyticsSection() {
        // Initialize analytics data if not already loaded
        if (!this.analyticsData) {
            this.generateAdvancedAnalytics();
        }
        
        // Update analytics overview cards
        this.updateAnalyticsOverview();
        
        // Initialize all charts
        setTimeout(() => {
            this.initializeAnalyticsCharts();
        }, 100);
        
        // Generate performance insights
        setTimeout(() => {
            this.generatePerformanceInsights();
            this.generateSellerAIRecommendations();
        }, 500);
        
        // Setup time range listeners
        this.setupAnalyticsEventListeners();
    }

    generateSellerAIRecommendations() {
        const container = document.getElementById('sellerAIRecommendations');
        if (!container) return;

        const actions = [];
        // Inputs
        const lowStock = (this.products || []).filter(p => (p.stock_quantity || p.stock || 0) <= 3);
        const topProducts = (this.analyticsData?.topProducts || []).slice(0, 3);
        const categoryMix = this.analyticsData?.categorySales || [];
        const conversion = Number(this.analyticsData?.conversionRate || 0);
        const growth = this.analyticsData?.growthMetrics || {};

        if (lowStock.length) {
            actions.push({ icon: 'fas fa-box-open', title: 'Restock Needed', detail: `${lowStock.length} item(s) are running low.`, action: 'Restock to avoid missed sales.' });
        }
        if (topProducts.length) {
            const names = topProducts.map(t => t.name).join(', ');
            actions.push({ icon: 'fas fa-bullhorn', title: 'Promote Bestsellers', detail: names, action: 'Run a promo on your top products this week.' });
        }
        if (conversion < 3) {
            actions.push({ icon: 'fas fa-percentage', title: 'Improve Conversion', detail: `Current conversion ${conversion}%`, action: 'Add better images, shorter descriptions, and bundle deals.' });
        }
        if ((growth.revenue || 0) < 5) {
            actions.push({ icon: 'fas fa-chart-line', title: 'Boost Revenue Growth', detail: 'Slow growth this month', action: 'Offer time-limited discounts or free delivery thresholds.' });
        }
        if (!actions.length) {
            actions.push({ icon: 'fas fa-thumbs-up', title: 'Great Performance', detail: 'KPIs look solid', action: 'Keep consistency and plan ahead for peak times.' });
        }

        container.innerHTML = `
            <div class="row">
                ${actions.map(a => `
                    <div class="col-md-6 mb-3">
                        <div class="d-flex align-items-start">
                            <div class="me-3" style="width:42px;height:42px;border-radius:10px;background:#e9f7ef;display:flex;align-items:center;justify-content:center;color:#28a745;">
                                <i class="${a.icon}"></i>
                            </div>
                            <div>
                                <div class="fw-bold">${a.title}</div>
                                <div class="text-muted small">${a.detail}</div>
                                <div class="small mt-1"><i class="fas fa-lightbulb text-warning me-1"></i>${a.action}</div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="mt-2 d-flex flex-wrap gap-2">
                ${lowStock.length ? `<button class="btn btn-sm btn-outline-warning" onclick="window.sellerDashboard.markLowStockForRestock()"><i class=\"fas fa-box-open me-1\"></i>Mark ${lowStock.length} Low-Stock Items for Restock</button>` : ''}
                ${topProducts.length ? `<button class="btn btn-sm btn-outline-success" onclick="window.sellerDashboard.createTopProductPromo()"><i class=\"fas fa-bullhorn me-1\"></i>Create Promo for Top Products</button>` : ''}
            </div>
        `;
    }
    
    generateAdvancedAnalytics() {
        // Generate comprehensive analytics data from existing data
        const now = new Date();
        
        // Revenue trend data (last 30 days)
        const revenueTrend = this.generateRevenueTrend(30);
        
        // Category sales data
        const categorySales = this.generateCategorySales();
        
        // Top products data
        const topProducts = this.generateTopProductsData();
        
        // Customer activity data
        const customerActivity = this.generateCustomerActivity();
        
        // Hourly sales pattern
        const hourlySales = this.generateHourlySalesPattern();
        
        // Rating distribution
        const ratingDistribution = this.generateRatingDistribution();
        
        this.analyticsData = {
            revenueTrend,
            categorySales,
            topProducts,
            customerActivity,
            hourlySales,
            ratingDistribution,
            conversionRate: this.calculateConversionRate(),
            growthMetrics: this.calculateGrowthMetrics()
        };
    }
    
    generateRevenueTrend(days) {
        const data = [];
        const labels = [];
        const orders = [];
        const now = new Date();
        
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
            
            // Generate realistic revenue data
            const baseRevenue = 50 + Math.random() * 100;
            const weekendMultiplier = [0, 6].includes(date.getDay()) ? 1.3 : 1;
            const revenue = baseRevenue * weekendMultiplier;
            data.push(revenue);
            
            // Generate order count
            const orderCount = Math.floor(revenue / 25) + Math.floor(Math.random() * 3);
            orders.push(orderCount);
        }
        
        return { labels, revenue: data, orders };
    }
    
    generateCategorySales() {
        const categories = [
            { name: 'Food & Drinks', value: 45, color: '#ff6384' },
            { name: 'Fashion', value: 25, color: '#36a2eb' },
            { name: 'Electronics', value: 15, color: '#ffce56' },
            { name: 'Services', value: 10, color: '#4bc0c0' },
            { name: 'Other', value: 5, color: '#9966ff' }
        ];
        
        // If we have real product data, calculate actual category distribution
        if (this.products && this.products.length > 0) {
            const categoryCount = {};
            this.products.forEach(product => {
                const category = product.category || 'Other';
                categoryCount[category] = (categoryCount[category] || 0) + 1;
            });
            
            const total = Object.values(categoryCount).reduce((sum, count) => sum + count, 0);
            return Object.entries(categoryCount).map(([name, count], index) => ({
                name,
                value: Math.round((count / total) * 100),
                color: categories[index % categories.length]?.color || '#999'
            }));
        }
        
        return categories;
    }
    
    generateTopProductsData() {
        if (this.products && this.products.length > 0) {
            return this.products.slice(0, 5).map(product => ({
                name: product.name,
                sales: Math.floor(Math.random() * 50) + 10,
                revenue: parseFloat(product.price || 0) * (Math.floor(Math.random() * 50) + 10)
            }));
        }
        
        return [
            { name: 'Jollof Rice', sales: 45, revenue: 1125 },
            { name: 'Laptop Repair', sales: 12, revenue: 1800 },
            { name: 'Vintage Jacket', sales: 8, revenue: 360 },
            { name: 'Phone Charger', sales: 25, revenue: 500 },
            { name: 'Study Notes', sales: 30, revenue: 300 }
        ];
    }
    
    generateCustomerActivity() {
        const labels = ['New Customers', 'Returning Customers', 'Inactive Customers'];
        const data = [
            this.customers ? this.customers.filter(c => {
                const joinDate = new Date(c.joinDate);
                const daysSinceJoin = (Date.now() - joinDate.getTime()) / (1000 * 60 * 60 * 24);
                return daysSinceJoin <= 30;
            }).length : 15,
            this.customers ? this.customers.filter(c => c.totalOrders > 1).length : 25,
            this.customers ? this.customers.filter(c => c.status === 'inactive').length : 8
        ];
        
        return { labels, data };
    }
    
    generateHourlySalesPattern() {
        const labels = [];
        const data = [];
        
        for (let hour = 0; hour < 24; hour++) {
            labels.push(`${hour.toString().padStart(2, '0')}:00`);
            
            // Generate realistic hourly pattern
            let sales;
            if (hour >= 6 && hour <= 10) {
                sales = 15 + Math.random() * 20; // Morning peak
            } else if (hour >= 12 && hour <= 14) {
                sales = 25 + Math.random() * 25; // Lunch peak
            } else if (hour >= 17 && hour <= 21) {
                sales = 20 + Math.random() * 30; // Evening peak
            } else if (hour >= 22 || hour <= 5) {
                sales = Math.random() * 5; // Night low
            } else {
                sales = 5 + Math.random() * 15; // Regular hours
            }
            
            data.push(Math.round(sales));
        }
        
        return { labels, data };
    }
    
    generateRatingDistribution() {
        if (this.reviews && this.reviews.length > 0) {
            const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            this.reviews.forEach(review => {
                distribution[review.rating]++;
            });
            
            return {
                labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
                data: [distribution[1], distribution[2], distribution[3], distribution[4], distribution[5]]
            };
        }
        
        return {
            labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
            data: [2, 3, 8, 25, 45]
        };
    }
    
    calculateConversionRate() {
        // Simple conversion rate calculation
        const totalViews = this.analytics?.totalViews || 1000;
        const totalOrders = this.analytics?.totalOrders || 50;
        return ((totalOrders / totalViews) * 100).toFixed(1);
    }
    
    calculateGrowthMetrics() {
        // Mock growth calculations - in real app, compare with previous period
        return {
            revenue: Math.floor(Math.random() * 20) + 5,
            orders: Math.floor(Math.random() * 15) + 3,
            views: Math.floor(Math.random() * 25) + 10,
            conversion: Math.floor(Math.random() * 10) - 5
        };
    }
    
    updateAnalyticsOverview() {
        const revenue = this.analytics?.totalRevenue || 0;
        const orders = this.analytics?.totalOrders || 0;
        const views = this.analytics?.totalViews || 0;
        const conversion = this.analyticsData?.conversionRate || 0;
        const growth = this.analyticsData?.growthMetrics || {};
        
        // Update overview cards if they exist
        const revenueEl = document.getElementById('analyticsRevenue');
        const ordersEl = document.getElementById('analyticsOrders');
        const viewsEl = document.getElementById('analyticsViews');
        const conversionEl = document.getElementById('analyticsConversion');
        
        if (revenueEl) revenueEl.textContent = `GHS ${revenue.toFixed(2)}`;
        if (ordersEl) ordersEl.textContent = orders;
        if (viewsEl) viewsEl.textContent = views;
        if (conversionEl) conversionEl.textContent = `${conversion}%`;
        
        // Update growth indicators
        const revenueGrowthEl = document.getElementById('revenueGrowth');
        const ordersGrowthEl = document.getElementById('ordersGrowth');
        const viewsGrowthEl = document.getElementById('viewsGrowth');
        const conversionGrowthEl = document.getElementById('conversionGrowth');
        
        if (revenueGrowthEl) revenueGrowthEl.textContent = `+${growth.revenue || 0}% this month`;
        if (ordersGrowthEl) ordersGrowthEl.textContent = `+${growth.orders || 0}% this month`;
        if (viewsGrowthEl) viewsGrowthEl.textContent = `+${growth.views || 0}% this month`;
        if (conversionGrowthEl) {
            conversionGrowthEl.textContent = `${growth.conversion >= 0 ? '+' : ''}${growth.conversion || 0}% this month`;
            conversionGrowthEl.className = `stats-change ${growth.conversion >= 0 ? 'positive' : 'negative'}`;
        }
    }
    
    initializeAnalyticsCharts() {
        // Destroy existing charts if they exist
        this.destroyExistingAnalyticsCharts();
        
        // Initialize all charts
        this.initRevenueChart();
        this.initCategoryChart();
        this.initTopProductsChart();
        this.initCustomerActivityChart();
        this.initHourlyChart();
        this.initRatingsChart();
    }
    
    destroyExistingAnalyticsCharts() {
        const chartIds = ['revenueChart', 'categoryChart', 'topProductsChart', 'customerActivityChart', 'hourlyChart', 'ratingsChart'];
        chartIds.forEach(id => {
            if (this[id]) {
                this[id].destroy();
                this[id] = null;
            }
        });
    }
    
    initRevenueChart() {
        const ctx = document.getElementById('revenueChart');
        if (!ctx) return;
        
        const data = this.analyticsData.revenueTrend;
        
        this.revenueChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [
                    {
                        label: 'Revenue (GHS)',
                        data: data.revenue,
                        borderColor: '#28a745',
                        backgroundColor: 'rgba(40, 167, 69, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Orders',
                        data: data.orders,
                        borderColor: '#007bff',
                        backgroundColor: 'rgba(0, 123, 255, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 2,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Date'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Revenue (GHS)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Orders'
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                    }
                }
            }
        });
    }
    
    initCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;
        
        const data = this.analyticsData.categorySales;
        
        this.categoryChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.map(item => item.name),
                datasets: [{
                    data: data.map(item => item.value),
                    backgroundColor: data.map(item => item.color),
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 1.2,
                plugins: {
                    legend: {
                        position: 'bottom',
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.parsed + '%';
                            }
                        }
                    }
                }
            }
        });
    }
    
    initTopProductsChart() {
        const ctx = document.getElementById('topProductsChart');
        if (!ctx) return;
        
        const data = this.analyticsData.topProducts;
        
        this.topProductsChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(item => item.name),
                datasets: [
                    {
                        label: 'Sales',
                        data: data.map(item => item.sales),
                        backgroundColor: 'rgba(40, 167, 69, 0.8)',
                        borderColor: '#28a745',
                        borderWidth: 1,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Revenue (GHS)',
                        data: data.map(item => item.revenue),
                        backgroundColor: 'rgba(0, 123, 255, 0.8)',
                        borderColor: '#007bff',
                        borderWidth: 1,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Products'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Sales Count'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Revenue (GHS)'
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                    }
                }
            }
        });
    }
    
    initCustomerActivityChart() {
        const ctx = document.getElementById('customerActivityChart');
        if (!ctx) return;
        
        const data = this.analyticsData.customerActivity;
        
        this.customerActivityChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.data,
                    backgroundColor: [
                        '#28a745',
                        '#007bff',
                        '#6c757d'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 1,
                plugins: {
                    legend: {
                        position: 'bottom',
                    }
                }
            }
        });
    }
    
    initHourlyChart() {
        const ctx = document.getElementById('hourlyChart');
        if (!ctx) return;
        
        const data = this.analyticsData.hourlySales;
        
        this.hourlyChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Sales',
                    data: data.data,
                    backgroundColor: 'rgba(40, 167, 69, 0.6)',
                    borderColor: '#28a745',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 2.2,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Hour of Day'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Sales Count'
                        }
                    }
                }
            }
        });
    }
    
    initRatingsChart() {
        const ctx = document.getElementById('ratingsChart');
        if (!ctx) return;
        
        const data = this.analyticsData.ratingDistribution;
        
        this.ratingsChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Reviews',
                    data: data.data,
                    backgroundColor: [
                        '#dc3545',
                        '#fd7e14',
                        '#ffc107',
                        '#28a745',
                        '#20c997'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 1.8,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Rating'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Number of Reviews'
                        }
                    }
                }
            }
        });
    }
    
    generatePerformanceInsights() {
        const container = document.getElementById('performanceInsights');
        if (!container) return;
        
        const insights = this.calculateInsights();
        
        container.innerHTML = `
            <div class="row">
                ${insights.map(insight => `
                    <div class="col-md-6 mb-3">
                        <div class="d-flex align-items-start">
                            <div class="me-3">
                                <div class="rounded-circle d-flex align-items-center justify-content-center" 
                                     style="width: 40px; height: 40px; background: ${insight.color};">
                                    <i class="${insight.icon} text-white"></i>
                                </div>
                            </div>
                            <div>
                                <h6 class="fw-bold mb-1">${insight.title}</h6>
                                <p class="text-muted mb-0 small">${insight.description}</p>
                                ${insight.action ? `<small class="text-primary">${insight.action}</small>` : ''}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    calculateInsights() {
        const insights = [];
        const revenue = this.analytics?.totalRevenue || 0;
        const orders = this.analytics?.totalOrders || 0;
        const avgOrderValue = orders > 0 ? revenue / orders : 0;
        const conversionRate = parseFloat(this.analyticsData?.conversionRate || 0);
        
        // Revenue insight
        if (revenue > 500) {
            insights.push({
                icon: 'fas fa-trophy',
                color: '#28a745',
                title: 'Strong Revenue Performance',
                description: `You've generated GHS ${revenue.toFixed(2)} in total revenue. Great job!`,
                action: 'Keep up the excellent work!'
            });
        } else if (revenue > 100) {
            insights.push({
                icon: 'fas fa-chart-line',
                color: '#ffc107',
                title: 'Growing Revenue',
                description: `You're building momentum with GHS ${revenue.toFixed(2)} in revenue.`,
                action: 'Consider promoting your top products to boost sales.'
            });
        } else {
            insights.push({
                icon: 'fas fa-rocket',
                color: '#007bff',
                title: 'Getting Started',
                description: 'You\'re just getting started. Focus on adding quality products.',
                action: 'Try adding more products to increase visibility.'
            });
        }
        
        // Order frequency insight
        if (avgOrderValue > 30) {
            insights.push({
                icon: 'fas fa-star',
                color: '#6f42c1',
                title: 'High Order Value',
                description: `Your average order value is GHS ${avgOrderValue.toFixed(2)}.`,
                action: 'Consider offering bundle deals to maintain this trend.'
            });
        } else {
            insights.push({
                icon: 'fas fa-arrow-up',
                color: '#17a2b8',
                title: 'Opportunity to Increase Value',
                description: `Your average order value is GHS ${avgOrderValue.toFixed(2)}.`,
                action: 'Try upselling or offering complementary products.'
            });
        }
        
        // Conversion rate insight
        if (conversionRate > 5) {
            insights.push({
                icon: 'fas fa-bullseye',
                color: '#28a745',
                title: 'Excellent Conversion Rate',
                description: `${conversionRate}% of your visitors make a purchase.`,
                action: 'Your products are resonating well with customers!'
            });
        } else {
            insights.push({
                icon: 'fas fa-search',
                color: '#fd7e14',
                title: 'Conversion Opportunity',
                description: `${conversionRate}% conversion rate has room for improvement.`,
                action: 'Improve product descriptions and add customer reviews.'
            });
        }
        
        // Customer activity insight
        const activeCustomers = this.customers ? this.customers.filter(c => c.status === 'active').length : 0;
        if (activeCustomers > 10) {
            insights.push({
                icon: 'fas fa-users',
                color: '#20c997',
                title: 'Strong Customer Base',
                description: `You have ${activeCustomers} active customers.`,
                action: 'Consider launching a loyalty program.'
            });
        } else {
            insights.push({
                icon: 'fas fa-user-plus',
                color: '#dc3545',
                title: 'Build Your Customer Base',
                description: 'Focus on attracting and retaining more customers.',
                action: 'Engage with customers and encourage repeat purchases.'
            });
        }
        
        return insights;
    }
    
    setupAnalyticsEventListeners() {
        // Time range change listeners
        const timeRangeInputs = document.querySelectorAll('input[name="revenueTimeRange"]');
        timeRangeInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                const days = e.target.value === '7d' ? 7 : e.target.value === '30d' ? 30 : 90;
                this.updateRevenueChart(days);
            });
        });
    }
    
    updateRevenueChart(days) {
        const newData = this.generateRevenueTrend(days);
        
        if (this.revenueChart) {
            this.revenueChart.data.labels = newData.labels;
            this.revenueChart.data.datasets[0].data = newData.revenue;
            this.revenueChart.data.datasets[1].data = newData.orders;
            this.revenueChart.update();
        }
    }
    
    loadAnalyticsSectionOld() {
        const section = document.getElementById('analytics-section');
        section.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4 class="mb-0">
                    <i class="fas fa-chart-bar me-2"></i>Detailed Analytics
                </h4>
                <select class="form-select" style="width: auto;">
                    <option>Last 7 days</option>
                    <option>Last 30 days</option>
                    <option>Last 3 months</option>
                </select>
            </div>
            
            <div class="row">
                <div class="col-md-8 mb-4">
                    <div class="chart-container">
                        <h5 class="mb-3">Revenue Trend</h5>
                        <canvas id="revenueChart" width="400" height="200"></canvas>
                    </div>
                </div>
                <div class="col-md-4 mb-4">
                    <div class="chart-container">
                        <h5 class="mb-3">Order Status Distribution</h5>
                        <canvas id="statusChart" width="300" height="200"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="row">
                <div class="col-md-6 mb-4">
                    <div class="chart-container">
                        <h5 class="mb-3">Top Performing Products</h5>
                        <div class="list-group list-group-flush">
                            ${this.analytics.topProducts.map((product, index) => `
                                <div class="list-group-item d-flex justify-content-between align-items-center">
                                    <div>
                                        <h6 class="mb-1">${product.name}</h6>
                                        <small class="text-muted">${product.sales} orders</small>
                                    </div>
                                    <div class="text-end">
                                        <strong>GHS ${product.revenue}</strong>
                                        <div class="progress mt-1" style="width: 100px; height: 4px;">
                                            <div class="progress-bar bg-success" style="width: ${(product.sales / Math.max(...this.analytics.topProducts.map(p => p.sales))) * 100}%"></div>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                <div class="col-md-6 mb-4">
                    <div class="chart-container">
                        <h5 class="mb-3">Performance Metrics</h5>
                        <div class="row g-3">
                            <div class="col-6">
                                <div class="text-center p-3 bg-light rounded">
                                    <h4 class="text-success">${this.analytics.monthlyGrowth}%</h4>
                                    <small>Monthly Growth</small>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="text-center p-3 bg-light rounded">
                                    <h4 class="text-primary">GHS ${Math.round(this.analytics.totalRevenue / this.analytics.totalOrders)}</h4>
                                    <small>Avg Order Value</small>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="text-center p-3 bg-light rounded">
                                    <h4 class="text-warning">${Math.round(this.analytics.totalViews / 7)}</h4>
                                    <small>Daily Views</small>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="text-center p-3 bg-light rounded">
                                    <h4 class="text-info">${Math.round((this.analytics.totalOrders / this.analytics.totalViews) * 100)}%</h4>
                                    <small>Conversion Rate</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    loadCustomersSection() {
        // Load customers if not already loaded
        if (!this.customers) {
            this.loadCustomerData();
        }
        
        this.renderCustomersOverview();
        this.renderCustomersList();
    }
    
    async loadCustomerData() {
        try {
            // Load customers from orders data
            await this.extractCustomersFromOrders();
        } catch (error) {
            console.error('Failed to load customer data:', error);
            this.loadSampleCustomers();
        }
    }
    
    async extractCustomersFromOrders() {
        // Extract unique customers from orders
        const customerMap = new Map();
        
        if (this.orders && this.orders.length > 0) {
            this.orders.forEach(order => {
                const customerId = order.customer_id || order.customer_email;
                const customerName = order.customer_name || 'Customer';
                const customerEmail = order.customer_email || '';
                
                if (!customerMap.has(customerId)) {
                    customerMap.set(customerId, {
                        id: customerId,
                        name: customerName,
                        email: customerEmail,
                        totalOrders: 0,
                        totalSpent: 0,
                        averageOrderValue: 0,
                        lastOrderDate: null,
                        status: 'active',
                        joinDate: order.created_at,
                        orders: []
                    });
                }
                
                const customer = customerMap.get(customerId);
                customer.totalOrders += 1;
                customer.totalSpent += parseFloat(order.total_amount || 0);
                customer.orders.push(order);
                
                // Update last order date
                const orderDate = new Date(order.created_at);
                if (!customer.lastOrderDate || orderDate > new Date(customer.lastOrderDate)) {
                    customer.lastOrderDate = order.created_at;
                }
            });
        }
        
        // Calculate average order values
        customerMap.forEach(customer => {
            customer.averageOrderValue = customer.totalOrders > 0 ? customer.totalSpent / customer.totalOrders : 0;
        });
        
        this.customers = Array.from(customerMap.values());
        this.filteredCustomers = [...this.customers];
    }
    
    loadSampleCustomers() {
        // Sample customers for demonstration
        this.customers = [
            {
                id: 1,
                name: 'Kwame Asante',
                email: 'kwame.asante@st.knust.edu.gh',
                totalOrders: 8,
                totalSpent: 245.50,
                averageOrderValue: 30.69,
                lastOrderDate: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
                joinDate: new Date(Date.now() - 2592000000).toISOString(), // 30 days ago
                status: 'active',
                orders: []
            },
            {
                id: 2,
                name: 'Ama Osei',
                email: 'ama.osei@st.knust.edu.gh',
                totalOrders: 5,
                totalSpent: 125.00,
                averageOrderValue: 25.00,
                lastOrderDate: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
                joinDate: new Date(Date.now() - 1814400000).toISOString(), // 21 days ago
                status: 'active',
                orders: []
            },
            {
                id: 3,
                name: 'Kofi Mensah',
                email: 'kofi.mensah@st.knust.edu.gh',
                totalOrders: 12,
                totalSpent: 380.75,
                averageOrderValue: 31.73,
                lastOrderDate: new Date(Date.now() - 604800000).toISOString(), // 7 days ago
                joinDate: new Date(Date.now() - 5184000000).toISOString(), // 60 days ago
                status: 'active',
                orders: []
            },
            {
                id: 4,
                name: 'Akua Boateng',
                email: 'akua.boateng@st.knust.edu.gh',
                totalOrders: 2,
                totalSpent: 45.00,
                averageOrderValue: 22.50,
                lastOrderDate: new Date(Date.now() - 1209600000).toISOString(), // 14 days ago
                joinDate: new Date(Date.now() - 1814400000).toISOString(), // 21 days ago
                status: 'inactive',
                orders: []
            }
        ];
        this.filteredCustomers = [...this.customers];
    }
    
    renderCustomersOverview() {
        // Calculate customer metrics
        const totalCustomers = this.customers.length;
        const activeCustomers = this.customers.filter(c => c.status === 'active').length;
        const totalRevenue = this.customers.reduce((sum, c) => sum + c.totalSpent, 0);
        const avgOrderValue = totalCustomers > 0 ? 
            this.customers.reduce((sum, c) => sum + c.averageOrderValue, 0) / totalCustomers : 0;
        
        // Update overview cards if they exist
        const overviewContainer = document.getElementById('customers-overview');
        if (overviewContainer) {
            overviewContainer.innerHTML = `
                <div class="row mb-4">
                    <div class="col-md-3 mb-3">
                        <div class="stats-card text-center">
                            <div class="stats-icon mx-auto" style="background: linear-gradient(135deg, #007bff, #0056b3);">
                                <i class="fas fa-users"></i>
                            </div>
                            <div class="stats-value">${totalCustomers}</div>
                            <div class="stats-label">Total Customers</div>
                        </div>
                    </div>
                    <div class="col-md-3 mb-3">
                        <div class="stats-card text-center">
                            <div class="stats-icon mx-auto" style="background: linear-gradient(135deg, #28a745, #20c997);">
                                <i class="fas fa-user-check"></i>
                            </div>
                            <div class="stats-value">${activeCustomers}</div>
                            <div class="stats-label">Active Customers</div>
                        </div>
                    </div>
                    <div class="col-md-3 mb-3">
                        <div class="stats-card text-center">
                            <div class="stats-icon mx-auto" style="background: linear-gradient(135deg, #ffc107, #ff9800);">
                                <i class="fas fa-dollar-sign"></i>
                            </div>
                            <div class="stats-value">GHS ${totalRevenue.toFixed(2)}</div>
                            <div class="stats-label">Customer Revenue</div>
                        </div>
                    </div>
                    <div class="col-md-3 mb-3">
                        <div class="stats-card text-center">
                            <div class="stats-icon mx-auto" style="background: linear-gradient(135deg, #6f42c1, #5a2d91);">
                                <i class="fas fa-chart-line"></i>
                            </div>
                            <div class="stats-value">GHS ${avgOrderValue.toFixed(2)}</div>
                            <div class="stats-label">Avg Order Value</div>
                        </div>
                    </div>
            </div>
        `;
        }
    }
    
    renderCustomersList() {
        const container = document.getElementById('customers-list');
        if (!container) return;
        
        const customersToShow = this.filteredCustomers || this.customers || [];
        
        if (customersToShow.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="fas fa-users fa-3x text-muted mb-3"></i>
                    <h5>No customers yet</h5>
                    <p class="text-muted">Your customers will appear here once you start getting orders.</p>
                </div>
            `;
            return;
        }
        
        // Pagination
        const itemsPerPage = 10;
        const currentPage = this.currentCustomersPage || 1;
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const pageCustomers = customersToShow.slice(startIndex, endIndex);
        
        container.innerHTML = `
            <div class="table-responsive">
                <table class="table table-hover">
                    <thead class="table-light">
                        <tr>
                            <th>Customer</th>
                            <th>Email</th>
                            <th>Orders</th>
                            <th>Total Spent</th>
                            <th>Avg Order</th>
                            <th>Last Order</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${pageCustomers.map(customer => this.renderCustomerRow(customer)).join('')}
                    </tbody>
                </table>
            </div>
        `;
        
        // Render pagination
        this.renderCustomersPagination(customersToShow.length, itemsPerPage);
    }
    
    renderCustomerRow(customer) {
        const lastOrderDate = customer.lastOrderDate ? 
            new Date(customer.lastOrderDate).toLocaleDateString() : 'Never';
        const statusBadge = customer.status === 'active' ? 
            '<span class="badge bg-success">Active</span>' : 
            '<span class="badge bg-secondary">Inactive</span>';
            
        return `
            <tr>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar-sm bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2">
                            ${customer.name.charAt(0).toUpperCase()}
                        </div>
                        <strong>${customer.name}</strong>
                    </div>
                </td>
                <td>${customer.email}</td>
                <td>${customer.totalOrders}</td>
                <td>GHS ${customer.totalSpent.toFixed(2)}</td>
                <td>GHS ${customer.averageOrderValue.toFixed(2)}</td>
                <td>${lastOrderDate}</td>
                <td>${statusBadge}</td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="viewCustomerDetails(${customer.id})" 
                                title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-outline-success" onclick="contactCustomer('${customer.email}')" 
                                title="Contact Customer">
                            <i class="fas fa-envelope"></i>
                        </button>
                        <button class="btn btn-outline-info" onclick="viewCustomerOrders(${customer.id})" 
                                title="View Orders">
                            <i class="fas fa-shopping-bag"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }
    
    renderCustomersPagination(totalItems, itemsPerPage) {
        const container = document.getElementById('customers-pagination');
        if (!container) return;
        
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        const currentPage = this.currentCustomersPage || 1;
        
        if (totalPages <= 1) {
            container.innerHTML = '';
            return;
        }
        
        let paginationHTML = '<nav><ul class="pagination justify-content-center">';
        
        // Previous button
        paginationHTML += `
            <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="sellerDashboard.goToCustomersPage(${currentPage - 1})">
                    <i class="fas fa-chevron-left"></i>
                </a>
            </li>
        `;
        
        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                paginationHTML += `
                    <li class="page-item ${i === currentPage ? 'active' : ''}">
                        <a class="page-link" href="#" onclick="sellerDashboard.goToCustomersPage(${i})">${i}</a>
                    </li>
                `;
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                paginationHTML += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
        }
        
        // Next button
        paginationHTML += `
            <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="sellerDashboard.goToCustomersPage(${currentPage + 1})">
                    <i class="fas fa-chevron-right"></i>
                </a>
            </li>
        `;
        
        paginationHTML += '</ul></nav>';
        container.innerHTML = paginationHTML;
    }
    
    goToCustomersPage(page) {
        const totalItems = (this.filteredCustomers || this.customers || []).length;
        const totalPages = Math.ceil(totalItems / 10);
        
        if (page >= 1 && page <= totalPages) {
            this.currentCustomersPage = page;
            this.renderCustomersList();
        }
    }
    
    filterCustomers(filter) {
        if (!this.customers) {
            this.filteredCustomers = [];
            this.renderCustomersList();
            return;
        }
        
        switch (filter) {
            case 'all':
                this.filteredCustomers = [...this.customers];
                break;
            case 'active':
                this.filteredCustomers = this.customers.filter(c => c.status === 'active');
                break;
            case 'inactive':
                this.filteredCustomers = this.customers.filter(c => c.status === 'inactive');
                break;
            case 'high-value':
                this.filteredCustomers = this.customers.filter(c => c.totalSpent > 100);
                break;
            case 'recent':
                this.filteredCustomers = [...this.customers].sort((a, b) => 
                    new Date(b.lastOrderDate || 0) - new Date(a.lastOrderDate || 0));
                break;
            default:
                this.filteredCustomers = [...this.customers];
        }
        
        this.currentCustomersPage = 1;
        this.renderCustomersList();
    }
    
    searchCustomers(searchTerm) {
        if (!this.customers) return;
        
        if (!searchTerm) {
            this.filteredCustomers = [...this.customers];
        } else {
            const term = searchTerm.toLowerCase();
            this.filteredCustomers = this.customers.filter(customer => 
                customer.name.toLowerCase().includes(term) ||
                customer.email.toLowerCase().includes(term)
            );
        }
        
        this.currentCustomersPage = 1;
        this.renderCustomersList();
    }
    
    loadReviewsSection() {
        // Load reviews if not already loaded
        if (!this.reviews) {
            this.loadUserReviews();
        }
        
        this.renderReviewsOverview();
        this.renderReviewsList();
    }
    
    renderReviewsOverview() {
        if (!this.reviews || this.reviews.length === 0) {
            document.getElementById('averageRating').textContent = '0.0';
            document.getElementById('totalReviews').textContent = '0 reviews';
            
            // Reset rating breakdown
            for (let i = 1; i <= 5; i++) {
                document.getElementById(`rating-${i}`).style.width = '0%';
                document.getElementById(`count-${i}`).textContent = '0';
            }
            return;
        }
        
        // Calculate average rating
        const totalRating = this.reviews.reduce((sum, r) => sum + r.rating, 0);
        const avgRating = totalRating / this.reviews.length;
        
        document.getElementById('averageRating').textContent = avgRating.toFixed(1);
        document.getElementById('totalReviews').textContent = `${this.reviews.length} review${this.reviews.length !== 1 ? 's' : ''}`;
        
        // Calculate rating breakdown
        const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        this.reviews.forEach(review => {
            ratingCounts[review.rating]++;
        });
        
        // Update progress bars
        for (let i = 1; i <= 5; i++) {
            const count = ratingCounts[i];
            const percentage = this.reviews.length > 0 ? (count / this.reviews.length) * 100 : 0;
            document.getElementById(`rating-${i}`).style.width = `${percentage}%`;
            document.getElementById(`count-${i}`).textContent = count.toString();
        }
    }
    
    renderReviewsList() {
        const container = document.getElementById('reviewsList');
        const reviewsToShow = this.filteredReviews || this.reviews || [];
        
        if (reviewsToShow.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="fas fa-star fa-3x text-muted mb-3"></i>
                    <h5>No reviews yet</h5>
                    <p class="text-muted">Your customer reviews will appear here once you start getting them.</p>
            </div>
        `;
            document.getElementById('reviewsCount').textContent = 'No reviews';
            return;
        }
        
        // Pagination
        const itemsPerPage = 5;
        const currentPage = this.currentReviewsPage || 1;
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const pageReviews = reviewsToShow.slice(startIndex, endIndex);
        
        container.innerHTML = pageReviews.map(review => this.renderReviewCard(review)).join('');
        
        // Update count
        document.getElementById('reviewsCount').textContent = 
            `Showing ${startIndex + 1}-${Math.min(endIndex, reviewsToShow.length)} of ${reviewsToShow.length} reviews`;
        
        // Render pagination
        this.renderReviewsPagination(reviewsToShow.length, itemsPerPage);
    }
    
    renderReviewCard(review) {
        const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        const date = new Date(review.created_at).toLocaleDateString();
        
        return `
            <div class="border-bottom pb-3 mb-3">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <div class="d-flex align-items-center mb-1">
                            <span class="text-warning me-2" style="font-size: 1.1rem;">${stars}</span>
                            <strong>${review.customer_name}</strong>
                        </div>
                        <small class="text-muted">${review.product_name} • ${date}</small>
                    </div>
                    <div class="text-end">
                        <span class="badge bg-light text-dark">
                            <i class="fas fa-thumbs-up me-1"></i>${review.helpful_count || 0}
                        </span>
                    </div>
                </div>
                <p class="mb-2">${review.comment}</p>
                <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-outline-success" onclick="replyToReview(${review.id})">
                        <i class="fas fa-reply me-1"></i>Reply
                    </button>
                    <button class="btn btn-sm btn-outline-info" onclick="markReviewHelpful(${review.id})">
                        <i class="fas fa-thumbs-up me-1"></i>Helpful
                    </button>
                </div>
            </div>
        `;
    }
    
    renderReviewsPagination(totalItems, itemsPerPage) {
        const container = document.getElementById('reviewsPagination');
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        const currentPage = this.currentReviewsPage || 1;
        
        if (totalPages <= 1) {
            container.innerHTML = '';
            return;
        }
        
        let paginationHTML = '<nav><ul class="pagination pagination-sm justify-content-center">';
        
        // Previous button
        paginationHTML += `
            <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="sellerDashboard.goToReviewsPage(${currentPage - 1})">
                    <i class="fas fa-chevron-left"></i>
                </a>
            </li>
        `;
        
        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                paginationHTML += `
                    <li class="page-item ${i === currentPage ? 'active' : ''}">
                        <a class="page-link" href="#" onclick="sellerDashboard.goToReviewsPage(${i})">${i}</a>
                    </li>
                `;
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                paginationHTML += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
        }
        
        // Next button
        paginationHTML += `
            <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="sellerDashboard.goToReviewsPage(${currentPage + 1})">
                    <i class="fas fa-chevron-right"></i>
                </a>
            </li>
        `;
        
        paginationHTML += '</ul></nav>';
        container.innerHTML = paginationHTML;
    }
    
    goToReviewsPage(page) {
        const totalItems = (this.filteredReviews || this.reviews || []).length;
        const totalPages = Math.ceil(totalItems / 5);
        
        if (page >= 1 && page <= totalPages) {
            this.currentReviewsPage = page;
            this.renderReviewsList();
        }
    }
    
    filterReviews() {
        const filter = document.getElementById('reviewsFilter').value;
        
        if (!this.reviews) {
            this.filteredReviews = [];
            this.renderReviewsList();
            return;
        }
        
        switch (filter) {
            case 'all':
                this.filteredReviews = [...this.reviews];
                break;
            case '5':
            case '4':
            case '3':
            case '2':
            case '1':
                this.filteredReviews = this.reviews.filter(r => r.rating === parseInt(filter));
                break;
            case 'recent':
                this.filteredReviews = [...this.reviews].sort((a, b) => 
                    new Date(b.created_at) - new Date(a.created_at));
                break;
            case 'helpful':
                this.filteredReviews = [...this.reviews].sort((a, b) => 
                    (b.helpful_count || 0) - (a.helpful_count || 0));
                break;
            default:
                this.filteredReviews = [...this.reviews];
        }
        
        this.currentReviewsPage = 1;
        this.renderReviewsList();
    }
    
    loadSettingsSection() {
        // Load current business settings if available
        this.loadBusinessSettings();
        this.setupSettingsForms();
    }
    
    async loadBusinessSettings() {
        try {
            // Load business settings from backend or localStorage
            const settings = this.getStoredSettings();
            this.populateSettingsForms(settings);
        } catch (error) {
            console.error('Failed to load business settings:', error);
        }
    }
    
    getStoredSettings() {
        // Get settings from localStorage or use defaults
        const stored = localStorage.getItem('businessSettings');
        const defaults = {
            businessInfo: {
                name: '',
                category: '',
                description: '',
                location: '',
                phone: '',
                hours: '',
                deliveryOptions: 'pickup',
                logo: ''
            },
            payment: {
                momoProvider: '',
                momoNumber: '',
                momoName: '',
                bankName: '',
                accountNumber: '',
                accountName: '',
                acceptCash: true,
                requirePaymentBeforeDelivery: false
            },
            notifications: {
                emailNewOrders: true,
                smsNewOrders: false,
                emailOrderUpdates: true,
                emailNewReviews: true,
                emailLowRatings: false,
                emailTips: false,
                emailPromotions: false,
                quietHoursStart: '22:00',
                quietHoursEnd: '07:00'
            },
            security: {
                twoFactorAuth: false,
                loginNotifications: true
            }
        };
        
        return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
    }
    
    populateSettingsForms(settings) {
        // Business Info
        const businessInfo = settings.businessInfo || {};
        document.getElementById('businessName').value = businessInfo.name || '';
        document.getElementById('businessCategory').value = businessInfo.category || '';
        document.getElementById('businessDescription').value = businessInfo.description || '';
        document.getElementById('businessLocation').value = businessInfo.location || '';
        document.getElementById('businessPhone').value = businessInfo.phone || '';
        document.getElementById('businessHours').value = businessInfo.hours || '';
        document.getElementById('deliveryOptions').value = businessInfo.deliveryOptions || 'pickup';
        
        // Payment Settings
        const payment = settings.payment || {};
        document.getElementById('momoProvider').value = payment.momoProvider || '';
        document.getElementById('momoNumber').value = payment.momoNumber || '';
        document.getElementById('momoName').value = payment.momoName || '';
        document.getElementById('bankName').value = payment.bankName || '';
        document.getElementById('accountNumber').value = payment.accountNumber || '';
        document.getElementById('accountName').value = payment.accountName || '';
        document.getElementById('acceptCash').checked = payment.acceptCash !== false;
        document.getElementById('requirePaymentBeforeDelivery').checked = payment.requirePaymentBeforeDelivery || false;
        
        // Notification Settings
        const notifications = settings.notifications || {};
        document.getElementById('emailNewOrders').checked = notifications.emailNewOrders !== false;
        document.getElementById('smsNewOrders').checked = notifications.smsNewOrders || false;
        document.getElementById('emailOrderUpdates').checked = notifications.emailOrderUpdates !== false;
        document.getElementById('emailNewReviews').checked = notifications.emailNewReviews !== false;
        document.getElementById('emailLowRatings').checked = notifications.emailLowRatings || false;
        document.getElementById('emailTips').checked = notifications.emailTips || false;
        document.getElementById('emailPromotions').checked = notifications.emailPromotions || false;
        document.getElementById('quietHoursStart').value = notifications.quietHoursStart || '22:00';
        document.getElementById('quietHoursEnd').value = notifications.quietHoursEnd || '07:00';
        
        // Security Settings
        const security = settings.security || {};
        document.getElementById('twoFactorAuth').checked = security.twoFactorAuth || false;
        document.getElementById('loginNotifications').checked = security.loginNotifications !== false;
    }
    
    setupSettingsForms() {
        // Business Info Form
        document.getElementById('businessInfoForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveBusinessInfo();
        });
        
        // Payment Settings Form
        document.getElementById('paymentSettingsForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.savePaymentSettings();
        });
        
        // Notification Settings Form
        document.getElementById('notificationSettingsForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveNotificationSettings();
        });
        
        // Change Password Form
        document.getElementById('changePasswordForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.changePassword();
        });
    }
    
    async saveBusinessInfo() {
        try {
            const businessInfo = {
                name: document.getElementById('businessName').value,
                category: document.getElementById('businessCategory').value,
                description: document.getElementById('businessDescription').value,
                location: document.getElementById('businessLocation').value,
                phone: document.getElementById('businessPhone').value,
                hours: document.getElementById('businessHours').value,
                deliveryOptions: document.getElementById('deliveryOptions').value
            };
            
            // Validate required fields
            if (!businessInfo.name || !businessInfo.category || !businessInfo.location) {
                throw new Error('Please fill in all required fields');
            }
            
            // Save to backend if business exists, otherwise save locally
            if (this.userBusinesses && this.userBusinesses.length > 0) {
                await this.updateBusinessInBackend(businessInfo);
            } else {
                this.saveSettingsLocally('businessInfo', businessInfo);
            }
            
            this.showSuccess('Business information saved successfully!');
            
        } catch (error) {
            console.error('Save business info error:', error);
            this.showError(error.message || 'Failed to save business information');
        }
    }
    
    async updateBusinessInBackend(businessInfo) {
        const businessId = this.userBusinesses[0].id;
        
        const response = await fetch(`/api/businesses/${businessId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.token}`
            },
            credentials: 'include',
            body: JSON.stringify({
                name: businessInfo.name,
                description: businessInfo.description,
                category: businessInfo.category,
                location: businessInfo.location,
                phone: businessInfo.phone,
                operating_hours: businessInfo.hours,
                delivery_options: businessInfo.deliveryOptions
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to update business');
        }
        
        // Update local business data
        this.userBusinesses[0] = { ...this.userBusinesses[0], ...businessInfo };
    }
    
    savePaymentSettings() {
        const paymentSettings = {
            momoProvider: document.getElementById('momoProvider').value,
            momoNumber: document.getElementById('momoNumber').value,
            momoName: document.getElementById('momoName').value,
            bankName: document.getElementById('bankName').value,
            accountNumber: document.getElementById('accountNumber').value,
            accountName: document.getElementById('accountName').value,
            acceptCash: document.getElementById('acceptCash').checked,
            requirePaymentBeforeDelivery: document.getElementById('requirePaymentBeforeDelivery').checked
        };
        
        this.saveSettingsLocally('payment', paymentSettings);
        this.showSuccess('Payment settings saved successfully!');
    }
    
    saveNotificationSettings() {
        const notificationSettings = {
            emailNewOrders: document.getElementById('emailNewOrders').checked,
            smsNewOrders: document.getElementById('smsNewOrders').checked,
            emailOrderUpdates: document.getElementById('emailOrderUpdates').checked,
            emailNewReviews: document.getElementById('emailNewReviews').checked,
            emailLowRatings: document.getElementById('emailLowRatings').checked,
            emailTips: document.getElementById('emailTips').checked,
            emailPromotions: document.getElementById('emailPromotions').checked,
            quietHoursStart: document.getElementById('quietHoursStart').value,
            quietHoursEnd: document.getElementById('quietHoursEnd').value
        };
        
        this.saveSettingsLocally('notifications', notificationSettings);
        this.showSuccess('Notification settings saved successfully!');
    }
    
    async changePassword() {
        try {
            const currentPassword = document.getElementById('currentPassword').value;
            const newPassword = document.getElementById('newPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            if (!currentPassword || !newPassword || !confirmPassword) {
                throw new Error('All password fields are required');
            }
            
            if (newPassword !== confirmPassword) {
                throw new Error('New passwords do not match');
            }
            
            if (newPassword.length < 6) {
                throw new Error('New password must be at least 6 characters long');
            }
            
            // Call backend API to change password
            const response = await fetch('/api/auth/change-password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                credentials: 'include',
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                    confirmPassword
                })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                this.showSuccess('Password changed successfully!');
                document.getElementById('changePasswordForm').reset();
            } else {
                throw new Error(data.error || 'Failed to change password');
            }
            
        } catch (error) {
            console.error('Change password error:', error);
            this.showError(error.message || 'Failed to change password');
        }
    }
    
    saveSettingsLocally(section, settings) {
        const currentSettings = this.getStoredSettings();
        currentSettings[section] = settings;
        localStorage.setItem('businessSettings', JSON.stringify(currentSettings));
    }
    
    updateCharts() {
        if (this.salesChart) {
            this.salesChart.data.datasets[0].data = this.analytics.salesData.data;
            this.salesChart.update();
        }
        
        if (this.productsChart) {
            const productSales = this.analytics.topProducts.map(p => p.sales);
            this.productsChart.data.datasets[0].data = productSales;
            this.productsChart.update();
        }
    }
    
    // Utility methods for showing messages
    showSuccess(message) {
        this.showAlert(message, 'success');
    }
    
    showError(message) {
        this.showAlert(message, 'danger');
    }
    
    showInfo(message) {
        this.showAlert(message, 'info');
    }
    
    showAlert(message, type = 'info') {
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
    }
    
    // Backend Data Loading Methods
    async loadUserBusinesses() {
        try {
            const response = await fetch('/api/businesses', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                },
                credentials: 'include'
            });
            
            if (response.ok) {
                const businesses = await response.json();
                this.userBusinesses = businesses.filter(b => b.owner_id === this.currentUser.id);
                console.log('✅ Loaded businesses from database:', this.userBusinesses.length);
            } else {
                throw new Error('Database not available');
            }
        } catch (error) {
            console.log('📊 Database connection failed, using mock businesses for seller');
            
            // Use mock data if available
            if (window.mockDataService) {
                const allBusinesses = window.mockDataService.getAllBusinesses();
                
                // Simulate current user owning some businesses (user IDs 1, 2, 3)
                const currentUserId = this.currentUser?.id || 1; // Default to user 1 for demo
                this.userBusinesses = allBusinesses.filter(b => [1, 2, 3].includes(b.owner_id));
                console.log('✅ Loaded mock businesses for seller:', this.userBusinesses.length);
            } else {
                this.userBusinesses = [];
            }
        }
    }
    
    async loadUserProducts() {
        try {
            const response = await fetch('/api/products', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                },
                credentials: 'include'
            });
            
            if (response.ok) {
                const allProducts = await response.json();
                // Filter products that belong to user's businesses
                const userBusinessIds = this.userBusinesses.map(b => b.id);
                this.products = allProducts.filter(p => userBusinessIds.includes(p.business_id));
                console.log('✅ Loaded products from database:', this.products.length);
            } else {
                throw new Error('Database not available');
            }
        } catch (error) {
            console.log('📊 Database connection failed, using mock data for seller');
            
            // Use mock data if available
            if (window.mockDataService) {
                const allProducts = window.mockDataService.getAllProducts();
                
                // Get current user's businesses (simulate user having business IDs 1, 7, 10)
                const userBusinessIds = this.userBusinesses.length > 0 
                    ? this.userBusinesses.map(b => b.id)
                    : [1, 7, 10]; // Default to some businesses for demo
                
                this.products = allProducts.filter(p => userBusinessIds.includes(p.business_id));
                console.log('✅ Loaded mock products for seller:', this.products.length);
            } else {
                this.products = [];
            }
        }
    }
    
    async loadUserOrders() {
        try {
            const response = await fetch('/api/orders', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                },
                credentials: 'include'
            });
            
            if (response.ok) {
                const allOrders = await response.json();
                // Filter orders for user's businesses
                const userBusinessIds = this.userBusinesses.map(b => b.id);
                this.orders = allOrders.filter(o => userBusinessIds.includes(o.business_id));
            } else {
                this.orders = [];
            }
        } catch (error) {
            console.error('Failed to load orders:', error);
            this.orders = [];
        }
    }
    
    generateAnalyticsFromData() {
        // Calculate real analytics from backend data
        const totalRevenue = this.orders
            .filter(o => o.status === 'completed')
            .reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);
            
        const totalOrders = this.orders.length;
        const totalViews = this.userBusinesses.reduce((sum, b) => sum + (b.view_count || 0), 0);
        
        // Calculate average rating from businesses
        const ratingsSum = this.userBusinesses.reduce((sum, b) => sum + parseFloat(b.average_rating || 0), 0);
        const avgRating = this.userBusinesses.length > 0 ? ratingsSum / this.userBusinesses.length : 0;
        
        // Generate recent sales data (last 7 days)
        const salesData = this.generateRecentSalesData();
        
        // Get top products
        const topProducts = this.products
            .map(p => ({
                name: p.name,
                sales: this.orders.filter(o => 
                    o.order_items && o.order_items.some(item => item.product_id === p.id)
                ).length,
                revenue: this.orders
                    .filter(o => o.order_items && o.order_items.some(item => item.product_id === p.id))
                    .reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0)
            }))
            .sort((a, b) => b.sales - a.sales)
            .slice(0, 5);
            
        this.analytics = {
            totalRevenue,
            totalOrders,
            totalViews,
            averageRating: avgRating,
            monthlyGrowth: Math.floor(Math.random() * 30) + 5, // TODO: Calculate real growth
            salesData,
            topProducts,
            recentOrders: this.orders.slice(0, 10).map(o => ({
                id: `#ORD${o.id}`,
                customer: o.customer_name || 'Customer',
                product: o.product_name || 'Product',
                amount: parseFloat(o.total_amount || 0),
                status: o.status,
                date: new Date(o.created_at).toLocaleDateString()
            }))
        };
    }
    
    async loadUserReviews() {
        try {
            // Load reviews for user's businesses
            const userBusinessIds = this.userBusinesses.map(b => b.id);
            const allReviews = [];
            
            for (const businessId of userBusinessIds) {
                const response = await fetch(`/api/businesses/${businessId}/reviews`, {
                    headers: {
                        'Authorization': `Bearer ${this.token}`
                    },
                    credentials: 'include'
                });
                
                if (response.ok) {
                    const businessReviews = await response.json();
                    allReviews.push(...businessReviews);
                }
            }
            
            this.reviews = allReviews;
            this.filteredReviews = [...allReviews];
        } catch (error) {
            console.error('Failed to load reviews:', error);
            // Use sample reviews for demonstration
            this.loadSampleReviews();
        }
    }
    
    loadSampleReviews() {
        // Sample reviews for demonstration
        this.reviews = [
            {
                id: 1,
                rating: 5,
                comment: 'Excellent service! The jollof rice was amazing and delivered on time.',
                customer_name: 'Kwame A.',
                product_name: 'Jollof Rice & Chicken',
                business_name: 'Los Barbados',
                created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
                helpful_count: 3
            },
            {
                id: 2,
                rating: 4,
                comment: 'Good quality laptop repair. Professional service but took a bit longer than expected.',
                customer_name: 'Ama S.',
                product_name: 'Laptop Screen Repair',
                business_name: 'Ayeduase Tech Solutions',
                created_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
                helpful_count: 1
            },
            {
                id: 3,
                rating: 5,
                comment: 'Love this vintage jacket! Exactly as described and great price.',
                customer_name: 'Kofi M.',
                product_name: 'Vintage Denim Jacket',
                business_name: "Kwaku's Thrift Collections",
                created_at: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
                helpful_count: 2
            }
        ];
        this.filteredReviews = [...this.reviews];
    }
    
    generateRecentSalesData() {
        const data = [];
        const labels = [];
        const today = new Date();
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            
            // Calculate actual sales for this day
            const dayOrders = this.orders.filter(o => {
                const orderDate = new Date(o.created_at);
                return orderDate.toDateString() === date.toDateString() && o.status === 'completed';
            });
            
            const dayRevenue = dayOrders.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0);
            data.push(dayRevenue);
        }
        
        return { labels, data };
    }

    // Product Management Methods
    loadProducts() {
        // This method is now replaced by loadUserProducts() but kept for compatibility
        return this.products || [];
    }
    
    saveProducts() {
        localStorage.setItem('sellerProducts', JSON.stringify(this.products));
    }
    
    showAddProductModal() {
        const modal = new bootstrap.Modal(document.getElementById('addProductModal'));
        modal.show();
        
        // Clear form
        document.getElementById('addProductForm').reset();
        document.getElementById('productAvailable').checked = true;
        document.getElementById('productStock').value = 1;
    }
    
    showEditProductModal(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;
        
        // Populate form with product data
        document.getElementById('editProductId').value = product.id;
        document.getElementById('editProductName').value = product.name;
        document.getElementById('editProductPrice').value = product.price;
        document.getElementById('editProductCategory').value = product.category;
        document.getElementById('editProductStock').value = product.stock || 1;
        document.getElementById('editProductDescription').value = product.description || '';
        document.getElementById('editProductAvailable').checked = product.available !== false;
        document.getElementById('editProductFeatured').checked = product.featured === true;
        
        const modal = new bootstrap.Modal(document.getElementById('editProductModal'));
        modal.show();
    }
    
    generateProductId() {
        return 'prod_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    async addProduct(productData) {
        try {
            // First, check if user has a business
            if (!this.userBusinesses || this.userBusinesses.length === 0) {
                this.showError('You need to register a business first before adding products.');
                return false;
            }
            
            // Use the first business (or let user select in future)
            const businessId = this.userBusinesses[0].id;
            
            const apiData = {
                name: productData.name,
                description: productData.description || '',
                price: parseFloat(productData.price),
                business_id: businessId,
                category: productData.category,
                stock_quantity: parseInt(productData.stock) || 0,
                is_available: productData.available !== false
            };
            
            const response = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                credentials: 'include',
                body: JSON.stringify(apiData)
            });
            
            if (response.ok) {
                const newProduct = await response.json();
                
                // Add to local products array
                this.products.push(newProduct);
                
                this.showSuccess('Product added successfully!');
                
                // Refresh products section if visible
                if (document.getElementById('products-section').classList.contains('d-none') === false) {
                    this.loadProductsSection();
                }
                
                return newProduct;
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to add product');
            }
        } catch (error) {
            console.error('Add product error:', error);
            this.showError(error.message || 'Failed to add product. Please try again.');
            return false;
        }
    }
    
    async updateProduct(productId, productData) {
        try {
            const apiData = {
                name: productData.name,
                description: productData.description || '',
                price: parseFloat(productData.price),
                category: productData.category,
                stock_quantity: parseInt(productData.stock) || 0,
                is_available: productData.available !== false
            };
            
            const response = await fetch(`/api/products/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                credentials: 'include',
                body: JSON.stringify(apiData)
            });
            
            if (response.ok) {
                const updatedProduct = await response.json();
                
                // Update local products array
                const index = this.products.findIndex(p => p.id == productId);
                if (index !== -1) {
                    this.products[index] = updatedProduct;
                }
                
                this.showSuccess('Product updated successfully!');
                
                // Refresh products section if visible
                if (document.getElementById('products-section').classList.contains('d-none') === false) {
                    this.loadProductsSection();
                }
                
                return true;
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to update product');
            }
        } catch (error) {
            console.error('Update product error:', error);
            this.showError(error.message || 'Failed to update product. Please try again.');
            return false;
        }
    }
    
    async deleteProduct(productId) {
        if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
            return false;
        }
        
        try {
            const response = await fetch(`/api/products/${productId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                },
                credentials: 'include'
            });
            
            if (response.ok) {
                // Remove from local products array
                const index = this.products.findIndex(p => p.id == productId);
                if (index !== -1) {
                    this.products.splice(index, 1);
                }
                
                this.showSuccess('Product deleted successfully!');
                
                // Refresh products section if visible
                if (document.getElementById('products-section').classList.contains('d-none') === false) {
                    this.loadProductsSection();
                }
                
                return true;
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to delete product');
            }
        } catch (error) {
            console.error('Delete product error:', error);
            this.showError(error.message || 'Failed to delete product. Please try again.');
            return false;
        }
    }

    markLowStockForRestock() {
        const lowStock = (this.products || []).filter(p => (p.stock_quantity || p.stock || 0) <= 3);
        if (!lowStock.length) { this.showInfo('No low-stock items found.'); return; }
        try {
            const key = 'seller_restock_queue';
            const existing = JSON.parse(localStorage.getItem(key) || '[]');
            const merged = lowStock.map(p => ({ id: p.id, name: p.name, qty: p.stock_quantity || p.stock || 0, businessId: p.business_id }));
            const map = new Map(existing.map(x => [String(x.id), x]));
            merged.forEach(m => map.set(String(m.id), m));
            localStorage.setItem(key, JSON.stringify(Array.from(map.values())));
            this.showSuccess('Low-stock items added to restock queue.');
        } catch (_) { this.showError('Failed to mark items for restock.'); }
    }

    createTopProductPromo() {
        const top = (this.analyticsData?.topProducts || []).slice(0, 3);
        if (!top.length) { this.showInfo('No top products available for promotion yet.'); return; }
        try {
            const key = 'seller_promotions';
            const existing = JSON.parse(localStorage.getItem(key) || '[]');
            const promo = {
                id: 'promo_' + Date.now(),
                createdAt: new Date().toISOString(),
                discount: 10,
                products: top.map(t => t.name),
                status: 'draft'
            };
            existing.unshift(promo);
            localStorage.setItem(key, JSON.stringify(existing));
            this.showSuccess('Draft promotion created for your top products.');
        } catch (_) { this.showError('Failed to create promotion.'); }
    }
}

// Global functions for product management
window.saveProduct = async function() {
    const form = document.getElementById('addProductForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const productData = {
        name: document.getElementById('productName').value,
        price: parseFloat(document.getElementById('productPrice').value),
        category: document.getElementById('productCategory').value,
        stock: parseInt(document.getElementById('productStock').value) || 1,
        description: document.getElementById('productDescription').value,
        available: document.getElementById('productAvailable').checked,
        featured: document.getElementById('productFeatured').checked
    };
    
    if (window.sellerDashboard) {
        const success = await window.sellerDashboard.addProduct(productData);
        
        if (success) {
            // Close modal only on success
            const modal = bootstrap.Modal.getInstance(document.getElementById('addProductModal'));
            modal.hide();
        }
    }
};

window.updateProduct = async function() {
    const form = document.getElementById('editProductForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const productId = document.getElementById('editProductId').value;
    const productData = {
        name: document.getElementById('editProductName').value,
        price: parseFloat(document.getElementById('editProductPrice').value),
        category: document.getElementById('editProductCategory').value,
        stock: parseInt(document.getElementById('editProductStock').value) || 1,
        description: document.getElementById('editProductDescription').value,
        available: document.getElementById('editProductAvailable').checked,
        featured: document.getElementById('editProductFeatured').checked
    };
    
    if (window.sellerDashboard) {
        const success = await window.sellerDashboard.updateProduct(productId, productData);
        
        if (success) {
            // Close modal only on success
            const modal = bootstrap.Modal.getInstance(document.getElementById('editProductModal'));
            modal.hide();
        }
    }
};

// Global functions for quick actions
window.addNewProduct = function() {
    if (window.sellerDashboard) {
        window.sellerDashboard.showAddProductModal();
    } else {
        window.showRegisterModal();
    }
};

window.showProfile = function() {
    if (window.authManager && window.authManager.showProfileModal) {
        window.authManager.showProfileModal();
    }
};

window.logout = function() {
    if (window.authManager && window.authManager.logout) {
        window.authManager.logout();
    } else {
        localStorage.removeItem('token');
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
};

// Global functions for reviews management
window.filterReviews = function() {
    if (window.sellerDashboard) {
        window.sellerDashboard.filterReviews();
    }
};

window.exportReviews = function() {
    if (window.sellerDashboard) {
        const reviews = window.sellerDashboard.reviews || [];
        if (reviews.length === 0) {
            showAlert('No reviews to export', 'info');
            return;
        }
        
        // Create CSV content
        const csvContent = [
            ['Date', 'Rating', 'Customer', 'Product', 'Comment', 'Helpful Count'].join(','),
            ...reviews.map(review => [
                new Date(review.created_at).toLocaleDateString(),
                review.rating,
                `"${review.customer_name}"`,
                `"${review.product_name}"`,
                `"${review.comment.replace(/"/g, '""')}"`,
                review.helpful_count || 0
            ].join(','))
        ].join('\n');
        
        // Download CSV
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reviews-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showAlert('Reviews exported successfully!', 'success');
    }
};

window.replyToReview = function(reviewId) {
    // TODO: Implement review reply functionality
    showAlert('Review reply functionality coming soon!', 'info');
};

window.markReviewHelpful = function(reviewId) {
    // TODO: Implement mark review as helpful functionality
    showAlert('Mark as helpful functionality coming soon!', 'info');
};

// Global functions for settings management
window.resetBusinessForm = function() {
    if (confirm('Are you sure you want to reset the business information form?')) {
        document.getElementById('businessInfoForm').reset();
        if (window.sellerDashboard) {
            window.sellerDashboard.loadBusinessSettings();
        }
    }
};

window.resetPaymentForm = function() {
    if (confirm('Are you sure you want to reset the payment settings form?')) {
        document.getElementById('paymentSettingsForm').reset();
        if (window.sellerDashboard) {
            window.sellerDashboard.loadBusinessSettings();
        }
    }
};

window.resetNotificationForm = function() {
    if (confirm('Are you sure you want to reset the notification settings form?')) {
        document.getElementById('notificationSettingsForm').reset();
        if (window.sellerDashboard) {
            window.sellerDashboard.loadBusinessSettings();
        }
    }
};

window.viewLoginHistory = function() {
    // TODO: Implement login history functionality
    showAlert('Login history feature coming soon!', 'info');
};

window.deactivateAccount = function() {
    if (confirm('Are you sure you want to deactivate your account? This will temporarily disable your business listings.')) {
        if (confirm('This action will make your business invisible to customers. Continue?')) {
            // TODO: Implement account deactivation
            showAlert('Account deactivation feature coming soon!', 'warning');
        }
    }
};

window.deleteAccount = function() {
    const confirmation = prompt('This will permanently delete your account and all data. Type "DELETE" to confirm:');
    if (confirmation === 'DELETE') {
        if (confirm('This action cannot be undone. Are you absolutely sure?')) {
            // TODO: Implement account deletion
            showAlert('Account deletion feature coming soon! Please contact support for account deletion.', 'danger');
        }
    } else if (confirmation !== null) {
        showAlert('Account deletion cancelled - confirmation text did not match.', 'info');
    }
};

// Global functions for customer management
window.searchCustomers = function(searchTerm) {
    if (window.sellerDashboard) {
        window.sellerDashboard.searchCustomers(searchTerm);
    }
};

window.filterCustomers = function(filter) {
    if (window.sellerDashboard) {
        window.sellerDashboard.filterCustomers(filter);
    }
};

window.exportCustomers = function() {
    if (window.sellerDashboard) {
        const customers = window.sellerDashboard.customers || [];
        if (customers.length === 0) {
            showAlert('No customers to export', 'info');
            return;
        }
        
        // Create CSV content
        const csvContent = [
            ['Name', 'Email', 'Total Orders', 'Total Spent', 'Average Order Value', 'Last Order Date', 'Status', 'Join Date'].join(','),
            ...customers.map(customer => [
                `"${customer.name}"`,
                `"${customer.email}"`,
                customer.totalOrders,
                customer.totalSpent.toFixed(2),
                customer.averageOrderValue.toFixed(2),
                customer.lastOrderDate ? new Date(customer.lastOrderDate).toLocaleDateString() : 'Never',
                customer.status,
                customer.joinDate ? new Date(customer.joinDate).toLocaleDateString() : 'Unknown'
            ].join(','))
        ].join('\n');
        
        // Download CSV
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `customers-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showAlert('Customer list exported successfully!', 'success');
    }
};

window.refreshCustomers = function() {
    if (window.sellerDashboard) {
        window.sellerDashboard.loadCustomerData().then(() => {
            window.sellerDashboard.renderCustomersOverview();
            window.sellerDashboard.renderCustomersList();
            showAlert('Customer data refreshed!', 'success');
        });
    }
};

window.viewCustomerDetails = function(customerId) {
    if (window.sellerDashboard) {
        const customer = window.sellerDashboard.customers.find(c => c.id == customerId);
        if (customer) {
            showAlert(`
                Customer: ${customer.name}
                Email: ${customer.email}
                Total Orders: ${customer.totalOrders}
                Total Spent: GHS ${customer.totalSpent.toFixed(2)}
                Average Order: GHS ${customer.averageOrderValue.toFixed(2)}
                Status: ${customer.status}
                
                Detailed customer profile coming soon!
            `, 'info');
        }
    }
};

window.contactCustomer = function(email) {
    if (email) {
        // Open default email client
        window.location.href = `mailto:${email}?subject=Message from KNUST Enterprise Hub`;
    } else {
        showAlert('No email address available for this customer', 'warning');
    }
};

window.viewCustomerOrders = function(customerId) {
    if (window.sellerDashboard) {
        const customer = window.sellerDashboard.customers.find(c => c.id == customerId);
        if (customer && customer.orders && customer.orders.length > 0) {
            const ordersList = customer.orders.map(o => 
                `Order #${o.id}: GHS ${parseFloat(o.total_amount || 0).toFixed(2)} (${o.status})`
            ).join('\n');
            
            showAlert(`
                Orders for ${customer.name}:
                
                ${ordersList}
                
                Detailed order history coming soon!
            `, 'info');
        } else {
            showAlert(`No orders found for ${customer ? customer.name : 'this customer'}`, 'info');
        }
    }
};

// Business verification functionality
window.showBusinessVerification = function() {
    // Check if user has any businesses
    if (!window.sellerDashboard || !window.sellerDashboard.businessData || Object.keys(window.sellerDashboard.businessData).length === 0) {
        showAlert('You need to register a business first before verifying it.', 'warning');
        return;
    }
    
    // Get the first business (assuming user has one business for now)
    const businessId = Object.keys(window.sellerDashboard.businessData)[0];
    const business = window.sellerDashboard.businessData[businessId];
    
    if (!business) {
        showAlert('No business found. Please register a business first.', 'warning');
        return;
    }
    
    // Check if business is already verified
    if (business.is_verified) {
        showAlert('This business is already verified!', 'success');
        return;
    }
    
    // Check if there's already a pending verification
    checkBusinessVerificationStatus(businessId);
};

async function checkBusinessVerificationStatus(businessId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/users/business-verifications/${businessId}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        });
        
        if (response.ok) {
            const verifications = await response.json();
            const pendingVerification = verifications.find(v => v.status === 'pending');
            
            if (pendingVerification) {
                showAlert('You already have a verification request pending. Please wait for admin approval.', 'info');
                return;
            }
        }
        
        // If no pending verification, show the verification modal
        showBusinessVerificationModal(businessId);
        
    } catch (error) {
        console.error('Error checking verification status:', error);
        // If error, still show the modal (user can try to submit)
        showBusinessVerificationModal(businessId);
    }
}

function showBusinessVerificationModal(businessId) {
    // Remove existing modal
    const existingModal = document.getElementById('businessVerificationModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modalHTML = `
        <div class="modal fade" id="businessVerificationModal" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header bg-warning text-dark">
                        <h5 class="modal-title">
                            <i class="fas fa-shield-check me-2"></i>Business Verification
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="alert alert-info">
                            <i class="fas fa-info-circle me-2"></i>
                            <strong>Business Verification Required</strong><br>
                            To ensure trust and safety in our marketplace, please upload verification documents for your business.
                        </div>
                        
                        <div class="row">
                            <div class="col-md-6">
                                <h6 class="text-warning">
                                    <i class="fas fa-file-alt me-2"></i>Step 1: Upload Business Documents
                                </h6>
                                <div class="upload-area border-2 border-dashed border-warning rounded p-4 text-center mb-3" 
                                     onclick="document.getElementById('businessDocUpload').click()" 
                                     style="cursor: pointer; min-height: 200px; display: flex; flex-direction: column; justify-content: center;">
                                    <i class="fas fa-cloud-upload-alt fa-3x text-warning mb-3"></i>
                                    <p class="mb-2"><strong>Upload Business Documents</strong></p>
                                    <small class="text-muted">Business registration, permits, licenses<br>JPG, PNG, PDF up to 5MB</small>
                                    <input type="file" id="businessDocUpload" accept="image/*,.pdf" style="display: none;" onchange="previewBusinessDoc(this)">
                                </div>
                                <div id="businessDocPreview" style="display: none;">
                                    <img id="businessDocImage" class="img-fluid rounded border" style="max-height: 200px;">
                                </div>
                            </div>
                            <div class="col-md-6">
                                <h6 class="text-warning">
                                    <i class="fas fa-camera me-2"></i>Step 2: Upload Business Photos
                                </h6>
                                <div class="upload-area border-2 border-dashed border-warning rounded p-4 text-center mb-3" 
                                     onclick="document.getElementById('businessPhotoUpload').click()" 
                                     style="cursor: pointer; min-height: 200px; display: flex; flex-direction: column; justify-content: center;">
                                    <i class="fas fa-camera fa-3x text-warning mb-3"></i>
                                    <p class="mb-2"><strong>Upload Business Photos</strong></p>
                                    <small class="text-muted">Storefront, products, workspace<br>JPG, PNG up to 5MB</small>
                                    <input type="file" id="businessPhotoUpload" accept="image/*" style="display: none;" onchange="previewBusinessPhoto(this)">
                                </div>
                                <div id="businessPhotoPreview" style="display: none;">
                                    <img id="businessPhotoImage" class="img-fluid rounded border" style="max-height: 200px;">
                                </div>
                            </div>
                        </div>
                        
                        <div class="alert alert-warning">
                            <i class="fas fa-exclamation-triangle me-2"></i>
                            <strong>Important:</strong><br>
                            • Ensure documents are clear and readable<br>
                            • Photos should show your actual business location<br>
                            • Verification typically takes 24-48 hours<br>
                            • You'll receive an email notification once approved
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-warning" id="submitBusinessVerification" onclick="submitBusinessVerification(${businessId})" disabled>
                            <i class="fas fa-check-circle me-2"></i>Submit for Review
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    const modal = new bootstrap.Modal(document.getElementById('businessVerificationModal'));
    modal.show();
    
    // Check if submit button should be enabled
    checkVerificationFormComplete();
}

function previewBusinessDoc(input) {
    const file = input.files[0];
    const preview = document.getElementById('businessDocPreview');
    const image = document.getElementById('businessDocImage');
    
    if (file) {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                image.src = e.target.result;
                preview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        } else {
            preview.innerHTML = '<div class="alert alert-info">PDF document selected</div>';
            preview.style.display = 'block';
        }
    }
    checkVerificationFormComplete();
}

function previewBusinessPhoto(input) {
    const file = input.files[0];
    const preview = document.getElementById('businessPhotoPreview');
    const image = document.getElementById('businessPhotoImage');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            image.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
    checkVerificationFormComplete();
}

function checkVerificationFormComplete() {
    const docFile = document.getElementById('businessDocUpload').files[0];
    const photoFile = document.getElementById('businessPhotoUpload').files[0];
    const submitBtn = document.getElementById('submitBusinessVerification');
    
    if (docFile && photoFile) {
        submitBtn.disabled = false;
    } else {
        submitBtn.disabled = true;
    }
}

async function submitBusinessVerification(businessId) {
    const docFile = document.getElementById('businessDocUpload').files[0];
    const photoFile = document.getElementById('businessPhotoUpload').files[0];
    
    if (!docFile || !photoFile) {
        showAlert('Please upload both business documents and photos.', 'warning');
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        
        // Convert files to base64
        const docBase64 = await fileToBase64(docFile);
        const photoBase64 = await fileToBase64(photoFile);
        
        const response = await fetch('/api/users/business-verifications', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                business_id: businessId,
                imagesBase64: [docBase64, photoBase64]
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('businessVerificationModal'));
            modal.hide();
            
            // Show success message
            showAlert('Business verification submitted successfully! You will be notified once approved.', 'success');
            
            // Update business status locally
            if (window.sellerDashboard && window.sellerDashboard.businessData[businessId]) {
                window.sellerDashboard.businessData[businessId].verificationStatus = 'pending';
            }
        } else {
            throw new Error(data.error || 'Failed to submit verification');
        }
        
    } catch (error) {
        console.error('Error submitting business verification:', error);
        showAlert(error.message || 'Failed to submit verification. Please try again.', 'danger');
    }
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Test function for debugging sidebar navigation
window.testSidebarNavigation = function() {
    console.log('Testing sidebar navigation...');
    
    // Check if sidebar links exist
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
    console.log('Found sidebar links:', sidebarLinks.length);
    
    sidebarLinks.forEach((link, index) => {
        const section = link.dataset.section;
        console.log(`Link ${index + 1}:`, section, link.textContent.trim());
    });
    
    // Check if sections exist
    const sections = document.querySelectorAll('.dashboard-section');
    console.log('Found dashboard sections:', sections.length);
    
    sections.forEach((section, index) => {
        console.log(`Section ${index + 1}:`, section.id);
    });
    
    // Test clicking first link
    if (sidebarLinks.length > 0) {
        console.log('Testing click on first link...');
        sidebarLinks[0].click();
    }
};

// Missing functions for button functionality

// Send customer message function
window.sendCustomerMessage = function() {
    const customerId = document.getElementById('messageCustomerId').value;
    const subject = document.getElementById('messageSubject').value;
    const messageType = document.getElementById('messageType').value;
    const content = document.getElementById('messageContent').value;
    
    if (!customerId || !content.trim()) {
        showAlert('Please fill in all required fields.', 'warning');
        return;
    }
    
    // Get customer info
    const customer = window.sellerDashboard?.customers?.find(c => c.id == customerId);
    if (!customer) {
        showAlert('Customer not found.', 'error');
        return;
    }
    
    // Simulate sending message (in real app, this would make API call)
    console.log('Sending message to customer:', {
        customerId,
        customerName: customer.name,
        customerEmail: customer.email,
        subject,
        messageType,
        content
    });
    
    // Show success message
    showAlert(`Message sent to ${customer.name} successfully!`, 'success');
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('messageCustomerModal'));
    modal.hide();
    
    // Clear form
    document.getElementById('messageCustomerForm').reset();
};

// Add customer tag function
window.addCustomerTag = function() {
    const customerId = document.getElementById('tagCustomerId').value;
    const businessId = document.getElementById('tagBusinessId').value;
    const tagName = document.getElementById('tagName').value;
    const tagColor = document.getElementById('tagColor').value;
    
    if (!customerId || !tagName.trim()) {
        showAlert('Please fill in all required fields.', 'warning');
        return;
    }
    
    // Get customer info
    const customer = window.sellerDashboard?.customers?.find(c => c.id == customerId);
    if (!customer) {
        showAlert('Customer not found.', 'error');
        return;
    }
    
    // Simulate adding tag (in real app, this would make API call)
    console.log('Adding tag to customer:', {
        customerId,
        customerName: customer.name,
        businessId,
        tagName,
        tagColor
    });
    
    // Show success message
    showAlert(`Tag "${tagName}" added to ${customer.name} successfully!`, 'success');
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('addTagModal'));
    modal.hide();
    
    // Clear form
    document.getElementById('addTagForm').reset();
    
    // Refresh customer list to show new tag
    if (window.sellerDashboard) {
        window.sellerDashboard.renderCustomersList();
    }
};

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Small delay to ensure all elements are rendered
    setTimeout(() => {
        if (!window.sellerDashboard) {
            window.sellerDashboard = new SellerDashboard();
        } else {
            // Re-setup event listeners if dashboard already exists
            window.sellerDashboard.setupEventListeners();
        }
    }, 100);
});

// Export for use in other modules
window.SellerDashboard = SellerDashboard;
