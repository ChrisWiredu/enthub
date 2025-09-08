// CRM (Customer Relationship Management) Module for Seller Dashboard

class CRMManager {
    constructor() {
        this.customers = [];
        this.customerAnalytics = null;
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.filteredCustomers = [];
        this.currentFilter = 'all';
        this.searchTerm = '';
        
        this.initializeCRM();
    }
    
    async initializeCRM() {
        try {
            await this.loadCustomerAnalytics();
            await this.loadCustomers();
            this.setupEventListeners();
        } catch (error) {
            console.error('Error initializing CRM:', error);
            this.showError('Failed to initialize CRM system');
        }
    }
    
    async loadCustomerAnalytics() {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/crm/analytics/customers', {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                credentials: 'include'
            });
            
            if (response.ok) {
                this.customerAnalytics = await response.json();
                this.updateAnalyticsCards();
            } else {
                console.error('Failed to load customer analytics');
            }
        } catch (error) {
            console.error('Error loading customer analytics:', error);
        }
    }
    
    async loadCustomers() {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/crm/customers', {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                credentials: 'include'
            });
            
            if (response.ok) {
                this.customers = await response.json();
                this.filteredCustomers = [...this.customers];
                this.renderCustomers();
            } else {
                this.showError('Failed to load customers');
            }
        } catch (error) {
            console.error('Error loading customers:', error);
            this.showError('Failed to load customers');
        }
    }
    
    updateAnalyticsCards() {
        if (!this.customerAnalytics) return;
        
        document.getElementById('totalCustomers').textContent = this.customerAnalytics.totalCustomers || 0;
        document.getElementById('newCustomers').textContent = this.customerAnalytics.newCustomers || 0;
        document.getElementById('repeatCustomers').textContent = this.customerAnalytics.repeatCustomers || 0;
        document.getElementById('avgOrderValue').textContent = `GHS ${(this.customerAnalytics.averageOrderValue || 0).toFixed(2)}`;
    }
    
    renderCustomers() {
        const container = document.getElementById('customers-list');
        if (!container) return;
        
        if (this.filteredCustomers.length === 0) {
            container.innerHTML = `
                <div class="text-center py-5">
                    <i class="fas fa-users fa-3x text-muted mb-3"></i>
                    <h5 class="text-muted">No customers found</h5>
                    <p class="text-muted">Start selling to see your customers here!</p>
                </div>
            `;
            return;
        }
        
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const pageCustomers = this.filteredCustomers.slice(startIndex, endIndex);
        
        container.innerHTML = pageCustomers.map(customer => this.renderCustomerCard(customer)).join('');
        this.renderPagination();
    }
    
    renderCustomerCard(customer) {
        const lastOrderDate = customer.lastOrderDate ? 
            new Date(customer.lastOrderDate).toLocaleDateString() : 'Never';
        
        const tagsHtml = customer.tags.map(tag => 
            `<span class="badge me-1" style="background-color: ${tag.color}">${tag.name}</span>`
        ).join('');
        
        return `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="row align-items-center">
                        <div class="col-md-2">
                            <div class="d-flex align-items-center">
                                <div class="avatar-sm bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3">
                                    ${customer.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h6 class="mb-0">${customer.name}</h6>
                                    <small class="text-muted">${customer.email}</small>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <div class="text-center">
                                <div class="fw-bold text-success">${customer.totalOrders}</div>
                                <small class="text-muted">Orders</small>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <div class="text-center">
                                <div class="fw-bold text-primary">GHS ${customer.totalSpent.toFixed(2)}</div>
                                <small class="text-muted">Total Spent</small>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <div class="text-center">
                                <div class="fw-bold text-info">${lastOrderDate}</div>
                                <small class="text-muted">Last Order</small>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <div class="text-center">
                                ${tagsHtml || '<small class="text-muted">No tags</small>'}
                            </div>
                        </div>
                        <div class="col-md-2">
                            <div class="btn-group" role="group">
                                <button class="btn btn-outline-primary btn-sm" onclick="crmManager.viewCustomerDetails(${customer.id})" title="View Details">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn btn-outline-success btn-sm" onclick="crmManager.messageCustomer(${customer.id})" title="Send Message">
                                    <i class="fas fa-envelope"></i>
                                </button>
                                <button class="btn btn-outline-secondary btn-sm" onclick="crmManager.addTagToCustomer(${customer.id})" title="Add Tag">
                                    <i class="fas fa-tag"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    renderPagination() {
        const container = document.getElementById('customers-pagination');
        if (!container) return;
        
        const totalPages = Math.ceil(this.filteredCustomers.length / this.itemsPerPage);
        
        if (totalPages <= 1) {
            container.innerHTML = '';
            return;
        }
        
        let paginationHtml = '<nav><ul class="pagination">';
        
        // Previous button
        paginationHtml += `
            <li class="page-item ${this.currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="crmManager.goToPage(${this.currentPage - 1})">Previous</a>
            </li>
        `;
        
        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            if (i === this.currentPage || i === 1 || i === totalPages || (i >= this.currentPage - 2 && i <= this.currentPage + 2)) {
                paginationHtml += `
                    <li class="page-item ${i === this.currentPage ? 'active' : ''}">
                        <a class="page-link" href="#" onclick="crmManager.goToPage(${i})">${i}</a>
                    </li>
                `;
            } else if (i === this.currentPage - 3 || i === this.currentPage + 3) {
                paginationHtml += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
        }
        
        // Next button
        paginationHtml += `
            <li class="page-item ${this.currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="crmManager.goToPage(${this.currentPage + 1})">Next</a>
            </li>
        `;
        
        paginationHtml += '</ul></nav>';
        container.innerHTML = paginationHtml;
    }
    
    goToPage(page) {
        const totalPages = Math.ceil(this.filteredCustomers.length / this.itemsPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderCustomers();
        }
    }
    
    async viewCustomerDetails(customerId) {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/crm/customers/${customerId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                credentials: 'include'
            });
            
            if (response.ok) {
                const customerData = await response.json();
                this.showCustomerDetailsModal(customerData);
            } else {
                this.showError('Failed to load customer details');
            }
        } catch (error) {
            console.error('Error loading customer details:', error);
            this.showError('Failed to load customer details');
        }
    }
    
    showCustomerDetailsModal(customerData) {
        const modal = new bootstrap.Modal(document.getElementById('customerDetailsModal'));
        const content = document.getElementById('customer-details-content');
        
        const ordersHtml = customerData.orders.map(order => `
            <tr>
                <td>#${order.id}</td>
                <td>${order.businessName}</td>
                <td>GHS ${order.totalAmount.toFixed(2)}</td>
                <td><span class="badge bg-${this.getStatusColor(order.status)}">${order.status}</span></td>
                <td>${new Date(order.createdAt).toLocaleDateString()}</td>
            </tr>
        `).join('');
        
        const interactionsHtml = customerData.interactions.map(interaction => `
            <div class="card mb-2">
                <div class="card-body p-3">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="mb-1">${interaction.subject || 'No Subject'}</h6>
                            <p class="mb-1 text-muted">${interaction.message}</p>
                            <small class="text-muted">
                                ${interaction.senderName} → ${interaction.receiverName} • 
                                ${new Date(interaction.createdAt).toLocaleString()}
                            </small>
                        </div>
                        <span class="badge bg-secondary">${interaction.type}</span>
                    </div>
                </div>
            </div>
        `).join('');
        
        content.innerHTML = `
            <div class="row">
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-body text-center">
                            <div class="avatar-lg bg-primary text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3">
                                ${customerData.customer.name.charAt(0).toUpperCase()}
                            </div>
                            <h5>${customerData.customer.name}</h5>
                            <p class="text-muted">${customerData.customer.email}</p>
                            <p class="text-muted">${customerData.customer.phone || 'No phone'}</p>
                        </div>
                    </div>
                    
                    <div class="card mt-3">
                        <div class="card-header">
                            <h6 class="mb-0">Customer Analytics</h6>
                        </div>
                        <div class="card-body">
                            ${customerData.analytics.map(analytics => `
                                <div class="mb-3">
                                    <h6>${analytics.businessName}</h6>
                                    <div class="row text-center">
                                        <div class="col-6">
                                            <div class="fw-bold text-success">${analytics.totalOrders}</div>
                                            <small class="text-muted">Orders</small>
                                        </div>
                                        <div class="col-6">
                                            <div class="fw-bold text-primary">GHS ${analytics.totalSpent.toFixed(2)}</div>
                                            <small class="text-muted">Spent</small>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                
                <div class="col-md-8">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">Order History</h6>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table table-sm">
                                    <thead>
                                        <tr>
                                            <th>Order ID</th>
                                            <th>Business</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${ordersHtml}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card mt-3">
                        <div class="card-header">
                            <h6 class="mb-0">Recent Interactions</h6>
                        </div>
                        <div class="card-body">
                            ${interactionsHtml || '<p class="text-muted">No interactions yet</p>'}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        modal.show();
    }
    
    messageCustomer(customerId) {
        document.getElementById('messageCustomerId').value = customerId;
        document.getElementById('messageSubject').value = '';
        document.getElementById('messageContent').value = '';
        document.getElementById('messageType').value = 'message';
        
        const modal = new bootstrap.Modal(document.getElementById('messageCustomerModal'));
        modal.show();
    }
    
    async sendCustomerMessage() {
        try {
            const customerId = document.getElementById('messageCustomerId').value;
            const subject = document.getElementById('messageSubject').value;
            const message = document.getElementById('messageContent').value;
            const type = document.getElementById('messageType').value;
            
            if (!message.trim()) {
                this.showError('Message content is required');
                return;
            }
            
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/crm/customers/${customerId}/message`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    subject: subject.trim(),
                    message: message.trim(),
                    interactionType: type
                })
            });
            
            if (response.ok) {
                this.showSuccess('Message sent successfully');
                bootstrap.Modal.getInstance(document.getElementById('messageCustomerModal')).hide();
                document.getElementById('messageCustomerForm').reset();
            } else {
                this.showError('Failed to send message');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            this.showError('Failed to send message');
        }
    }
    
    addTagToCustomer(customerId) {
        // For now, we'll use the first business ID. In a real app, you'd let the user choose.
        const businessId = this.userBusinesses && this.userBusinesses.length > 0 ? this.userBusinesses[0].id : 1;
        
        document.getElementById('tagCustomerId').value = customerId;
        document.getElementById('tagBusinessId').value = businessId;
        document.getElementById('tagName').value = '';
        document.getElementById('tagColor').value = '#007bff';
        
        const modal = new bootstrap.Modal(document.getElementById('addTagModal'));
        modal.show();
    }
    
    async addCustomerTag() {
        try {
            const customerId = document.getElementById('tagCustomerId').value;
            const businessId = document.getElementById('tagBusinessId').value;
            const tagName = document.getElementById('tagName').value;
            const tagColor = document.getElementById('tagColor').value;
            
            if (!tagName.trim()) {
                this.showError('Tag name is required');
                return;
            }
            
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/crm/customers/${customerId}/tags`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    tagName: tagName.trim(),
                    tagColor: tagColor,
                    businessId: businessId
                })
            });
            
            if (response.ok) {
                this.showSuccess('Tag added successfully');
                bootstrap.Modal.getInstance(document.getElementById('addTagModal')).hide();
                document.getElementById('addTagForm').reset();
                await this.loadCustomers(); // Refresh the customer list
            } else {
                this.showError('Failed to add tag');
            }
        } catch (error) {
            console.error('Error adding tag:', error);
            this.showError('Failed to add tag');
        }
    }
    
    searchCustomers(searchTerm) {
        this.searchTerm = searchTerm.toLowerCase();
        this.applyFilters();
    }
    
    filterCustomers(filter) {
        this.currentFilter = filter;
        this.applyFilters();
    }
    
    applyFilters() {
        this.filteredCustomers = this.customers.filter(customer => {
            // Search filter
            const matchesSearch = !this.searchTerm || 
                customer.name.toLowerCase().includes(this.searchTerm) ||
                customer.email.toLowerCase().includes(this.searchTerm);
            
            // Category filter
            let matchesFilter = true;
            switch (this.currentFilter) {
                case 'high-value':
                    matchesFilter = customer.totalSpent > 100;
                    break;
                case 'repeat':
                    matchesFilter = customer.totalOrders > 1;
                    break;
                case 'recent':
                    const thirtyDaysAgo = new Date();
                    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                    matchesFilter = customer.lastOrderDate && new Date(customer.lastOrderDate) > thirtyDaysAgo;
                    break;
                case 'new':
                    const thirtyDaysAgoNew = new Date();
                    thirtyDaysAgoNew.setDate(thirtyDaysAgoNew.getDate() - 30);
                    matchesFilter = customer.firstOrderDate && new Date(customer.firstOrderDate) > thirtyDaysAgoNew;
                    break;
            }
            
            return matchesSearch && matchesFilter;
        });
        
        this.currentPage = 1;
        this.renderCustomers();
    }
    
    async refreshCustomers() {
        await this.loadCustomerAnalytics();
        await this.loadCustomers();
        this.showSuccess('Customers refreshed successfully');
    }
    
    exportCustomers() {
        const csvContent = this.generateCustomerCSV();
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `customers-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    }
    
    generateCustomerCSV() {
        const headers = ['Name', 'Email', 'Phone', 'Total Orders', 'Total Spent', 'Last Order Date', 'First Order Date', 'Average Order Value', 'Tags'];
        const rows = this.filteredCustomers.map(customer => [
            customer.name,
            customer.email,
            customer.phone || '',
            customer.totalOrders,
            customer.totalSpent,
            customer.lastOrderDate || '',
            customer.firstOrderDate || '',
            customer.averageOrderValue,
            customer.tags.map(tag => tag.name).join('; ')
        ]);
        
        return [headers, ...rows].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
    }
    
    getStatusColor(status) {
        switch (status.toLowerCase()) {
            case 'completed': return 'success';
            case 'pending': return 'warning';
            case 'processing': return 'info';
            case 'cancelled': return 'danger';
            default: return 'secondary';
        }
    }
    
    showSuccess(message) {
        // You can integrate this with your existing notification system
        console.log('Success:', message);
        // For now, just show an alert
        alert(message);
    }
    
    showError(message) {
        // You can integrate this with your existing notification system
        console.error('Error:', message);
        // For now, just show an alert
        alert('Error: ' + message);
    }
    
    setupEventListeners() {
        // Event listeners are set up in the HTML onclick attributes
        // This method can be used for additional event listeners if needed
    }
}

// Global functions for HTML onclick handlers
window.searchCustomers = function(searchTerm) {
    if (window.crmManager) {
        window.crmManager.searchCustomers(searchTerm);
    }
};

window.filterCustomers = function(filter) {
    if (window.crmManager) {
        window.crmManager.filterCustomers(filter);
    }
};

window.refreshCustomers = function() {
    if (window.crmManager) {
        window.crmManager.refreshCustomers();
    }
};

window.exportCustomers = function() {
    if (window.crmManager) {
        window.crmManager.exportCustomers();
    }
};

window.sendCustomerMessage = function() {
    if (window.crmManager) {
        window.crmManager.sendCustomerMessage();
    }
};

window.addCustomerTag = function() {
    if (window.crmManager) {
        window.crmManager.addCustomerTag();
    }
};

// Initialize CRM when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Only initialize if we're on the seller dashboard
    if (document.getElementById('customers-section')) {
        window.crmManager = new CRMManager();
    }
});

// Export for use in other modules
window.CRMManager = CRMManager;
