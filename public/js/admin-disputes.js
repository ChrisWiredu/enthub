// Admin Disputes Management Module

class AdminDisputesManager {
    constructor() {
        this.disputes = [];
        this.filteredDisputes = [];
        this.selectedDisputes = new Set();
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.searchTerm = '';
        this.statusFilter = 'all';
        this.priorityFilter = 'all';
        
        this.initializeDisputes();
    }
    
    async initializeDisputes() {
        try {
            await this.seedMockDisputesIfEmpty();
            await this.loadDisputes();
            this.setupEventListeners();
        } catch (error) {
            console.error('Error initializing disputes:', error);
            this.showError('Failed to initialize disputes system');
        }
    }

    async seedMockDisputesIfEmpty() {
        try {
            const existing = JSON.parse(localStorage.getItem('local_admin_disputes_reviews') || '[]');
            if (Array.isArray(existing) && existing.length > 0) return;
            const now = Date.now();
            const mock = [
                { id: 1001, title: 'Late delivery', description: 'Order arrived 2 hours late', type: 'late_delivery', priority: 'medium', status: 'open', createdAt: new Date(now - 86400000).toISOString(), buyer: { name: 'Ama Serwaa', email: 'ama@example.com' }, seller: { name: 'Los Barbados', email: '' }, business: { name: 'Los Barbados' }, order: { id: 501, amount: 25.0 } },
                { id: 1002, title: 'Wrong item received', description: 'Received beef instead of chicken', type: 'wrong_item', priority: 'high', status: 'in_progress', createdAt: new Date(now - 2*86400000).toISOString(), buyer: { name: 'Kwame Mensah', email: 'kwame@example.com' }, seller: { name: 'Los Barbados', email: '' }, business: { name: 'Los Barbados' }, order: { id: 502, amount: 30.0 } },
                { id: 1003, title: 'Damaged item', description: 'Headphones arrived broken', type: 'damaged_item', priority: 'urgent', status: 'open', createdAt: new Date(now - 3*86400000).toISOString(), buyer: { name: 'Efua Asante', email: 'efua@example.com' }, seller: { name: 'Campus Gadget Hub', email: '' }, business: { name: 'Campus Gadget Hub' }, order: { id: 503, amount: 85.0 } },
                { id: 1004, title: 'Service quality issue', description: 'Hair styling did not meet expectations', type: 'service_quality', priority: 'low', status: 'resolved', createdAt: new Date(now - 5*86400000).toISOString(), buyer: { name: 'Kofi Tech', email: 'kofi@example.com' }, seller: { name: 'Campus Hair Studio', email: '' }, business: { name: 'Campus Hair Studio' }, order: { id: 504, amount: 40.0 } }
            ];
            localStorage.setItem('local_admin_disputes_reviews', JSON.stringify(mock));
        } catch (_) {}
    }
    
