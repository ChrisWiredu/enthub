// Centralized MoMo Payment Modal
window.showMoMoPaymentModal = function(cart) {
    try {
        const items = Array.isArray(cart) ? cart : [];
        const total = items.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0);

        const orderSummary = items.map(item => `
            <div class="d-flex justify-content-between align-items-center mb-2">
                <div>
                    <strong>${item.name}</strong> x${item.quantity || 1}<br>
                    <small class="text-muted">${item.businessName || ''}</small>
                </div>
                <span class="text-success fw-bold">GH₵${((Number(item.price || 0) * Number(item.quantity || 1))).toFixed(2)}</span>
            </div>
        `).join('');

        const modalHTML = `
            <div class="modal fade" id="momoPaymentModal" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header" style="background: linear-gradient(45deg, #ffc107, #ff8f00); color: white;">
                            <h5 class="modal-title">
                                <i class="fas fa-mobile-alt me-2"></i>MoMo Payment
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6 class="text-success"><i class="fas fa-receipt me-2"></i>Order Summary</h6>
                                    <div class="border rounded p-3 mb-3" style="background: #f8f9fa;">
                                        ${orderSummary || '<div class="text-muted">Your cart is empty.</div>'}
                                        <hr>
                                        <div class="d-flex justify-content-between fw-bold text-success fs-5">
                                            <span>Total Amount</span>
                                            <span>GH₵${total.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <h6 class="text-success"><i class="fas fa-credit-card me-2"></i>Payment Details</h6>
                                    <form id="momoPaymentForm">
                                        <div class="mb-3">
                                            <label class="form-label fw-bold">Mobile Network *</label>
                                            <select class="form-select" id="mobileNetwork" required>
                                                <option value="">Select Your Network</option>
                                                <option value="mtn">🟡 MTN MoMo</option>
                                                <option value="vodafone">🔴 Vodafone Cash</option>
                                                <option value="airteltigo">🔵 AirtelTigo Money</option>
                                            </select>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label fw-bold">Phone Number *</label>
                                            <div class="input-group">
                                                <span class="input-group-text bg-success text-white">+233</span>
                                                <input type="tel" class="form-control" id="momoPhone" placeholder="Enter phone number" maxlength="9" required>
                                            </div>
                                            <small class="text-muted">Enter your mobile money number</small>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label fw-bold">Delivery Location *</label>
                                            <select class="form-select" id="deliveryLocation" required>
                                                <option value="">Select Campus Location</option>
                                                <option value="unity_hall">🏠 Unity Hall</option>
                                                <option value="independence_hall">🏠 Independence Hall</option>
                                                <option value="republic_hall">🏠 Republic Hall</option>
                                                <option value="katanga">🏠 Katanga</option>
                                                <option value="brunei">🏠 Brunei</option>
                                                <option value="campus_main">🎓 Main Campus</option>
                                                <option value="coe">⚙️ College of Engineering</option>
                                                <option value="cos">🔬 College of Science</option>
                                                <option value="cass">📚 CASS</option>
                                                <option value="library">📖 Main Library</option>
                                            </select>
                                        </div>
                                        <div class="alert alert-warning">
                                            <i class="fas fa-info-circle me-2"></i>
                                            <strong>Payment Process:</strong><br>
                                            1. Click "Pay Now" to proceed<br>
                                            2. You'll receive a prompt on your phone<br>
                                            3. Enter your MoMo PIN to confirm<br>
                                            4. Payment confirmation in 30 seconds
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                <i class="fas fa-times me-2"></i>Cancel
                            </button>
                            <button type="button" class="btn btn-warning btn-lg" id="momoPayNowBtn" style="background: linear-gradient(45deg, #ffc107, #ff8f00); border: none;">
                                <i class="fas fa-mobile-alt me-2"></i>Pay GH₵${total.toFixed(2)} Now
                            </button>
                        </div>
                    </div>
                </div>
            </div>`;

        // Remove existing modal if any
        const existing = document.getElementById('momoPaymentModal');
        if (existing) existing.remove();

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        const modalEl = document.getElementById('momoPaymentModal');
        const modal = new bootstrap.Modal(modalEl);
        modal.show();

        const payBtn = document.getElementById('momoPayNowBtn');
        payBtn?.addEventListener('click', () => processMoMoPayment(items));

        modalEl.addEventListener('hidden.bs.modal', () => modalEl.remove());
    } catch (e) {
        console.error('Failed to show payment modal:', e);
    }
};

