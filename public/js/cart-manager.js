// Shared Cart Manager for consistent cart functionality across pages
class CartManager {
    constructor() {
        this.cartKey = 'cart';
        this.init();
    }

    init() {
        // Migrate any legacy cart formats to a unified format
        this.migrateLegacyCart();

        // Ensure unified cart modal exists on every page
        this.ensureCartModal();
        this.updateCartCount();
        
        // Listen for storage changes (for cart sync across tabs)
        window.addEventListener('storage', (e) => {
            if (e.key === this.cartKey) {
                this.updateCartCount();
            }
        });
    }

    // Normalize legacy cart data structures to the unified format
    migrateLegacyCart() {
        try {
            const raw = localStorage.getItem(this.cartKey);
            if (!raw) return;
            let data = JSON.parse(raw);

            // If legacy object { items: [...] }
            if (data && typeof data === 'object' && !Array.isArray(data) && Array.isArray(data.items)) {
                data = data.items;
            }

            // If still not an array, reset
            if (!Array.isArray(data)) {
                localStorage.removeItem(this.cartKey);
                return;
            }

            // Map items to unified fields and clean invalid entries
            const normalized = data
                .filter(it => it && (it.id !== undefined || it.product_id !== undefined))
                .map(it => ({
                    id: String(it.id ?? it.product_id),
                    name: it.name ?? it.product_name ?? 'Item',
                    price: parseFloat(it.price ?? it.unit_price ?? 0) || 0,
                    businessName: it.businessName ?? it.business_name ?? it.business ?? '',
                    businessId: it.businessId ?? it.business_id ?? null,
                    image: it.image ?? it.image_url ?? '',
                    quantity: parseInt(it.quantity ?? 1, 10) || 1
                }))
                // remove NaN/invalid
                .filter(it => it.id && it.quantity > 0 && it.price >= 0);

            localStorage.setItem(this.cartKey, JSON.stringify(normalized));
        } catch (_) {
            // If parsing fails, clear corrupted cart
            localStorage.removeItem(this.cartKey);
        }
    }