    async loadDisputes() {
        try {
            const token = localStorage.getItem('token');
            const headers = { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' };

            const endpoints = ['/api/admin/disputes', '/api/crm/disputes', '/api/disputes'];
            let apiDisputes = [];
            let lastStatus = '';
            for (const url of endpoints) {
                try {
                    const resp = await fetch(url, { headers, credentials: 'include' });
                    if (resp && resp.ok) {
                        apiDisputes = await resp.json();
                        lastStatus = `OK ${resp.status}`;
                        break;
                    } else if (resp) {
                        lastStatus = `${url} → HTTP ${resp.status}`;
                    }
                } catch (e) {
                    lastStatus = `${url} → ${e.message || 'network error'}`;
                }
            }

            // Merge in local buckets regardless of API availability
            let localReviewDisputes = [];
            try { localReviewDisputes = JSON.parse(localStorage.getItem('local_admin_disputes_reviews') || '[]'); } catch (_) { localReviewDisputes = []; }
            let mvpDisputes = [];
            try { mvpDisputes = JSON.parse(localStorage.getItem('mvp_disputes') || '[]'); } catch (_) { mvpDisputes = []; }
            const mappedMvp = mvpDisputes.map(d => ({
                id: d.id,
                title: d.title || 'Order Dispute',
                description: d.message || d.description || '',
                type: (d.type || 'order_dispute'),
                priority: d.priority || 'medium',
                status: d.status || 'open',
                createdAt: d.createdAt || new Date().toISOString(),
                buyer: { name: `User ${d.raisedBy || ''}`, email: '' },
                seller: { name: 'Seller', email: '' },
                business: { name: '—' },
                order: { id: d.orderId || '-', amount: 0 }
            }));

            this.disputes = [...localReviewDisputes, ...mappedMvp, ...apiDisputes];
            if (!Array.isArray(apiDisputes) || apiDisputes.length === 0) {
                try {
                    const mockExisting = JSON.parse(localStorage.getItem('local_admin_disputes_reviews') || '[]');
                    if (mockExisting.length === 0) await this.seedMockDisputesIfEmpty();
                } catch (_) {}
            }
            this.filteredDisputes = [...this.disputes];
            this.updateDisputesOverview();
            this.renderDisputes();

            if (apiDisputes.length === 0 && (localReviewDisputes.length > 0 || mappedMvp.length > 0)) {
                // show info that only local disputes are shown
                this.showError(`Showing local disputes only. API: ${lastStatus || 'unavailable'}`);
            } else if (apiDisputes.length === 0 && localReviewDisputes.length === 0 && mappedMvp.length === 0) {
                this.showError(`Failed to load disputes. ${lastStatus || ''}`);
            }
        } catch (error) {
            console.error('Error loading disputes:', error);
            // As a last resort, render local only
            let localReviewDisputes = [];
            try { localReviewDisputes = JSON.parse(localStorage.getItem('local_admin_disputes_reviews') || '[]'); } catch (_) { localReviewDisputes = []; }
            let mvpDisputes = [];
            try { mvpDisputes = JSON.parse(localStorage.getItem('mvp_disputes') || '[]'); } catch (_) { mvpDisputes = []; }
            const mappedMvp = mvpDisputes.map(d => ({
                id: d.id,
                title: d.title || 'Order Dispute',
                description: d.message || d.description || '',
                type: (d.type || 'order_dispute'),
                priority: d.priority || 'medium',
                status: d.status || 'open',
                createdAt: d.createdAt || new Date().toISOString(),
                buyer: { name: `User ${d.raisedBy || ''}`, email: '' },
                seller: { name: 'Seller', email: '' },
                business: { name: '—' },
                order: { id: d.orderId || '-', amount: 0 }
            }));
            this.disputes = [...localReviewDisputes, ...mappedMvp];
            this.filteredDisputes = [...this.disputes];
            this.updateDisputesOverview();
            this.renderDisputes();
            this.showError('Failed to load disputes');
        }
    }
    
    updateDisputesOverview() {
        const openCount = this.disputes.filter(d => d.status === 'open').length;
        const progressCount = this.disputes.filter(d => d.status === 'in_progress').length;
        const resolvedCount = this.disputes.filter(d => d.status === 'resolved').length;
        const urgentCount = this.disputes.filter(d => d.priority === 'urgent').length;
        
        document.getElementById('disputes-open').textContent = openCount;
        document.getElementById('disputes-progress').textContent = progressCount;
        document.getElementById('disputes-resolved').textContent = resolvedCount;
        document.getElementById('disputes-urgent').textContent = urgentCount;
    }
    
    renderDisputes() {
        const container = document.getElementById('disputesTableBody');
        if (!container) return;
        
        if (this.filteredDisputes.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="11" class="text-center py-4">
                        <i class="fas fa-exclamation-triangle fa-3x text-muted mb-3"></i>
                        <h5 class="text-muted">No disputes found</h5>
                        <p class="text-muted">No disputes match your current filters.</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const pageDisputes = this.filteredDisputes.slice(startIndex, endIndex);
        
        container.innerHTML = pageDisputes.map(dispute => this.renderDisputeRow(dispute)).join('');
        this.updateBulkActions();
    }
    
    renderDisputeRow(dispute) {
        const createdDate = new Date(dispute.createdAt).toLocaleDateString();
        const priorityClass = this.getPriorityClass(dispute.priority);
        const statusClass = this.getStatusClass(dispute.status);
        
        return `
            <tr>
                <td>
                    <input type="checkbox" class="dispute-checkbox" value="${dispute.id}" 
                           onchange="adminDisputesManager.toggleDisputeSelection(${dispute.id})">
                </td>
                <td><strong>#${dispute.id}</strong></td>
                <td>
                    <div class="fw-bold">${dispute.title}</div>
                    <small class="text-muted">${dispute.description.substring(0, 50)}${dispute.description.length > 50 ? '...' : ''}</small>
                </td>
                <td>
                    <div class="small">${dispute.buyer.name}</div>
                    <small class="text-muted">${dispute.buyer.email}</small>
                </td>
                <td>
                    <div class="small">${dispute.seller.name}</div>
                    <small class="text-muted">${dispute.seller.email}</small>
                </td>
                <td>
                    <div class="small">${dispute.business.name}</div>
                    <small class="text-muted">Order #${dispute.order.id}</small>
                </td>
                <td>
                    <span class="badge bg-secondary">${this.formatDisputeType(dispute.type)}</span>
                </td>
                <td>
                    <span class="badge ${priorityClass}">${dispute.priority.toUpperCase()}</span>
                </td>
                <td>
                    <span class="badge ${statusClass}">${this.formatStatus(dispute.status)}</span>
                </td>
                <td>
                    <div class="small">${createdDate}</div>
                    <small class="text-muted">${new Date(dispute.createdAt).toLocaleTimeString()}</small>
                </td>
                <td>
                    <div class="btn-group btn-group-sm" role="group">
                        <button class="btn btn-outline-primary" onclick="adminDisputesManager.viewDisputeDetails(${dispute.id})" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-outline-warning" onclick="adminDisputesManager.openUpdateModal(${dispute.id})" title="Update Status">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }
    
    async viewDisputeDetails(disputeId) {
        try {
            const dispute = this.disputes.find(d => d.id === disputeId);
            if (!dispute) {
                this.showError('Dispute not found');
                return;
            }
            
            this.showDisputeDetailsModal(dispute);
        } catch (error) {
            console.error('Error viewing dispute details:', error);
            this.showError('Failed to load dispute details');
        }
    }
    
    showDisputeDetailsModal(dispute) {
        const modal = new bootstrap.Modal(document.getElementById('disputeDetailsModal'));
        const content = document.getElementById('dispute-details-content');
        
        const createdDate = new Date(dispute.createdAt).toLocaleString();
        const resolvedDate = dispute.resolvedAt ? new Date(dispute.resolvedAt).toLocaleString() : 'Not resolved';
        
        content.innerHTML = `
            <div class="row">
                <div class="col-md-8">
                    <div class="card">
                        <div class="card-header">
                            <h5 class="mb-0">Dispute Information</h5>
                        </div>
                        <div class="card-body">
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <strong>Dispute ID:</strong> #${dispute.id}
                                </div>
                                <div class="col-md-6">
                                    <strong>Type:</strong> ${this.formatDisputeType(dispute.type)}
                                </div>
                            </div>
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <strong>Priority:</strong> 
                                    <span class="badge ${this.getPriorityClass(dispute.priority)}">${dispute.priority.toUpperCase()}</span>
                                </div>
                                <div class="col-md-6">
                                    <strong>Status:</strong> 
                                    <span class="badge ${this.getStatusClass(dispute.status)}">${this.formatStatus(dispute.status)}</span>
                                </div>
                            </div>
                            <div class="mb-3">
                                <strong>Title:</strong>
                                <p class="mt-1">${dispute.title}</p>
                            </div>
                            <div class="mb-3">
                                <strong>Description:</strong>
                                <p class="mt-1">${dispute.description}</p>
                            </div>
                            ${dispute.resolutionNotes ? `
                                <div class="mb-3">
                                    <strong>Resolution Notes:</strong>
                                    <p class="mt-1">${dispute.resolutionNotes}</p>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
                
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-header">
                            <h6 class="mb-0">Parties Involved</h6>
                        </div>
                        <div class="card-body">
                            <div class="mb-3">
                                <strong>Buyer:</strong>
                                <div class="small">${dispute.buyer.name}</div>
                                <div class="text-muted">${dispute.buyer.email}</div>
                            </div>
                            <div class="mb-3">
                                <strong>Seller:</strong>
                                <div class="small">${dispute.seller.name}</div>
                                <div class="text-muted">${dispute.seller.email}</div>
                            </div>
                            <div class="mb-3">
                                <strong>Business:</strong>
                                <div class="small">${dispute.business.name}</div>
                            </div>
                            <div class="mb-3">
                                <strong>Order:</strong>
                                <div class="small">Order #${dispute.order.id}</div>
                                <div class="text-muted">Amount: GHS ${dispute.order.amount.toFixed(2)}</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="card mt-3">
                        <div class="card-header">
                            <h6 class="mb-0">Timeline</h6>
                        </div>
                        <div class="card-body">
                            <div class="small">
                                <strong>Created:</strong> ${createdDate}
                            </div>
                            <div class="small mt-2">
                                <strong>Resolved:</strong> ${resolvedDate}
                            </div>
                            ${dispute.resolver ? `
                                <div class="small mt-2">
                                    <strong>Resolved by:</strong> ${dispute.resolver}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        modal.show();
    }
    
    openUpdateModal(disputeId) {
        const dispute = this.disputes.find(d => d.id === disputeId);
        if (!dispute) return;
        
        document.getElementById('updateDisputeId').value = disputeId;
        document.getElementById('updateDisputeStatus').value = dispute.status;
        document.getElementById('updateDisputeNotes').value = dispute.resolutionNotes || '';
        
        const modal = new bootstrap.Modal(document.getElementById('updateDisputeModal'));
        modal.show();
    }
    
    async saveDisputeUpdate() {
        try {
            const disputeId = document.getElementById('updateDisputeId').value;
            const status = document.getElementById('updateDisputeStatus').value;
            const notes = document.getElementById('updateDisputeNotes').value;
            
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/crm/disputes/${disputeId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    status: status,
                    resolutionNotes: notes
                })
            });
            
            if (response.ok) {
                this.showSuccess('Dispute updated successfully');
                bootstrap.Modal.getInstance(document.getElementById('updateDisputeModal')).hide();
                await this.loadDisputes(); // Refresh the disputes list
            } else {
                this.showError('Failed to update dispute');
            }
        } catch (error) {
            console.error('Error updating dispute:', error);
            this.showError('Failed to update dispute');
        }
    }
    
