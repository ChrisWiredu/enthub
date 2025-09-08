// Auto-Fill Listing Assistant
class AutoFillAssistant {
    constructor() {
        this.templates = {
            'braids': 'Professional hair braiding services available! I specialize in various braid styles including box braids, cornrows, Ghana braids, and protective styles. All hair types welcome. Quality workmanship guaranteed with affordable pricing.',
            'tutoring': 'Experienced tutor offering personalized academic support. I provide one-on-one and group tutoring sessions to help students improve their understanding and grades. Patient, knowledgeable, and committed to student success.',
            'printing': 'Professional printing services for all your document needs. Offering high-quality printing, binding, lamination, and photocopying services. Fast turnaround time, competitive prices, and excellent customer service.',
            'food': 'Delicious homemade meals prepared with fresh ingredients and love. Offering a variety of local and international dishes at affordable prices. Clean cooking environment, timely delivery, and excellent taste guaranteed.',
            'laundry': 'Reliable laundry and dry cleaning services for busy students. We handle washing, drying, ironing, and folding with care. Quick turnaround, competitive pricing, and pickup/delivery options available.',
            'tech': 'Technology services and repair solutions for students. Offering laptop/phone repairs, software installation, tech support, and affordable gadgets. Quick, reliable service with warranty on all repairs.',
            'fashion': 'Trendy fashion items and accessories for the style-conscious student. Offering a curated selection of clothing, shoes, bags, and accessories at student-friendly prices.',
            'photography': 'Professional photography services for events, portraits, and graduation photos. High-quality images, affordable packages, and quick delivery. Capturing your special moments with creativity and style.'
        };
        this.init();
    }

    init() {
        document.addEventListener('DOMContentLoaded', () => {
            this.setupAutoFillListeners();
        });
        
        // Also set up if DOM is already loaded
        if (document.readyState !== 'loading') {
            this.setupAutoFillListeners();
        }
    }

    setupAutoFillListeners() {
        const descriptionField = document.getElementById('businessDescription');
        if (descriptionField) {
            descriptionField.addEventListener('input', (e) => {
                this.handleInput(e);
            });
            descriptionField.addEventListener('focus', (e) => {
                this.showTip(e.target);
            });
        }
    }

    handleInput(e) {
        const input = e.target.value.toLowerCase();
        const suggestion = this.getSuggestion(input);
        
        if (suggestion && input.length > 2 && input.length < 20) {
            this.showSuggestion(e.target, suggestion, input);
        } else {
            this.hideSuggestion();
        }
    }

    getSuggestion(input) {
        for (let keyword in this.templates) {
            if (input.includes(keyword)) {
                return { keyword, description: this.templates[keyword] };
            }
        }
        return null;
    }

    showTip(field) {
        const tip = document.createElement('div');
        tip.id = 'autofill-tip';
        tip.className = 'mt-2 p-2 bg-light border rounded';
        tip.innerHTML = `
            <small class="text-muted">
                <i class="fas fa-lightbulb text-warning me-1"></i>
                <strong>Auto-Fill Tip:</strong> Type keywords like "braids", "tutoring", "printing", "food", "laundry", "tech", "fashion", or "photography" to get suggested descriptions!
            </small>
        `;
        
        if (!document.getElementById('autofill-tip')) {
            field.parentElement.appendChild(tip);
        }
        
        setTimeout(() => {
            const existingTip = document.getElementById('autofill-tip');
            if (existingTip) existingTip.remove();
        }, 5000);
    }

    showSuggestion(field, suggestion, originalInput) {
        this.hideSuggestion();
        
        const suggestionDiv = document.createElement('div');
        suggestionDiv.id = 'autofill-suggestion';
        suggestionDiv.className = 'mt-2 p-3 border border-success rounded bg-light';
        suggestionDiv.innerHTML = `
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <strong class="text-success">
                        <i class="fas fa-magic me-1"></i>
                        Auto-Fill Suggestion for "${suggestion.keyword}":
                    </strong>
                    <p class="mt-2 mb-2 small">${suggestion.description}</p>
                </div>
                <button class="btn btn-sm btn-success ms-2" onclick="window.autoFillAssistant.applySuggestion('${suggestion.keyword}')">
                    Use This
                </button>
            </div>
            <button class="btn btn-sm btn-outline-secondary" onclick="window.autoFillAssistant.hideSuggestion()">
                <i class="fas fa-times me-1"></i>Dismiss
            </button>
        `;
        
        field.parentElement.appendChild(suggestionDiv);
    }

    applySuggestion(keyword) {
        const field = document.getElementById('businessDescription');
        if (field && this.templates[keyword]) {
            field.value = this.templates[keyword];
            field.dispatchEvent(new Event('input'));
            this.hideSuggestion();
            this.showSuccessMessage(keyword);
        }
    }

    hideSuggestion() {
        const existing = document.getElementById('autofill-suggestion');
        if (existing) existing.remove();
    }

    showSuccessMessage(keyword) {
        const message = document.createElement('div');
        message.className = 'alert alert-success alert-dismissible fade show mt-2';
        message.innerHTML = `
            <i class="fas fa-check me-2"></i>
            Successfully applied ${keyword} service description!
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        const field = document.getElementById('businessDescription');
        field.parentElement.appendChild(message);
        
        setTimeout(() => {
            if (message.parentElement) {
                message.remove();
            }
        }, 4000);
    }
}

window.autoFillAssistant = new AutoFillAssistant();