    // Inject a consistent cart modal if the page doesn't include one
    ensureCartModal() {
        if (document.getElementById('cartModal')) return;
        const modalHTML = `
            <div class="modal fade" id="cartModal" tabindex="-1" aria-labelledby="cartModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="cartModalLabel">
                                <i class="fas fa-shopping-cart me-2"></i>Shopping Cart
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div class="modal-body">
                            <div id="cartEmpty" class="text-center py-5" style="display: none;">
                                <i class="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
                                <h5>Your cart is empty</h5>
                                <p class="text-muted">Add some products to get started!</p>
                                <button type="button" class="btn btn-primary" data-bs-dismiss="modal">Continue Shopping</button>
                            </div>
                            <div id="cartItems" style="display: none;"></div>
                        </div>
                        <div class="modal-footer">
                            <div class="d-flex justify-content-between align-items-center w-100">
                                <div>
                                    <strong>Total: GH₵<span id="cartTotal">0.00</span></strong>
                                </div>
                                <div>
                                    <button type="button" class="btn btn-secondary me-2" data-bs-dismiss="modal">Continue Shopping</button>
                                    <button type="button" class="btn btn-success" onclick="proceedToCheckout()">
                                        <i class="fas fa-credit-card me-2"></i>Checkout
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Cleanup any stuck backdrops/body state when the modal fully hides
        const modalEl = document.getElementById('cartModal');
        if (modalEl) {
            modalEl.addEventListener('hidden.bs.modal', () => {
                document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
                document.body.classList.remove('modal-open');
                document.body.style.removeProperty('overflow');
                document.body.style.removeProperty('padding-right');
            });
        }
    }

    // Get cart from localStorage
    getCart() {
        return JSON.parse(localStorage.getItem(this.cartKey) || '[]');
    }

    // Save cart to localStorage
    saveCart(cart) {
        localStorage.setItem(this.cartKey, JSON.stringify(cart));
        this.updateCartCount();
        
        // Dispatch custom event for other components
        window.dispatchEvent(new CustomEvent('cartUpdated', { detail: cart }));
    }

    // Add item to cart
    addToCart(product) {
        const cart = this.getCart();
        const productId = String(product.id);
        const existingItem = cart.find(item => String(item.id) === productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: productId,
                name: product.name,
                price: parseFloat(product.price || 0),
                businessName: product.businessName || product.business_name || '',
                businessId: product.businessId || product.business_id || null,
                image: product.image || product.image_url || '',
                quantity: 1
            });
        }

        this.saveCart(cart);
        this.showSuccessMessage(`${product.name} added to cart!`);
    }

    // Update item quantity
    updateQuantity(itemId, newQuantity) {
        let cart = this.getCart();
        const id = String(itemId);

        if (newQuantity <= 0) {
            cart = cart.filter(item => item.id !== itemId);
        } else {
            const item = cart.find(item => String(item.id) === id);
            if (item) {
                item.quantity = newQuantity;
            }
        }

        this.saveCart(cart);
    }

    // Remove item from cart
    removeFromCart(itemId) {
        const id = String(itemId);
        const cart = this.getCart().filter(item => String(item.id) !== id);
        this.saveCart(cart);
    }

    // Clear entire cart
    clearCart() {
        localStorage.removeItem(this.cartKey);
        this.updateCartCount();
        window.dispatchEvent(new CustomEvent('cartUpdated', { detail: [] }));
    }

    // Get cart total
    getCartTotal() {
        const cart = this.getCart();
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // Get cart item count
    getCartItemCount() {
        const cart = this.getCart();
        return cart.reduce((count, item) => count + item.quantity, 0);
    }

    // Update cart count display
    updateCartCount() {
        const count = this.getCartItemCount();
        const cartCountElements = document.querySelectorAll('#cartCount, .cart-count');
        
        cartCountElements.forEach(element => {
            element.textContent = count;
            element.style.display = count > 0 ? 'inline' : 'none';
        });
    }

    // Show cart modal
    showCart(event) {
        if (event) event.preventDefault();

        // Pre-clean any lingering backdrop/body classes from previous modals
        document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
        document.body.classList.remove('modal-open');
        document.body.style.removeProperty('overflow');
        document.body.style.removeProperty('padding-right');

        const cart = this.getCart();
        const cartItemsEl = document.getElementById('cartItems');
        const cartEmptyEl = document.getElementById('cartEmpty');
        const cartTotalEl = document.getElementById('cartTotal');

        if (cart.length === 0) {
            if (cartItemsEl) cartItemsEl.style.display = 'none';
            if (cartEmptyEl) cartEmptyEl.style.display = 'block';
            if (cartTotalEl) cartTotalEl.textContent = '0.00';
        } else {
            if (cartEmptyEl) cartEmptyEl.style.display = 'none';
            if (cartItemsEl) {
                cartItemsEl.style.display = 'block';
                cartItemsEl.innerHTML = cart.map(item => this.generateCartItemHTML(item)).join('');
            }
            if (cartTotalEl) cartTotalEl.textContent = this.getCartTotal().toFixed(2);
        }

        // Show the cart modal
        const cartModal = document.getElementById('cartModal');
        if (cartModal) {
            const modal = (bootstrap.Modal.getOrCreateInstance
                ? bootstrap.Modal.getOrCreateInstance(cartModal, { backdrop: true, keyboard: true, focus: true })
                : new bootstrap.Modal(cartModal));
            modal.show();
        }
    }

    // Generate HTML for cart item
    generateCartItemHTML(item) {
        return `
            <div class="d-flex align-items-center border-bottom py-3">
                <img src="${item.image}" alt="${item.name}" class="rounded me-3" style="width: 60px; height: 60px; object-fit: cover;">
                <div class="flex-grow-1">
                    <h6 class="mb-1">${item.name}</h6>
                    <small class="text-muted">${item.businessName}</small>
                    <div class="d-flex align-items-center mt-1">
                        <button class="btn btn-sm btn-outline-secondary" onclick="window.cartManager.updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                        <span class="mx-2">${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-secondary" onclick="window.cartManager.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                    </div>
                </div>
                <div class="text-end">
                    <div class="fw-bold">GH₵${(item.price * item.quantity).toFixed(2)}</div>
                    <button class="btn btn-sm btn-outline-danger" onclick="window.cartManager.removeFromCart('${item.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    // Show success message
    showSuccessMessage(message) {
        // Try to use existing alert system first
        if (typeof showAlert === 'function') {
            showAlert(message, 'success');
            return;
        }

        // Fallback to custom toast
        const toast = document.createElement('div');
        toast.className = 'position-fixed top-0 end-0 p-3';
        toast.style.zIndex = '9999';
        toast.innerHTML = `
            <div class="toast show" role="alert">
                <div class="toast-header bg-success text-white">
                    <i class="fas fa-check-circle me-2"></i>
                    <strong class="me-auto">Success</strong>
                    <button type="button" class="btn-close btn-close-white" onclick="this.closest('.position-fixed').remove()"></button>
                </div>
                <div class="toast-body">
                    ${message}
                </div>
            </div>
        `;

        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 3000);
    }