    toggleDisputeSelection(disputeId) {
        if (this.selectedDisputes.has(disputeId)) {
            this.selectedDisputes.delete(disputeId);
        } else {
            this.selectedDisputes.add(disputeId);
        }
        this.updateBulkActions();
    }
    
    disputesToggleAll() {
        const selectAllCheckbox = document.getElementById('disputesSelectAll');
        const checkboxes = document.querySelectorAll('.dispute-checkbox');
        
        if (selectAllCheckbox.checked) {
            checkboxes.forEach(checkbox => {
                checkbox.checked = true;
                this.selectedDisputes.add(parseInt(checkbox.value));
            });
        } else {
            checkboxes.forEach(checkbox => {
                checkbox.checked = false;
            });
            this.selectedDisputes.clear();
        }
        
        this.updateBulkActions();
    }
    
    updateBulkActions() {
        const bulkActionsDiv = document.getElementById('disputesBulkActions');
        const selectedCountSpan = document.getElementById('disputesSelectedCount');
        
        if (this.selectedDisputes.size > 0) {
            bulkActionsDiv.style.display = 'block';
            selectedCountSpan.textContent = `${this.selectedDisputes.size} dispute${this.selectedDisputes.size > 1 ? 's' : ''} selected`;
        } else {
            bulkActionsDiv.style.display = 'none';
        }
    }
    
