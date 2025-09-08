// Seller Metrics System (Seller/Service Provider Only)
class SellerMetrics {
    constructor() {
        this.metrics = JSON.parse(localStorage.getItem('sellerMetrics') || '{}');
        this.initializeMetrics();
    }

    initializeMetrics() {
        // Only show metrics for sellers and service providers
        if (this.isSellerOrServiceProvider()) {
            this.loadMetricsDashboard();
        }
    }

    isSellerOrServiceProvider() {
        const user = window.authManager?.currentUser;
        if (!user) return false;
        
        const roles = window.userRoleManager?.roles || [];
        return roles.includes('seller') || roles.includes('service_provider');
    }

    trackBusinessMetric(businessId, type, value) {
        if (!this.metrics[businessId]) {
            this.metrics[businessId] = {
                sales: 0,
                revenue: 0,
                orders: 0,
                views: 0,
                ratings: []
            };
        }

        switch(type) {
            case 'sale':
                this.metrics[businessId].sales += 1;
                this.metrics[businessId].revenue += value;
                this.metrics[businessId].orders += 1;
                break;
            case 'view':
                this.metrics[businessId].views += 1;
                break;
            case 'rating':
                this.metrics[businessId].ratings.push(value);
                break;
        }

        localStorage.setItem('sellerMetrics', JSON.stringify(this.metrics));
        this.updateMetricsDisplay();
    }

    getBusinessMetrics(businessId) {
        return this.metrics[businessId] || {
            sales: 0,
            revenue: 0,
            orders: 0,
            views: 0,
            ratings: []
        };
    }

    updateMetricsDisplay() {
        const container = document.getElementById('seller-metrics-dashboard');
        if (container && this.isSellerOrServiceProvider()) {
            container.innerHTML = this.generateMetricsDashboard();
        }
    }

    generateMetricsDashboard() {
        const totalMetrics = this.calculateTotalMetrics();
        
        return `
            <div class="card">
                <div class="card-header bg-success text-white">
                    <h5><i class="fas fa-chart-line me-2"></i>Business Analytics</h5>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-3">
                            <div class="metric-card text-center p-3 border rounded">
                                <h3 class="text-primary">${totalMetrics.sales}</h3>
                                <p>Total Sales</p>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="metric-card text-center p-3 border rounded">
                                <h3 class="text-success">GHS ${totalMetrics.revenue.toFixed(2)}</h3>
                                <p>Revenue</p>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="metric-card text-center p-3 border rounded">
                                <h3 class="text-info">${totalMetrics.views}</h3>
                                <p>Views</p>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="metric-card text-center p-3 border rounded">
                                <h3 class="text-warning">${totalMetrics.avgRating.toFixed(1)}</h3>
                                <p>Avg Rating</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    calculateTotalMetrics() {
        let sales = 0, revenue = 0, views = 0, allRatings = [];
        
        Object.values(this.metrics).forEach(business => {
            sales += business.sales;
            revenue += business.revenue;
            views += business.views;
            allRatings = allRatings.concat(business.ratings);
        });
        
        const avgRating = allRatings.length > 0 ? 
            allRatings.reduce((a, b) => a + b, 0) / allRatings.length : 0;
        
        return { sales, revenue, views, avgRating };
    }

    loadMetricsDashboard() {
        // Add dashboard to seller dashboard section
        setTimeout(() => {
            const targetContainer = document.getElementById('seller-dashboard');
            if (targetContainer && this.isSellerOrServiceProvider()) {
                targetContainer.style.display = 'block';
                targetContainer.innerHTML = `
                    <div class="row mb-4">
                        <div class="col-12">
                            <h4 class="text-success mb-3">
                                <i class="fas fa-store me-2"></i>My Business Dashboard
                            </h4>
                        </div>
                    </div>
                    <div id="seller-metrics-dashboard">
                        ${this.generateMetricsDashboard()}
                    </div>
                    <div class="row mt-4">
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-header bg-primary text-white">
                                    <h6><i class="fas fa-chart-bar me-2"></i>Quick Actions</h6>
                                </div>
                                <div class="card-body">
                                    <button class="btn btn-outline-primary btn-sm me-2 mb-2" onclick="showRegisterBusinessModal(event)">
                                        <i class="fas fa-plus me-1"></i>Add Business
                                    </button>
                                    <button class="btn btn-outline-success btn-sm me-2 mb-2" onclick="window.sellerMetrics.exportMetrics()">
                                        <i class="fas fa-download me-1"></i>Export Data
                                    </button>
                                    <button class="btn btn-outline-info btn-sm mb-2" onclick="window.sellerMetrics.resetMetrics()">
                                        <i class="fas fa-refresh me-1"></i>Reset Metrics
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card">
                                <div class="card-header bg-info text-white">
                                    <h6><i class="fas fa-lightbulb me-2"></i>Tips for Success</h6>
                                </div>
                                <div class="card-body">
                                    <ul class="mb-0 small">
                                        <li>Respond to customers within 1 hour</li>
                                        <li>Update your business hours regularly</li>
                                        <li>Upload quality product photos</li>
                                        <li>Encourage satisfied customers to leave reviews</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
        }, 1000);
    }

    // Export metrics data
    exportMetrics() {
        const data = {
            metrics: this.metrics,
            exportDate: new Date().toISOString(),
            totalMetrics: this.calculateTotalMetrics()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `seller-metrics-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log('Metrics exported successfully');
    }

    // Reset metrics (with confirmation)
    resetMetrics() {
        if (confirm('Are you sure you want to reset all metrics? This action cannot be undone.')) {
            this.metrics = {};
            localStorage.removeItem('sellerMetrics');
            this.updateMetricsDisplay();
            console.log('Metrics reset successfully');
        }
    }
}

window.sellerMetrics = new SellerMetrics();