    // Proceed to checkout
    proceedToCheckout() {
        const cart = this.getCart();

        if (cart.length === 0) {
            this.showSuccessMessage('Your cart is empty');
            return;
        }

        // Check if user is logged in
        if (!window.authManager || !window.authManager.currentUser) {
            this.showSuccessMessage('Please log in to checkout');
            return;
        }

        // Create a pending order record for the buyer dashboard before opening payment
        try {
            const user = window.authManager.currentUser;
            const ordersKey = 'user_orders';
            const existing = JSON.parse(localStorage.getItem(ordersKey) || '[]');
            const orderIdNumeric = Date.now();
            const orderRecord = {
                id: orderIdNumeric,
                code: null,
                userId: user.id,
                created_at: new Date().toISOString(),
                status: 'pending',
                total_amount: this.getCartTotal(),
                items: cart.map(i => ({
                    product_id: Number(i.id) || null,
                    name: i.name,
                    quantity: i.quantity || 1,
                    unit_price: i.price || 0,
                    businessName: i.businessName || '',
                    image: i.image || ''
                }))
            };
            existing.unshift(orderRecord);
            localStorage.setItem(ordersKey, JSON.stringify(existing));
        } catch (_) {}

        // Close cart modal first, then open payment after it fully hides to avoid backdrop conflicts
        const cartModalEl = document.getElementById('cartModal');
        const cartModal = cartModalEl ? bootstrap.Modal.getInstance(cartModalEl) : null;
        const openPayment = () => {
            // Safety cleanup
            document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
            document.body.classList.remove('modal-open');
            document.body.style.removeProperty('overflow');
            document.body.style.removeProperty('padding-right');

            if (typeof window.showMoMoPaymentModal === 'function') {
                window.showMoMoPaymentModal(cart);
            } else if (typeof showMoMoPaymentModal === 'function') {
                showMoMoPaymentModal(cart);
            } else {
                console.error('MoMo payment modal function not found');
                if (typeof showAlert === 'function') {
                    showAlert('Payment module unavailable. Please refresh and try again.', 'danger');
                }
            }
        };

        if (cartModal && cartModalEl) {
            const onHidden = () => {
                cartModalEl.removeEventListener('hidden.bs.modal', onHidden);
                openPayment();
            };
            cartModalEl.addEventListener('hidden.bs.modal', onHidden);
            cartModal.hide();
        } else {
            openPayment();
        }
    }
}

// Initialize cart manager
window.cartManager = new CartManager();

// Export individual functions for backward compatibility
window.addToCart = function(productId) {
    // Find the product from current page context
    let product = null;
    
    // Try to get from business page
    if (typeof currentBusinessProducts !== 'undefined' && currentBusinessProducts) {
        product = currentBusinessProducts.find(p => p.id === productId);
    }
    
    // Try to get from main page
    if (!product && typeof getAllBusinesses === 'function') {
        const businesses = getAllBusinesses();
        for (const business of businesses) {
            // This would need to be expanded based on how products are stored in main page
            if (business.products) {
                product = business.products.find(p => p.id === productId);
                if (product) break;
            }
        }
    }
    
    if (product) {
        window.cartManager.addToCart(product);
    } else {
        console.error('Product not found:', productId);
    }
};

window.showCart = function(event) {
    window.cartManager.showCart(event);
};

window.updateCartQuantity = function(itemId, newQuantity) {
    window.cartManager.updateQuantity(itemId, newQuantity);
    
    // Refresh cart display if modal is open
    const cartModal = bootstrap.Modal.getInstance(document.getElementById('cartModal'));
    if (cartModal) {
        setTimeout(() => window.cartManager.showCart(new Event('click')), 100);
    }
};

window.removeFromCart = function(itemId) {
    window.cartManager.removeFromCart(itemId);
    
    // Refresh cart display if modal is open
    const cartModal = bootstrap.Modal.getInstance(document.getElementById('cartModal'));
    if (cartModal) {
        setTimeout(() => window.cartManager.showCart(new Event('click')), 100);
    }
};

window.proceedToCheckout = function() {
    window.cartManager.proceedToCheckout();
};