    async bulkUpdateDisputes(status) {
        if (this.selectedDisputes.size === 0) {
            this.showError('No disputes selected');
            return;
        }
        
        try {
            const token = localStorage.getItem('token');
            const promises = Array.from(this.selectedDisputes).map(disputeId => 
                fetch(`/api/crm/disputes/${disputeId}`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify({
                        status: status,
                        resolutionNotes: `Bulk updated to ${status} status`
                    })
                })
            );
            
            await Promise.all(promises);
            this.showSuccess(`${this.selectedDisputes.size} disputes updated successfully`);
            this.selectedDisputes.clear();
            document.getElementById('disputesSelectAll').checked = false;
            await this.loadDisputes();
        } catch (error) {
            console.error('Error bulk updating disputes:', error);
            this.showError('Failed to update disputes');
        }
    }
    
    searchDisputes(searchTerm) {
        this.searchTerm = searchTerm.toLowerCase();
        this.applyFilters();
    }
    
    filterDisputesByStatus(status) {
        this.statusFilter = status;
        this.applyFilters();
    }
    
    filterDisputesByPriority(priority) {
        this.priorityFilter = priority;
        this.applyFilters();
    }
    
    applyFilters() {
        this.filteredDisputes = this.disputes.filter(dispute => {
            // Search filter
            const matchesSearch = !this.searchTerm || 
                dispute.title.toLowerCase().includes(this.searchTerm) ||
                dispute.description.toLowerCase().includes(this.searchTerm) ||
                dispute.buyer.name.toLowerCase().includes(this.searchTerm) ||
                dispute.seller.name.toLowerCase().includes(this.searchTerm) ||
                dispute.business.name.toLowerCase().includes(this.searchTerm);
            
            // Status filter
            const matchesStatus = this.statusFilter === 'all' || dispute.status === this.statusFilter;
            
            // Priority filter
            const matchesPriority = this.priorityFilter === 'all' || dispute.priority === this.priorityFilter;
            
            return matchesSearch && matchesStatus && matchesPriority;
        });
        
        this.currentPage = 1;
        this.renderDisputes();
    }
    
    async refreshDisputes() {
        await this.loadDisputes();
        this.showSuccess('Disputes refreshed successfully');
    }
    
    getPriorityClass(priority) {
        switch (priority) {
            case 'urgent': return 'bg-danger';
            case 'high': return 'bg-warning';
            case 'medium': return 'bg-info';
            case 'low': return 'bg-secondary';
            default: return 'bg-secondary';
        }
    }
    
    getStatusClass(status) {
        switch (status) {
            case 'open': return 'bg-warning';
            case 'in_progress': return 'bg-info';
            case 'resolved': return 'bg-success';
            case 'closed': return 'bg-secondary';
            default: return 'bg-secondary';
        }
    }
    
    formatDisputeType(type) {
        return type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
    
    formatStatus(status) {
        return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
    
    showSuccess(message) {
        console.log('Success:', message);
        // You can integrate this with your existing notification system
        alert(message);
    }
    
    showError(message) {
        console.error('Error:', message);
        // You can integrate this with your existing notification system
        alert('Error: ' + message);
    }
    
    setupEventListeners() {
        // Event listeners are set up in the HTML onclick attributes
    }
}

// Global functions for HTML onclick handlers
window.renderDisputes = function() {
    if (window.adminDisputesManager) {
        const searchTerm = document.getElementById('disputesSearch').value;
        const statusFilter = document.getElementById('disputesStatusFilter').value;
        const priorityFilter = document.getElementById('disputesPriorityFilter').value;
        
        window.adminDisputesManager.searchDisputes(searchTerm);
        window.adminDisputesManager.filterDisputesByStatus(statusFilter);
        window.adminDisputesManager.filterDisputesByPriority(priorityFilter);
    }
};

window.refreshDisputes = function() {
    if (window.adminDisputesManager) {
        window.adminDisputesManager.refreshDisputes();
    }
};

window.disputesToggleAll = function() {
    if (window.adminDisputesManager) {
        window.adminDisputesManager.disputesToggleAll();
    }
};

window.bulkUpdateDisputes = function(status) {
    if (window.adminDisputesManager) {
        window.adminDisputesManager.bulkUpdateDisputes(status);
    }
};

window.updateDisputeStatus = function(status) {
    if (window.adminDisputesManager) {
        // This would be called from the dispute details modal
        // For now, we'll just show the update modal
        console.log('Update dispute status to:', status);
    }
};

window.saveDisputeUpdate = function() {
    if (window.adminDisputesManager) {
        window.adminDisputesManager.saveDisputeUpdate();
    }
};

// Initialize disputes manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Only initialize if we're on the admin page
    if (document.getElementById('disputes-pane')) {
        window.adminDisputesManager = new AdminDisputesManager();
    }
});

// Export for use in other modules
window.AdminDisputesManager = AdminDisputesManager;
