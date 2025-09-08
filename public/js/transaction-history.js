// Transaction History Management for KNUST Enterprise Hub

class TransactionHistoryManager {
    constructor() {
        this.transactions = this.loadTransactions();
        this.initializeTransactionSystem();
    }
    
    // Load transactions from localStorage
    loadTransactions() {
        return JSON.parse(localStorage.getItem('transactions') || '[]');
    }
    
    // Save transactions to localStorage
    saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }
    
    // Initialize transaction system
    initializeTransactionSystem() {
        this.setupTransactionModal();
    }
    
    // Add new transaction
    addTransaction(orderData) {
        const transaction = {
            id: 'TXN' + Date.now(),
            orderId: orderData.orderId,
            userId: window.authManager?.currentUser?.id,
            userName: window.authManager?.currentUser?.name || 'Unknown User',
            items: orderData.items,
            total: orderData.total,
            paymentMethod: orderData.paymentMethod,
            paymentDetails: orderData.paymentDetails,
            deliveryLocation: orderData.deliveryLocation,
            status: 'completed',
            type: 'purchase',
            timestamp: new Date().toISOString(),
            businessIds: [...new Set(orderData.items.map(item => item.businessId))],
            estimatedDelivery: orderData.estimatedDelivery
        };
        
        this.transactions.unshift(transaction);
        this.saveTransactions();
        
        console.log('Transaction added:', transaction);
        return transaction;
    }
    
    // Get user transactions
    getUserTransactions(userId) {
        return this.transactions.filter(t => t.userId === userId);
    }
    
    // Get business transactions (for sellers)
    getBusinessTransactions(businessId) {
        return this.transactions.filter(t => 
            t.businessIds && t.businessIds.includes(businessId)
        );
    }
    
    // Setup transaction modal
    setupTransactionModal() {
        // Add transaction history button to user profile
        this.addTransactionHistoryButton();
    }
    
    // Add transaction history button to profile
    addTransactionHistoryButton() {
        // This will be called when profile modal is shown
        const profileContent = document.querySelector('#profileModal .modal-body');
        if (profileContent && window.authManager && window.authManager.currentUser) {
            const historyButton = document.createElement('button');
            historyButton.className = 'btn btn-outline-success w-100 mt-2';
            historyButton.innerHTML = '<i class="fas fa-history me-2"></i>Transaction History';
            historyButton.onclick = () => this.showTransactionHistory();
            
            // Add after role upgrade button if not already present
            if (!profileContent.querySelector('.transaction-history-btn')) {
                historyButton.classList.add('transaction-history-btn');
                profileContent.appendChild(historyButton);
            }
        }
    }
    
    // Show transaction history modal
    showTransactionHistory() {
        const currentUser = window.authManager?.currentUser;
        if (!currentUser) {
            showAlert('Please log in to view transaction history', 'warning');
            return;
        }
        
        const userTransactions = this.getUserTransactions(currentUser.id);
        
        const modalHTML = `
            <div class="modal fade" id="transactionHistoryModal" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header bg-success text-white">
                            <h5 class="modal-title">
                                <i class="fas fa-history me-2"></i>Transaction History
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            ${this.renderTransactionHistory(userTransactions)}
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-outline-success" onclick="exportTransactions()">
                                <i class="fas fa-download me-2"></i>Export History
                            </button>
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        const modal = new bootstrap.Modal(document.getElementById('transactionHistoryModal'));
        modal.show();
        
        // Remove modal from DOM when hidden
        document.getElementById('transactionHistoryModal').addEventListener('hidden.bs.modal', () => {
            document.getElementById('transactionHistoryModal').remove();
        });
    }
    
    // Render transaction history
    renderTransactionHistory(transactions) {
        if (transactions.length === 0) {
            return `
                <div class="text-center py-5">
                    <i class="fas fa-receipt fa-4x text-muted mb-3"></i>
                    <h4>No Transaction History</h4>
                    <p class="text-muted">You haven't made any purchases yet. Start shopping to see your transaction history here!</p>
                    <button class="btn btn-success" onclick="window.location.reload()">
                        <i class="fas fa-shopping-cart me-2"></i>Start Shopping
                    </button>
                </div>
            `;
        }
        
        // Group transactions by month
        const groupedTransactions = this.groupTransactionsByMonth(transactions);
        
        let html = `
            <div class="row mb-4">
                <div class="col-md-4">
                    <div class="card text-center">
                        <div class="card-body">
                            <h3 class="text-success">${transactions.length}</h3>
                            <p class="text-muted mb-0">Total Orders</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card text-center">
                        <div class="card-body">
                            <h3 class="text-success">GH₵${this.calculateTotalSpent(transactions).toFixed(2)}</h3>
                            <p class="text-muted mb-0">Total Spent</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card text-center">
                        <div class="card-body">
                            <h3 class="text-success">${this.getUniqueBusinessCount(transactions)}</h3>
                            <p class="text-muted mb-0">Businesses Supported</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Add filter buttons
        html += `
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div>
                    <button class="btn btn-outline-success btn-sm active" onclick="filterTransactions('all')">All</button>
                    <button class="btn btn-outline-success btn-sm" onclick="filterTransactions('purchase')">Purchases</button>
                    <button class="btn btn-outline-success btn-sm" onclick="filterTransactions('recent')">Recent</button>
                </div>
                <div class="input-group" style="width: 300px;">
                    <input type="text" class="form-control" placeholder="Search transactions..." id="transactionSearch">
                    <button class="btn btn-outline-success" type="button">
                        <i class="fas fa-search"></i>
                    </button>
                </div>
            </div>
        `;
        
        // Add transactions by month
        Object.entries(groupedTransactions).forEach(([month, monthTransactions]) => {
            html += `
                <div class="transaction-month mb-4">
                    <h6 class="text-success mb-3">
                        <i class="fas fa-calendar me-2"></i>${month}
                        <span class="badge bg-success ms-2">${monthTransactions.length} orders</span>
                    </h6>
                    <div class="transaction-list">
                        ${monthTransactions.map(transaction => this.renderTransactionCard(transaction)).join('')}
                    </div>
                </div>
            `;
        });
        
        return html;
    }
    
    // Group transactions by month
    groupTransactionsByMonth(transactions) {
        const grouped = {};
        
        transactions.forEach(transaction => {
            const date = new Date(transaction.timestamp);
            const monthKey = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
            
            if (!grouped[monthKey]) {
                grouped[monthKey] = [];
            }
            grouped[monthKey].push(transaction);
        });
        
        return grouped;
    }
    
    // Render individual transaction card
    renderTransactionCard(transaction) {
        const date = new Date(transaction.timestamp).toLocaleDateString();
        const time = new Date(transaction.timestamp).toLocaleTimeString();
        
        return `
            <div class="card mb-3 transaction-card" data-transaction-id="${transaction.id}">
                <div class="card-body">
                    <div class="row align-items-center">
                        <div class="col-md-2">
                            <div class="text-center">
                                <i class="fas fa-shopping-cart fa-2x text-success mb-2"></i>
                                <div class="small text-muted">${date}</div>
                                <div class="small text-muted">${time}</div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <h6 class="mb-1">Order #${transaction.orderId}</h6>
                            <div class="small text-muted mb-2">
                                <i class="fas fa-store me-1"></i>
                                ${transaction.items.length} items from ${this.getUniqueBusinessCount([transaction])} business(es)
                            </div>
                            <div class="items-preview">
                                ${transaction.items.slice(0, 3).map(item => 
                                    `<span class="badge bg-light text-dark me-1">${item.name}</span>`
                                ).join('')}
                                ${transaction.items.length > 3 ? `<span class="text-muted">+${transaction.items.length - 3} more</span>` : ''}
                            </div>
                        </div>
                        <div class="col-md-2 text-center">
                            <div class="h5 text-success mb-1">GH₵${transaction.total.toFixed(2)}</div>
                            <div class="small text-muted">${transaction.paymentMethod}</div>
                        </div>
                        <div class="col-md-2 text-center">
                            <span class="badge ${this.getStatusBadgeClass(transaction.status)} mb-2">${transaction.status.toUpperCase()}</span>
                            <div>
                                <button class="btn btn-outline-success btn-sm" onclick="viewTransactionDetails('${transaction.id}')">
                                    <i class="fas fa-eye me-1"></i>Details
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Get status badge class
    getStatusBadgeClass(status) {
        const classes = {
            'completed': 'bg-success',
            'pending': 'bg-warning',
            'cancelled': 'bg-danger',
            'refunded': 'bg-info'
        };
        return classes[status] || 'bg-secondary';
    }
    
    // Calculate total spent
    calculateTotalSpent(transactions) {
        return transactions.reduce((total, transaction) => total + transaction.total, 0);
    }
    
    // Get unique business count
    getUniqueBusinessCount(transactions) {
        const businessIds = new Set();
        transactions.forEach(transaction => {
            if (transaction.businessIds) {
                transaction.businessIds.forEach(id => businessIds.add(id));
            }
        });
        return businessIds.size;
    }
    
    // View transaction details
    viewTransactionDetails(transactionId) {
        const transaction = this.transactions.find(t => t.id === transactionId);
        if (!transaction) return;
        
        const modalHTML = `
            <div class="modal fade" id="transactionDetailModal" tabindex="-1" aria-hidden="true">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header bg-success text-white">
                            <h5 class="modal-title">
                                <i class="fas fa-receipt me-2"></i>Transaction Details
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6>Order Information</h6>
                                    <table class="table table-sm">
                                        <tr><td><strong>Order ID:</strong></td><td>#${transaction.orderId}</td></tr>
                                        <tr><td><strong>Transaction ID:</strong></td><td>${transaction.id}</td></tr>
                                        <tr><td><strong>Date:</strong></td><td>${new Date(transaction.timestamp).toLocaleString()}</td></tr>
                                        <tr><td><strong>Status:</strong></td><td><span class="badge ${this.getStatusBadgeClass(transaction.status)}">${transaction.status.toUpperCase()}</span></td></tr>
                                        <tr><td><strong>Total Amount:</strong></td><td class="text-success fw-bold">GH₵${transaction.total.toFixed(2)}</td></tr>
                                    </table>
                                </div>
                                <div class="col-md-6">
                                    <h6>Payment Information</h6>
                                    <table class="table table-sm">
                                        <tr><td><strong>Payment Method:</strong></td><td>${transaction.paymentMethod}</td></tr>
                                        <tr><td><strong>Phone Number:</strong></td><td>+233${transaction.paymentDetails?.phone || 'N/A'}</td></tr>
                                        <tr><td><strong>Delivery Location:</strong></td><td>${transaction.deliveryLocation || 'N/A'}</td></tr>
                                        <tr><td><strong>Estimated Delivery:</strong></td><td>${transaction.estimatedDelivery || 'N/A'}</td></tr>
                                    </table>
                                </div>
                            </div>
                            
                            <h6 class="mt-4">Items Ordered</h6>
                            <div class="table-responsive">
                                <table class="table">
                                    <thead>
                                        <tr>
                                            <th>Item</th>
                                            <th>Business</th>
                                            <th>Quantity</th>
                                            <th>Price</th>
                                            <th>Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${transaction.items.map(item => `
                                            <tr>
                                                <td>
                                                    <div class="d-flex align-items-center">
                                                        <img src="${item.image || 'https://via.placeholder.com/40'}" 
                                                             alt="${item.name}" class="rounded me-2" style="width: 40px; height: 40px; object-fit: cover;">
                                                        <span>${item.name}</span>
                                                    </div>
                                                </td>
                                                <td>${item.businessName}</td>
                                                <td>${item.quantity}</td>
                                                <td>GH₵${item.price.toFixed(2)}</td>
                                                <td>GH₵${(item.price * item.quantity).toFixed(2)}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                    <tfoot>
                                        <tr class="table-success">
                                            <th colspan="4">Total Amount</th>
                                            <th>GH₵${transaction.total.toFixed(2)}</th>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-outline-success" onclick="downloadReceipt('${transaction.id}')">
                                <i class="fas fa-download me-2"></i>Download Receipt
                            </button>
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        const modal = new bootstrap.Modal(document.getElementById('transactionDetailModal'));
        modal.show();
        
        // Remove modal from DOM when hidden
        document.getElementById('transactionDetailModal').addEventListener('hidden.bs.modal', () => {
            document.getElementById('transactionDetailModal').remove();
        });
    }
    
    // Generate sample transactions for demo
    generateSampleTransactions(userId) {
        const sampleTransactions = [
            {
                id: 'TXN' + (Date.now() - 86400000),
                orderId: 'KNH' + (Date.now() - 86400000).toString().slice(-6),
                userId: userId,
                userName: 'Sample User',
                items: [
                    { name: 'Jollof Rice with Chicken', businessName: 'Mama Akos Kitchen', quantity: 2, price: 15, image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300' },
                    { name: 'Fried Rice Special', businessName: 'Mama Akos Kitchen', quantity: 1, price: 18, image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300' }
                ],
                total: 48,
                paymentMethod: 'MTN MoMo',
                paymentDetails: { phone: '501234567' },
                deliveryLocation: 'Unity Hall',
                status: 'completed',
                type: 'purchase',
                timestamp: new Date(Date.now() - 86400000).toISOString(),
                businessIds: [1],
                estimatedDelivery: '30-60 minutes'
            },
            {
                id: 'TXN' + (Date.now() - 172800000),
                orderId: 'KNH' + (Date.now() - 172800000).toString().slice(-6),
                userId: userId,
                userName: 'Sample User',
                items: [
                    { name: 'KNUST Branded T-Shirt', businessName: 'Campus Fashion', quantity: 1, price: 35, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300' }
                ],
                total: 35,
                paymentMethod: 'Vodafone Cash',
                paymentDetails: { phone: '502345678' },
                deliveryLocation: 'Main Campus',
                status: 'completed',
                type: 'purchase',
                timestamp: new Date(Date.now() - 172800000).toISOString(),
                businessIds: [2],
                estimatedDelivery: '2-3 hours'
            }
        ];
        
        sampleTransactions.forEach(transaction => {
            if (!this.transactions.find(t => t.id === transaction.id)) {
                this.transactions.push(transaction);
            }
        });
        
        this.saveTransactions();
    }
}

// Global functions
window.viewTransactionDetails = function(transactionId) {
    window.transactionHistoryManager.viewTransactionDetails(transactionId);
}

window.filterTransactions = function(filter) {
    // Update active button
    document.querySelectorAll('.btn-outline-success').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    const transactions = document.querySelectorAll('.transaction-card');
    
    transactions.forEach(transaction => {
        let show = true;
        
        if (filter === 'recent') {
            const transactionDate = new Date(transaction.querySelector('.small').textContent);
            const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
            show = transactionDate > weekAgo;
        }
        // Add more filters as needed
        
        transaction.style.display = show ? 'block' : 'none';
    });
}

window.exportTransactions = function() {
    const transactions = window.transactionHistoryManager.getUserTransactions(window.authManager?.currentUser?.id);
    const csvContent = window.transactionHistoryManager.exportToCSV(transactions);
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = 'transaction-history.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    
    showAlert('Transaction history exported successfully!', 'success');
}

window.downloadReceipt = function(transactionId) {
    showAlert('Receipt download feature will be available soon!', 'info');
}

// Add export to CSV method
TransactionHistoryManager.prototype.exportToCSV = function(transactions) {
    const headers = ['Transaction ID', 'Order ID', 'Date', 'Total', 'Payment Method', 'Status', 'Items'];
    const rows = transactions.map(t => [
        t.id,
        t.orderId,
        new Date(t.timestamp).toLocaleDateString(),
        t.total.toFixed(2),
        t.paymentMethod,
        t.status,
        t.items.map(item => `${item.name} (${item.quantity})`).join('; ')
    ]);
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
};

// Initialize transaction history manager
window.transactionHistoryManager = new TransactionHistoryManager();

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Add sample transactions for demo
    if (window.authManager && window.authManager.currentUser) {
        window.transactionHistoryManager.generateSampleTransactions(window.authManager.currentUser.id);
    }
});
