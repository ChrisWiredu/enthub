// AI-Powered Recommendations System
class AIRecommendations {
    constructor() {
        this.userInteractions = JSON.parse(localStorage.getItem('userInteractions') || '[]');
        this.userPurchases = JSON.parse(localStorage.getItem('userPurchases') || '[]');
        this.userViews = JSON.parse(localStorage.getItem('userViews') || '[]');
        this.recommendations = [];
        
        this.initializeRecommendations();
    }
    
    // Record when user views a business
    recordView(businessId, category = null) {
        const view = {
            businessId: parseInt(businessId),
            category: category,
            timestamp: new Date().toISOString(),
            type: 'view'
        };
        
        this.userViews.push(view);
        this.userInteractions.push(view);
        
        // Keep only last 100 views
        if (this.userViews.length > 100) {
            this.userViews = this.userViews.slice(-100);
        }
        
        localStorage.setItem('userViews', JSON.stringify(this.userViews));
        localStorage.setItem('userInteractions', JSON.stringify(this.userInteractions));
        
        // Update recommendations
        this.generateRecommendations();
    }

    // Record when user makes a purchase
    recordPurchase(item) {
        const purchase = {
            businessId: item.businessId || item.id,
            itemName: item.name,
            category: item.category,
            price: item.price,
            timestamp: new Date().toISOString(),
            type: 'purchase'
        };
        
        this.userPurchases.push(purchase);
        this.userInteractions.push(purchase);
        
        localStorage.setItem('userPurchases', JSON.stringify(this.userPurchases));
        localStorage.setItem('userInteractions', JSON.stringify(this.userInteractions));
        
        // Update recommendations
        this.generateRecommendations();
    }

    // Generate personalized recommendations
    generateRecommendations() {
        if (!window.getAllBusinesses) {
            console.warn('getAllBusinesses not available for recommendations');
            return;
        }

        const allBusinesses = window.getAllBusinesses();
        const recommendations = [];
        
        // 1. Category-based recommendations (based on views/purchases)
        const categoryPreferences = this.getCategoryPreferences();
        
        // 2. Similar business recommendations
        const viewedBusinessIds = this.userViews.map(v => v.businessId);
        const purchasedBusinessIds = this.userPurchases.map(p => p.businessId);
        
        allBusinesses.forEach(business => {
            let score = 0;
            
            // Skip if already viewed/purchased recently
            if (viewedBusinessIds.includes(business.id) || purchasedBusinessIds.includes(business.id)) {
                return;
            }
            
            // Category preference score
            if (categoryPreferences[business.category]) {
                score += categoryPreferences[business.category] * 10;
            }
            
            // Rating score
            score += business.rating * 2;
            
            // Popularity score (simulate based on rating and random factor)
            score += Math.random() * 5;
            
            // Time-based boost for new businesses
            score += Math.random() * 3;
            
            if (score > 5) {
                recommendations.push({
                    business: business,
                    score: score,
                    reason: this.generateRecommendationReason(business, categoryPreferences)
                });
            }
        });

        // Sort by score and take top 6
        this.recommendations = recommendations
            .sort((a, b) => b.score - a.score)
            .slice(0, 6);
            
        console.log('Generated recommendations:', this.recommendations);
    }

    // Get user's category preferences based on interactions
    getCategoryPreferences() {
        const preferences = {};
        
        // Weight purchases more than views
        this.userPurchases.forEach(purchase => {
            preferences[purchase.category] = (preferences[purchase.category] || 0) + 3;
        });
        
        this.userViews.forEach(view => {
            if (view.category) {
                preferences[view.category] = (preferences[view.category] || 0) + 1;
            }
        });
        
        return preferences;
    }

