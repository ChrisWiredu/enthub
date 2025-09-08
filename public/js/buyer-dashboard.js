// Buyer Dashboard Controller
(function() {
    const sections = {
        overview: document.getElementById('overview-section'),
        orders: document.getElementById('orders-section'),
        recommendations: document.getElementById('recommendations-section'),
        wishlist: document.getElementById('wishlist-section'),
        reviews: document.getElementById('reviews-section'),
        analytics: document.getElementById('analytics-section'),
        settings: document.getElementById('settings-section')
    };

    function showSection(name) {
        Object.values(sections).forEach(s => s?.classList.add('d-none'));
        sections[name]?.classList.remove('d-none');
        document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.remove('active'));
        document.querySelector(`.sidebar-nav a[data-section="${name}"]`)?.classList.add('active');
    }

    // Sidebar navigation
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            if (section) {
                showSection(section);
                if (section === 'orders') loadOrders();
                if (section === 'recommendations') loadRecommendations();
                if (section === 'wishlist') loadWishlist();
                if (section === 'reviews') loadReviews();
                if (section === 'analytics') loadAnalytics();
            }
        });
    });

    // Quick action buttons
    window.showCart = function(event) {
        if (window.cartManager) window.cartManager.showCart(event);
    };

    window.showOrders = function() { showSection('orders'); loadOrders(); };
    window.showRecommendations = function() { showSection('recommendations'); loadRecommendations(); };
    window.refreshDashboard = function() { initializeOverview(); };

    function initializeOverview() {
        const userId = window.authManager?.currentUser?.id || 0;
        const orders = getUserOrders(userId);
        const spent = orders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
        document.getElementById('totalOrders').textContent = orders.length.toString();
        document.getElementById('totalSpent').textContent = `GHS ${spent.toFixed(2)}`;
        document.getElementById('wishlistCount').textContent = (JSON.parse(localStorage.getItem('wishlist')||'[]').length).toString();
        const myReviews = JSON.parse(localStorage.getItem('user_reviews') || '[]');
        document.getElementById('reviewsGiven').textContent = String(myReviews.length || 0);
        loadRecentOrders();
        loadRecommendationsPreview();
    }

    function loadRecentOrders() {
        const userId = window.authManager?.currentUser?.id || 0;
        const list = document.getElementById('recentOrdersList');
        const orders = getUserOrders(userId).slice(0, 5);
        list.innerHTML = orders.map(renderOrderCard).join('') || emptyState('No recent orders yet');
    }

    function loadOrders() {
        const userId = window.authManager?.currentUser?.id || 0;
        const list = document.getElementById('ordersList');
        const orders = getUserOrders(userId);
        list.innerHTML = orders.map(renderOrderCard).join('') || emptyState('You have not placed any orders yet');
    }

    function renderOrderCard(order) {
        const status = (order.status || 'processing');
        const badge = status === 'completed' ? 'status-completed' : status === 'pending' ? 'status-pending' : 'status-processing';
        const items = order.items?.length || 0;
        return `
            <div class="order-card">
                <div class="d-flex justify-content-between">
                    <div>
                        <div class="fw-bold">Order #${order.code || order.id}</div>
                        <small class="text-muted">${new Date(order.created_at).toLocaleString()}</small>
                    </div>
                    <span class="order-status ${badge}">${status}</span>
                </div>
                <div class="d-flex justify-content-between align-items-center mt-2">
                    <div><small>${items} item(s)</small></div>
                    <div class="fw-bold">GH₵${(order.total_amount || 0).toFixed(2)}</div>
                </div>
                <div class="mt-2 d-flex justify-content-end gap-2">
                    ${status !== 'completed' ? `<button class=\"btn btn-sm btn-outline-success\" onclick=\"window.showCart()\"><i class=\\\"fas fa-credit-card me-1\\\"></i>Complete Payment</button>` : ''}
                    ${status === 'completed' ? `<button class=\"btn btn-sm btn-outline-danger\" onclick=\"openDisputeModal('${order.code || order.id}')\"><i class=\\\"fas fa-flag me-1\\\"></i>Raise Dispute</button>` : ''}
                    <button class="btn btn-sm btn-outline-warning" onclick="reportIssue('${order.code || order.id}')"><i class="fas fa-flag me-1"></i>Report Issue</button>
                </div>
            </div>`;
    }

    function loadRecommendationsPreview() {
        const wrap = document.getElementById('recommendationsPreview');
        const products = (window.mockDataService?.getAllProducts() || []).slice(0, 6);
        wrap.innerHTML = products.map(renderRecommendationCard).join('') || emptyState('No recommendations yet');
    }

    function loadRecommendations() {
        const wrap = document.getElementById('recommendationsList');
        const products = (window.mockDataService?.getAllProducts() || []).slice(0, 12);
        wrap.innerHTML = products.map(renderRecommendationCard).join('') || emptyState('No recommendations yet');
    }

    function renderRecommendationCard(p) {
        const img = p.image_url || p.image || 'https://via.placeholder.com/400x250?text=Product';
        return `
            <div class="col-md-4 mb-3">
                <div class="recommendation-card h-100">
                    <img class="recommendation-image" src="${img}" alt="${p.name}">
                    <div class="p-3 d-flex flex-column h-100">
                        <h6 class="mb-1">${p.name}</h6>
                        <small class="text-muted flex-grow-1">${p.description || ''}</small>
                        <div class="d-flex justify-content-between align-items-center mt-2">
                            <span class="fw-bold text-success">GH₵${p.price}</span>
                            <button class="btn btn-sm btn-outline-success" onclick="window.cartManager?.addToCart({id:'${p.id}', name:'${p.name}', price:${p.price}, businessName:'${p.businessName||''}', businessId:${p.business_id||0}, image:'${img}'})">
                                <i class="fas fa-cart-plus me-1"></i>Add
                            </button>
                        </div>
                    </div>
                </div>
            </div>`;
    }

    function loadWishlist() {
        const wrap = document.getElementById('wishlistItems');
        const items = JSON.parse(localStorage.getItem('wishlist') || '[]');
        wrap.innerHTML = items.map(w => `
            <div class="wishlist-item">
                <img class="wishlist-image" src="${w.image}" alt="${w.name}">
                <div class="flex-grow-1">
                    <div class="fw-bold">${w.name}</div>
                    <small class="text-muted">${w.businessName || ''}</small>
                </div>
                <button class="btn btn-sm btn-success me-2" onclick="window.cartManager?.addToCart(${JSON.stringify(w)})">
                    <i class="fas fa-cart-plus"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="removeFromWishlist('${w.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>`).join('') || emptyState('Your wishlist is empty');

        // Favorite businesses
        const favWrap = document.getElementById('favoriteBusinessesGrid');
        if (favWrap) {
            const favIds = JSON.parse(localStorage.getItem('favorite_businesses') || '[]');
            const all = window.mockDataService?.getAllBusinesses?.() || [];
            const favs = all.filter(b => favIds.includes(String(b.id)));
            favWrap.innerHTML = favs.map(b => `
                <div class="col-md-4 mb-3">
                    <div class="card h-100">
                        <img src="${b.logo_url}" class="card-img-top" style="height:140px;object-fit:cover;" alt="${b.name}">
                        <div class="card-body">
                            <h6 class="card-title mb-1">${b.name}</h6>
                            <small class="text-muted"><i class="fas fa-map-marker-alt"></i> ${b.location}</small>
                        </div>
                        <div class="card-footer bg-white border-0 d-flex gap-2">
                            <a class="btn btn-sm btn-outline-success flex-fill" href="business.html?id=${b.id}"><i class="fas fa-eye me-1"></i> View</a>
                            <button class="btn btn-sm btn-outline-danger" onclick="removeFavoriteBusiness('${b.id}')"><i class="fas fa-heart-broken"></i></button>
                        </div>
                    </div>
                </div>
            `).join('') || '<div class="text-muted">No favorite businesses yet</div>';
        }
    }

    window.removeFromWishlist = function(id) {
        const items = JSON.parse(localStorage.getItem('wishlist') || '[]').filter(x => x.id !== id);
        localStorage.setItem('wishlist', JSON.stringify(items));
        loadWishlist();
    }

    window.removeFavoriteBusiness = function(id) {
        const favs = JSON.parse(localStorage.getItem('favorite_businesses') || '[]').filter(x => x !== String(id));
        localStorage.setItem('favorite_businesses', JSON.stringify(favs));
        loadWishlist();
    }

    function loadReviews() {
        const list = document.getElementById('reviewsList');
        const my = JSON.parse(localStorage.getItem('user_reviews') || '[]');
        if (!my.length) {
            list.innerHTML = emptyState('You have not written any reviews yet');
            return;
        }
        list.innerHTML = my.map(r => `
            <div class="review-card p-3 mb-3">
                <div class="d-flex justify-content-between">
                    <div>
                        <div class="fw-bold">${r.businessName}</div>
                        <small class="text-muted">${r.businessCategory} • ${new Date(r.date).toLocaleDateString()}</small>
                    </div>
                    <div>${generateStars(r.rating)}</div>
                </div>
                <p class="mt-2 mb-2">${r.comment}</p>
                ${r.image ? `<img src="${r.image}" style="max-width:220px;border-radius:8px;object-fit:cover;">` : ''}
                <div class="mt-2 text-end">
                    <button class="btn btn-sm btn-outline-danger" onclick="reportReview('${r.id}', '${(r.businessId||'')}', '${(r.businessName||'').replace(/'/g, "\'")}')">
                        <i class="fas fa-flag me-1"></i>Report Review
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Helper: get orders from localStorage and merge mock if empty
    function getUserOrders(userId) {
        try {
            const orders = JSON.parse(localStorage.getItem('user_orders') || '[]').filter(o => o.userId ? o.userId === userId : true);
            if (orders.length) return orders;
        } catch (_) {}
        // Fallback to mock orders for activity
        const mocks = (window.mockDataService?.getOrdersByUserId?.(2) || []).map(o => ({
            id: o.id,
            code: `KNH${String(o.id).padStart(6,'0')}`,
            created_at: o.created_at || new Date().toISOString(),
            status: o.status || 'completed',
            total_amount: o.total_amount || 0,
            items: o.items || []
        }));
        try { localStorage.setItem('user_orders', JSON.stringify(mocks)); } catch (_) {}
        return mocks;
    }

    // Dispute Modal open helper (re-use existing report modal shell)
    window.openDisputeModal = function(orderId) {
        const el = document.getElementById('reportIssueModal');
        if (!el) { alert('Unable to open dispute form.'); return; }
        document.getElementById('reportOrderId').value = orderId;
        document.getElementById('issueTitle').value = 'Delivery issue';
        document.getElementById('issueType').value = 'other';
        document.getElementById('issuePriority').value = 'medium';
        document.getElementById('issueDescription').value = "Seller hasn't delivered after payment.";
        const modal = new bootstrap.Modal(el);
        modal.show();
    }

    // Override submitIssueReport to also persist a local MVP dispute record
    const originalSubmitIssueReport = window.submitIssueReport;
    window.submitIssueReport = async function() {
        try {
            const orderId = document.getElementById('reportOrderId').value;
            const title = document.getElementById('issueTitle').value;
            const type = document.getElementById('issueType').value;
            const priority = document.getElementById('issuePriority').value;
            const description = document.getElementById('issueDescription').value;

            // Persist locally for MVP
            const bucket = 'mvp_disputes';
            const list = JSON.parse(localStorage.getItem(bucket) || '[]');
            list.unshift({
                id: 'local_' + Date.now(),
                orderId: String(orderId),
                raisedBy: String(window.authManager?.currentUser?.id || ''),
                message: description,
                status: 'open',
                createdAt: new Date().toISOString(),
                title,
                type,
                priority
            });
            localStorage.setItem(bucket, JSON.stringify(list));
        } catch (_) {}
        // Proceed with existing network submit
        return originalSubmitIssueReport?.();
    }

    // Global: report a review → send to admin disputes local bucket
    window.reportReview = function(reviewId, businessId, businessName) {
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
                seller: { name: businessName || 'Business', email: '' },
                business: { name: businessName || 'Business' },
                order: { id: '-', amount: 0 },
                createdAt: new Date().toISOString()
            });
            localStorage.setItem(bucket, JSON.stringify(list));
            alert('Thank you. Your report has been submitted.');
        } catch (_) {}
    }

    function loadAnalytics() {
        // Basic charts as placeholders
        if (!window.Chart) return;
        const spendingCtx = document.getElementById('spendingChart');
        const categoryCtx = document.getElementById('categoryChart');
        if (spendingCtx) new Chart(spendingCtx, { type: 'line', data: { labels: ['Jan','Feb','Mar','Apr','May'], datasets:[{label:'GHS', data:[120, 90, 160, 130, 180], borderColor:'#007bff'}] }});
        if (categoryCtx) new Chart(categoryCtx, { type: 'doughnut', data: { labels:['Food','Electronics','Fashion','Services'], datasets:[{ data:[40,25,20,15], backgroundColor:['#28a745','#17a2b8','#ffc107','#6f42c1'] }] }});
    }

    function generateStars(rating) {
        const full = Math.floor(rating);
        const half = rating % 1 !== 0;
        let html = '';
        for (let i=0;i<full;i++) html += '<i class="fas fa-star text-warning"></i>';
        if (half) html += '<i class="fas fa-star-half-alt text-warning"></i>';
        for (let i=full + (half?1:0); i<5; i++) html += '<i class="far fa-star text-warning"></i>';
        return html;
    }

    function emptyState(text) {
        return `<div class="text-center text-muted py-5"><i class="fas fa-info-circle fa-2x mb-2"></i><div>${text}</div></div>`;
    }

    // Init
    document.addEventListener('DOMContentLoaded', () => {
        // Default to overview
        showSection('overview');
        initializeOverview();
    });
})();


