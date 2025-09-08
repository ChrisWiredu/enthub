const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { authenticateToken } = require('../middleware/auth');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'knust_enterprise_hub',
  password: process.env.DB_PASSWORD || 'yourpassword',
  port: process.env.DB_PORT || 5432,
});

// Get customers for a seller's business
router.get('/customers', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Get user's businesses
        const businessQuery = await pool.query(
            'SELECT id FROM businesses WHERE owner_id = $1',
            [userId]
        );
        
        if (businessQuery.rows.length === 0) {
            return res.json([]);
        }
        
        const businessIds = businessQuery.rows.map(b => b.id);
        
        // Get customers with their analytics
        const customersQuery = await pool.query(`
            SELECT DISTINCT 
                u.id,
                u.first_name,
                u.last_name,
                u.email,
                u.phone_number,
                u.profile_picture_url,
                ca.total_orders,
                ca.total_spent,
                ca.last_order_date,
                ca.first_order_date,
                ca.average_order_value,
                ca.satisfaction_score,
                ca.last_interaction
            FROM users u
            INNER JOIN orders o ON u.id = o.user_id
            LEFT JOIN customer_analytics ca ON u.id = ca.customer_id AND ca.business_id = ANY($1)
            WHERE o.business_id = ANY($1)
            ORDER BY ca.total_spent DESC NULLS LAST, ca.last_order_date DESC NULLS LAST
        `, [businessIds]);
        
        // Get customer tags
        const tagsQuery = await pool.query(`
            SELECT customer_id, business_id, tag_name, tag_color
            FROM customer_tags
            WHERE business_id = ANY($1)
        `, [businessIds]);
        
        // Group tags by customer
        const customerTags = {};
        tagsQuery.rows.forEach(tag => {
            if (!customerTags[tag.customer_id]) {
                customerTags[tag.customer_id] = [];
            }
            customerTags[tag.customer_id].push({
                name: tag.tag_name,
                color: tag.tag_color
            });
        });
        
        // Format response
        const customers = customersQuery.rows.map(customer => ({
            id: customer.id,
            name: `${customer.first_name} ${customer.last_name}`,
            email: customer.email,
            phone: customer.phone_number,
            profilePicture: customer.profile_picture_url,
            totalOrders: customer.total_orders || 0,
            totalSpent: parseFloat(customer.total_spent || 0),
            lastOrderDate: customer.last_order_date,
            firstOrderDate: customer.first_order_date,
            averageOrderValue: parseFloat(customer.average_order_value || 0),
            satisfactionScore: parseFloat(customer.satisfaction_score || 0),
            lastInteraction: customer.last_interaction,
            tags: customerTags[customer.id] || []
        }));
        
        res.json(customers);
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
});