window.processMoMoPayment = function(cart) {
    const form = document.getElementById('momoPaymentForm');
    if (!form?.checkValidity()) { form?.reportValidity?.(); return; }

    const network = document.getElementById('mobileNetwork').value;
    const phone = document.getElementById('momoPhone').value;
    const location = document.getElementById('deliveryLocation').value;

    const button = document.getElementById('momoPayNowBtn');
    const originalText = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Sending Payment Request...';

    setTimeout(() => {
        button.innerHTML = '<i class="fas fa-clock me-2"></i>Waiting for PIN Entry...';
        setTimeout(async () => {
            button.innerHTML = '<i class="fas fa-check-circle me-2"></i>Processing Payment...';
            try {
                // Create backend order (best-effort)
                const token = localStorage.getItem('token');
                const userId = window.authManager?.currentUser?.id;
                const businessId = cart.find(i => i.businessId)?.businessId || null;
                const total = cart.reduce((s, i) => s + (i.price * (i.quantity || 1)), 0);
                const items = cart.map(i => ({ product_id: Number(i.id) || null, quantity: i.quantity || 1, unit_price: i.price || 0 }));
                if (token && userId && businessId && items.length > 0) {
                    await fetch('/api/orders', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        credentials: 'include',
                        body: JSON.stringify({
                            user_id: userId,
                            business_id: businessId,
                            items,
                            total_amount: total,
                            delivery_address: location,
                            delivery_instructions: '',
                            payment_method: (network || '').toUpperCase() + ' MoMo'
                        })
                    }).catch(() => {});
                }
            } catch (_) {}

            setTimeout(() => {
                const modal = bootstrap.Modal.getInstance(document.getElementById('momoPaymentModal'));
                modal?.hide();

                // Record transaction if available
                if (window.transactionHistoryManager) {
                    const orderId = 'KNH' + Date.now().toString().slice(-6);
                    window.transactionHistoryManager.addTransaction({
                        orderId,
                        items: cart,
                        total: cart.reduce((s, i) => s + (i.price * (i.quantity || 1)), 0),
                        paymentMethod: (network || '').toUpperCase() + ' MoMo',
                        paymentDetails: { phone },
                        deliveryLocation: location,
                        estimatedDelivery: '30-60 minutes'
                    });
                }

                // Update pending order status to completed for buyer dashboard
                try {
                    const ordersKey = 'user_orders';
                    const orders = JSON.parse(localStorage.getItem(ordersKey) || '[]');
                    if (Array.isArray(orders) && orders.length) {
                        // The most recent pending order is the one we created pre-payment
                        const idx = orders.findIndex(o => o && o.status === 'pending');
                        if (idx !== -1) {
                            orders[idx].status = 'completed';
                            orders[idx].code = 'KNH' + orders[idx].id.toString().slice(-6);
                            localStorage.setItem(ordersKey, JSON.stringify(orders));
                        }
                    }
                } catch (_) {}

                // Clear cart
                if (window.cartManager) {
                    window.cartManager.clearCart();
                } else {
                    localStorage.removeItem('cart');
                }

                // Success modal
                const successHTML = `
                    <div class="modal fade" id="orderSuccessModal" tabindex="-1" aria-hidden="true">
                        <div class="modal-dialog modal-dialog-centered">
                            <div class="modal-content">
                                <div class="modal-header bg-success text-white">
                                    <h5 class="modal-title"><i class="fas fa-check-circle me-2"></i>Payment Successful!</h5>
                                </div>
                                <div class="modal-body text-center py-4">
                                    <i class="fas fa-check-circle fa-4x text-success mb-3"></i>
                                    <h4 class="text-success">Order Confirmed!</h4>
                                    <p class="text-muted">Your payment was processed successfully and your order is being prepared.</p>
                                    <div class="d-grid gap-2 mt-3">
                                        <button class="btn btn-success btn-lg" onclick="window.location.href='index.html'">
                                            <i class="fas fa-home me-2"></i>Continue Shopping
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>`;

                const existingSuccess = document.getElementById('orderSuccessModal');
                existingSuccess?.remove();
                document.body.insertAdjacentHTML('beforeend', successHTML);
                const successModal = new bootstrap.Modal(document.getElementById('orderSuccessModal'), { backdrop: 'static', keyboard: false });
                successModal.show();
                document.getElementById('orderSuccessModal').addEventListener('hidden.bs.modal', (e) => e.target.remove());

                // Reset button state (in case modal reopens)
                button.disabled = false;
                button.innerHTML = originalText;
            }, 1500);
        }, 2500);
    }, 1500);
};