    // Generate reason text for recommendation
    generateRecommendationReason(business, categoryPreferences) {
        const reasons = [];
        
        if (categoryPreferences[business.category]) {
            reasons.push(`You've shown interest in ${business.category}`);
        }
        
        if (business.rating >= 4.5) {
            reasons.push('Highly rated');
        }
        
        if (business.pricing === 'Budget-friendly') {
            reasons.push('Great value');
        }
        
        const recentPurchases = this.userPurchases.slice(-5);
        if (recentPurchases.some(p => p.category === business.category)) {
            reasons.push('Similar to your recent purchases');
        }
        
        return reasons.length > 0 ? reasons[0] : 'Recommended for you';
    }

    // Get current recommendations
    getRecommendations() {
        return this.recommendations;
    }

    // Display recommendations on the page
    displayRecommendations() {
        const recommendationsContainer = document.getElementById('recommendations-section');
        if (!recommendationsContainer || this.recommendations.length === 0) {
            return;
        }

        const html = `
            <div class="row mb-4">
                <div class="col-12">
                    <h4 class="text-success mb-3">
                        <i class="fas fa-magic me-2"></i>Recommended for You
                    </h4>
                </div>
            </div>
            <div class="row">
                ${this.recommendations.map(rec => this.generateRecommendationCard(rec)).join('')}
            </div>
        `;
        
        recommendationsContainer.innerHTML = html;
    }

    // Generate HTML for recommendation card
    generateRecommendationCard(recommendation) {
        const business = recommendation.business;
        
        return `
            <div class="col-md-4 mb-4">
                <div class="card h-100 shadow-sm border-0 recommendation-card">
                    <div class="position-relative">
                        <img src="${business.image}" class="card-img-top" alt="${business.name}" style="height: 200px; object-fit: cover;">
                        <div class="position-absolute top-0 end-0 m-2">
                            <span class="badge bg-success">${recommendation.reason}</span>
                        </div>
                    </div>
                    <div class="card-body">
                        <h6 class="card-title text-dark">${business.name}</h6>
                        <p class="text-muted small mb-2">${business.category}</p>
                        <div class="d-flex align-items-center mb-2">
                            <div class="text-warning me-2">
                                ${this.generateStarRating(business.rating)}
                </div>
                            <small class="text-muted">${business.rating}</small>
                    </div>
                        <p class="card-text small text-muted" style="height: 60px; overflow: hidden;">
                            ${business.description}
                        </p>
                        </div>
                    <div class="card-footer bg-transparent border-0 pt-0">
                        <button class="btn btn-success btn-sm w-100" onclick="viewBusiness(${business.id})">
                                <i class="fas fa-eye me-1"></i>View Business
                            </button>
                        </div>
                    </div>
                </div>
        `;
    }

    // Generate star rating HTML
    generateStarRating(rating) {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
        
        let starsHtml = '';
        
        for (let i = 0; i < fullStars; i++) {
            starsHtml += '<i class="fas fa-star"></i>';
        }
        
        if (halfStar) {
            starsHtml += '<i class="fas fa-star-half-alt"></i>';
        }
        
        for (let i = 0; i < emptyStars; i++) {
            starsHtml += '<i class="far fa-star"></i>';
        }
        
        return starsHtml;
    }

    // Initialize recommendations on page load
    initializeRecommendations() {
        // Generate initial recommendations
        setTimeout(() => {
            this.generateRecommendations();
            this.displayRecommendations();
        }, 1000);

        // Listen for business view events
        document.addEventListener('businessViewed', (event) => {
            this.recordView(event.detail.businessId, event.detail.category);
        });

        // Listen for order completion events
        document.addEventListener('orderCompleted', (event) => {
            event.detail.items.forEach(item => {
                this.recordPurchase(item);
            });
        });
    }

    // Clear user data (for testing/privacy)
    clearUserData() {
        this.userInteractions = [];
        this.userPurchases = [];
        this.userViews = [];
        this.recommendations = [];
        
        localStorage.removeItem('userInteractions');
        localStorage.removeItem('userPurchases');
        localStorage.removeItem('userViews');
        
        console.log('AI Recommendations: User data cleared');
    }
}

// Initialize AI Recommendations
window.aiRecommendations = new AIRecommendations();