// Get customer details with order history
router.get('/customers/:customerId', authenticateToken, async (req, res) => {
    try {
        const { customerId } = req.params;
        const userId = req.user.id;
        
        // Verify seller owns business that has orders from this customer
        const businessQuery = await pool.query(`
            SELECT DISTINCT b.id, b.name
            FROM businesses b
            INNER JOIN orders o ON b.id = o.business_id
            WHERE b.owner_id = $1 AND o.user_id = $2
        `, [userId, customerId]);
        
        if (businessQuery.rows.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        
        // Get customer info
        const customerQuery = await pool.query(
            'SELECT id, first_name, last_name, email, phone_number, profile_picture_url FROM users WHERE id = $1',
            [customerId]
        );
        
        if (customerQuery.rows.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        
        const customer = customerQuery.rows[0];
        
        // Get customer analytics for each business
        const analyticsQuery = await pool.query(`
            SELECT 
                ca.business_id,
                b.name as business_name,
                ca.total_orders,
                ca.total_spent,
                ca.last_order_date,
                ca.first_order_date,
                ca.average_order_value,
                ca.satisfaction_score,
                ca.last_interaction
            FROM customer_analytics ca
            INNER JOIN businesses b ON ca.business_id = b.id
            WHERE ca.customer_id = $1 AND ca.business_id = ANY($2)
        `, [customerId, businessQuery.rows.map(b => b.id)]);
        
        // Get order history
        const ordersQuery = await pool.query(`
            SELECT 
                o.id,
                o.total_amount,
                o.status,
                o.created_at,
                o.delivery_address,
                b.name as business_name,
                b.id as business_id
            FROM orders o
            INNER JOIN businesses b ON o.business_id = b.id
            WHERE o.user_id = $1 AND o.business_id = ANY($2)
            ORDER BY o.created_at DESC
        `, [customerId, businessQuery.rows.map(b => b.id)]);
        
        // Get customer tags
        const tagsQuery = await pool.query(`
            SELECT ct.tag_name, ct.tag_color, b.name as business_name
            FROM customer_tags ct
            INNER JOIN businesses b ON ct.business_id = b.id
            WHERE ct.customer_id = $1 AND ct.business_id = ANY($2)
        `, [customerId, businessQuery.rows.map(b => b.id)]);
        
        // Get recent interactions
        const interactionsQuery = await pool.query(`
            SELECT 
                ci.id,
                ci.interaction_type,
                ci.subject,
                ci.message,
                ci.created_at,
                ci.is_read,
                sender.first_name as sender_name,
                receiver.first_name as receiver_name
            FROM customer_interactions ci
            INNER JOIN users sender ON ci.sender_id = sender.id
            INNER JOIN users receiver ON ci.receiver_id = receiver.id
            WHERE (ci.sender_id = $1 OR ci.receiver_id = $1) 
            AND ci.business_id = ANY($2)
            ORDER BY ci.created_at DESC
            LIMIT 10
        `, [customerId, businessQuery.rows.map(b => b.id)]);
        
        res.json({
            customer: {
                id: customer.id,
                name: `${customer.first_name} ${customer.last_name}`,
                email: customer.email,
                phone: customer.phone_number,
                profilePicture: customer.profile_picture_url
            },
            analytics: analyticsQuery.rows.map(a => ({
                businessId: a.business_id,
                businessName: a.business_name,
                totalOrders: a.total_orders || 0,
                totalSpent: parseFloat(a.total_spent || 0),
                lastOrderDate: a.last_order_date,
                firstOrderDate: a.first_order_date,
                averageOrderValue: parseFloat(a.average_order_value || 0),
                satisfactionScore: parseFloat(a.satisfaction_score || 0),
                lastInteraction: a.last_interaction
            })),
            orders: ordersQuery.rows.map(o => ({
                id: o.id,
                totalAmount: parseFloat(o.total_amount),
                status: o.status,
                createdAt: o.created_at,
                deliveryAddress: o.delivery_address,
                businessName: o.business_name,
                businessId: o.business_id
            })),
            tags: tagsQuery.rows.map(t => ({
                name: t.tag_name,
                color: t.tag_color,
                businessName: t.business_name
            })),
            interactions: interactionsQuery.rows.map(i => ({
                id: i.id,
                type: i.interaction_type,
                subject: i.subject,
                message: i.message,
                createdAt: i.created_at,
                isRead: i.is_read,
                senderName: i.sender_name,
                receiverName: i.receiver_name
            }))
        });
    } catch (error) {
        console.error('Error fetching customer details:', error);
        res.status(500).json({ error: 'Failed to fetch customer details' });
    }
});

// Send message to customer
router.post('/customers/:customerId/message', authenticateToken, async (req, res) => {
    try {
        const { customerId } = req.params;
        const { subject, message, interactionType = 'message' } = req.body;
        const userId = req.user.id;
        
        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }
        
        // Verify seller has business relationship with customer
        const businessQuery = await pool.query(`
            SELECT DISTINCT b.id
            FROM businesses b
            INNER JOIN orders o ON b.id = o.business_id
            WHERE b.owner_id = $1 AND o.user_id = $2
        `, [userId, customerId]);
        
        if (businessQuery.rows.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        
        // Create interaction record
        const interactionQuery = await pool.query(`
            INSERT INTO customer_interactions 
            (sender_id, receiver_id, business_id, interaction_type, subject, message)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, created_at
        `, [userId, customerId, businessQuery.rows[0].id, interactionType, subject, message]);
        
        // Update last interaction timestamp
        await pool.query(`
            UPDATE customer_analytics 
            SET last_interaction = CURRENT_TIMESTAMP
            WHERE customer_id = $1 AND business_id = $2
        `, [customerId, businessQuery.rows[0].id]);
        
        res.json({
            id: interactionQuery.rows[0].id,
            message: 'Message sent successfully',
            createdAt: interactionQuery.rows[0].created_at
        });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

// Add tag to customer
router.post('/customers/:customerId/tags', authenticateToken, async (req, res) => {
    try {
        const { customerId } = req.params;
        const { tagName, tagColor = '#007bff', businessId } = req.body;
        const userId = req.user.id;
        
        if (!tagName || !businessId) {
            return res.status(400).json({ error: 'Tag name and business ID are required' });
        }
        
        // Verify seller owns the business
        const businessQuery = await pool.query(
            'SELECT id FROM businesses WHERE id = $1 AND owner_id = $2',
            [businessId, userId]
        );
        
        if (businessQuery.rows.length === 0) {
            return res.status(404).json({ error: 'Business not found' });
        }
        
        // Add tag
        await pool.query(`
            INSERT INTO customer_tags (customer_id, business_id, tag_name, tag_color)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (customer_id, business_id, tag_name) DO NOTHING
        `, [customerId, businessId, tagName, tagColor]);
        
        res.json({ message: 'Tag added successfully' });
    } catch (error) {
        console.error('Error adding tag:', error);
        res.status(500).json({ error: 'Failed to add tag' });
    }
});

// Remove tag from customer
router.delete('/customers/:customerId/tags/:tagName', authenticateToken, async (req, res) => {
    try {
        const { customerId, tagName } = req.params;
        const { businessId } = req.query;
        const userId = req.user.id;
        
        if (!businessId) {
            return res.status(400).json({ error: 'Business ID is required' });
        }
        
        // Verify seller owns the business
        const businessQuery = await pool.query(
            'SELECT id FROM businesses WHERE id = $1 AND owner_id = $2',
            [businessId, userId]
        );
        
        if (businessQuery.rows.length === 0) {
            return res.status(404).json({ error: 'Business not found' });
        }
        
        // Remove tag
        await pool.query(`
            DELETE FROM customer_tags 
            WHERE customer_id = $1 AND business_id = $2 AND tag_name = $3
        `, [customerId, businessId, tagName]);
        
        res.json({ message: 'Tag removed successfully' });
    } catch (error) {
        console.error('Error removing tag:', error);
        res.status(500).json({ error: 'Failed to remove tag' });
    }
});

// Get disputes (admin only)
router.get('/disputes', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Check if user is admin
        const adminCheck = await pool.query(`
            SELECT r.name FROM roles r
            INNER JOIN user_roles ur ON r.id = ur.role_id
            WHERE ur.user_id = $1 AND r.name = 'admin'
        `, [userId]);
        
        if (adminCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Admin access required' });
        }
        
        // Get disputes with related information
        const disputesQuery = await pool.query(`
            SELECT 
                d.id,
                d.title,
                d.description,
                d.dispute_type,
                d.status,
                d.priority,
                d.resolution_notes,
                d.created_at,
                d.resolved_at,
                buyer.first_name as buyer_name,
                buyer.last_name as buyer_last_name,
                buyer.email as buyer_email,
                seller.first_name as seller_name,
                seller.last_name as seller_last_name,
                seller.email as seller_email,
                b.name as business_name,
                o.id as order_id,
                o.total_amount as order_amount,
                resolver.first_name as resolver_name,
                resolver.last_name as resolver_last_name
            FROM disputes d
            INNER JOIN users buyer ON d.buyer_id = buyer.id
            INNER JOIN users seller ON d.seller_id = seller.id
            INNER JOIN businesses b ON d.business_id = b.id
            INNER JOIN orders o ON d.order_id = o.id
            LEFT JOIN users resolver ON d.resolved_by = resolver.id
            ORDER BY 
                CASE d.priority 
                    WHEN 'urgent' THEN 1 
                    WHEN 'high' THEN 2 
                    WHEN 'medium' THEN 3 
                    WHEN 'low' THEN 4 
                END,
                d.created_at DESC
        `);
        
        const disputes = disputesQuery.rows.map(dispute => ({
            id: dispute.id,
            title: dispute.title,
            description: dispute.description,
            type: dispute.dispute_type,
            status: dispute.status,
            priority: dispute.priority,
            resolutionNotes: dispute.resolution_notes,
            createdAt: dispute.created_at,
            resolvedAt: dispute.resolved_at,
            buyer: {
                name: `${dispute.buyer_name} ${dispute.buyer_last_name}`,
                email: dispute.buyer_email
            },
            seller: {
                name: `${dispute.seller_name} ${dispute.seller_last_name}`,
                email: dispute.seller_email
            },
            business: {
                name: dispute.business_name
            },
            order: {
                id: dispute.order_id,
                amount: parseFloat(dispute.order_amount)
            },
            resolver: dispute.resolver_name ? 
                `${dispute.resolver_name} ${dispute.resolver_last_name}` : null
        }));
        
        res.json(disputes);
    } catch (error) {
        console.error('Error fetching disputes:', error);
        res.status(500).json({ error: 'Failed to fetch disputes' });
    }
});

// Update dispute status (admin only)
router.put('/disputes/:disputeId', authenticateToken, async (req, res) => {
    try {
        const { disputeId } = req.params;
        const { status, resolutionNotes } = req.body;
        const userId = req.user.id;
        
        // Check if user is admin
        const adminCheck = await pool.query(`
            SELECT r.name FROM roles r
            INNER JOIN user_roles ur ON r.id = ur.role_id
            WHERE ur.user_id = $1 AND r.name = 'admin'
        `, [userId]);
        
        if (adminCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Admin access required' });
        }
        
        // Update dispute
        const updateQuery = await pool.query(`
            UPDATE disputes 
            SET status = $1, 
                resolution_notes = $2, 
                resolved_by = $3,
                resolved_at = CASE WHEN $1 IN ('resolved', 'closed') THEN CURRENT_TIMESTAMP ELSE resolved_at END,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING id, status, resolved_at
        `, [status, resolutionNotes, userId, disputeId]);
        
        if (updateQuery.rows.length === 0) {
            return res.status(404).json({ error: 'Dispute not found' });
        }
        
        res.json({
            id: updateQuery.rows[0].id,
            status: updateQuery.rows[0].status,
            resolvedAt: updateQuery.rows[0].resolved_at,
            message: 'Dispute updated successfully'
        });
    } catch (error) {
        console.error('Error updating dispute:', error);
        res.status(500).json({ error: 'Failed to update dispute' });
    }
});

// Create dispute (buyer only)
router.post('/disputes', authenticateToken, async (req, res) => {
    try {
        const { orderId, title, description, disputeType, priority = 'medium' } = req.body;
        const userId = req.user.id;
        
        if (!orderId || !title || !description || !disputeType) {
            return res.status(400).json({ error: 'Order ID, title, description, and dispute type are required' });
        }
        
        // Verify order belongs to user and get business info
        const orderQuery = await pool.query(`
            SELECT o.id, o.business_id, b.owner_id as seller_id
            FROM orders o
            INNER JOIN businesses b ON o.business_id = b.id
            WHERE o.id = $1 AND o.user_id = $2
        `, [orderId, userId]);
        
        if (orderQuery.rows.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }
        
        const order = orderQuery.rows[0];
        
        // Create dispute
        const disputeQuery = await pool.query(`
            INSERT INTO disputes 
            (buyer_id, seller_id, order_id, business_id, title, description, dispute_type, priority)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING id, created_at
        `, [userId, order.seller_id, orderId, order.business_id, title, description, disputeType, priority]);
        
        res.status(201).json({
            id: disputeQuery.rows[0].id,
            message: 'Dispute created successfully',
            createdAt: disputeQuery.rows[0].created_at
        });
    } catch (error) {
        console.error('Error creating dispute:', error);
        res.status(500).json({ error: 'Failed to create dispute' });
    }
});

// Get customer analytics summary for seller
router.get('/analytics/customers', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Get user's businesses
        const businessQuery = await pool.query(
            'SELECT id, name FROM businesses WHERE owner_id = $1',
            [userId]
        );
        
        if (businessQuery.rows.length === 0) {
            return res.json({
                totalCustomers: 0,
                newCustomers: 0,
                repeatCustomers: 0,
                averageOrderValue: 0,
                topCustomers: [],
                customerSegments: []
            });
        }
        
        const businessIds = businessQuery.rows.map(b => b.id);
        
        // Get customer analytics summary
        const analyticsQuery = await pool.query(`
            SELECT 
                COUNT(DISTINCT ca.customer_id) as total_customers,
                COUNT(DISTINCT CASE WHEN ca.first_order_date >= CURRENT_DATE - INTERVAL '30 days' THEN ca.customer_id END) as new_customers,
                COUNT(DISTINCT CASE WHEN ca.total_orders > 1 THEN ca.customer_id END) as repeat_customers,
                AVG(ca.average_order_value) as avg_order_value
            FROM customer_analytics ca
            WHERE ca.business_id = ANY($1)
        `, [businessIds]);
        
        // Get top customers
        const topCustomersQuery = await pool.query(`
            SELECT 
                u.first_name,
                u.last_name,
                u.email,
                ca.total_orders,
                ca.total_spent,
                ca.last_order_date
            FROM customer_analytics ca
            INNER JOIN users u ON ca.customer_id = u.id
            WHERE ca.business_id = ANY($1)
            ORDER BY ca.total_spent DESC
            LIMIT 10
        `, [businessIds]);
        
        // Get customer segments
        const segmentsQuery = await pool.query(`
            SELECT 
                CASE 
                    WHEN ca.total_spent >= 500 THEN 'High Value'
                    WHEN ca.total_spent >= 100 THEN 'Medium Value'
                    ELSE 'Low Value'
                END as segment,
                COUNT(*) as count
            FROM customer_analytics ca
            WHERE ca.business_id = ANY($1)
            GROUP BY segment
            ORDER BY count DESC
        `, [businessIds]);
        
        const analytics = analyticsQuery.rows[0];
        const topCustomers = topCustomersQuery.rows.map(customer => ({
            name: `${customer.first_name} ${customer.last_name}`,
            email: customer.email,
            totalOrders: customer.total_orders,
            totalSpent: parseFloat(customer.total_spent),
            lastOrderDate: customer.last_order_date
        }));
        
        const customerSegments = segmentsQuery.rows.map(segment => ({
            segment: segment.segment,
            count: parseInt(segment.count)
        }));
        
        res.json({
            totalCustomers: parseInt(analytics.total_customers || 0),
            newCustomers: parseInt(analytics.new_customers || 0),
            repeatCustomers: parseInt(analytics.repeat_customers || 0),
            averageOrderValue: parseFloat(analytics.avg_order_value || 0),
            topCustomers,
            customerSegments
        });
    } catch (error) {
        console.error('Error fetching customer analytics:', error);
        res.status(500).json({ error: 'Failed to fetch customer analytics' });
    }
});

module.exports = router;
