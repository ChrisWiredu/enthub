// Admin routes (MVP)
const express = require('express');
const { Pool } = require('pg');
const { config } = require('../config/env');
const { authenticateToken } = require('../middleware/auth');
const { authorizeRole } = require('../middleware/rbac');

const router = express.Router();
const pool = new Pool(config.database);

// Guard: admin only
const adminOnly = [authenticateToken, authorizeRole('admin')];
async function writeAudit(adminId, action, targetType, targetId, detail) {
  try {
    await pool.query(
      'INSERT INTO admin_audit_logs (admin_id, action, target_type, target_id, detail) VALUES ($1,$2,$3,$4,$5)',
      [adminId, action, targetType, targetId || null, detail || null]
    );
  } catch (_) {}
}

// SELLERS (verification queue)
router.get('/sellers', adminOnly, async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.username, u.email, u.student_id_url AS "studentIdUrl", u.is_seller_verified AS "isSellerVerified",
             uv.id AS "verificationId", uv.images_base64 AS "verificationImages", uv.status AS "verificationStatus", uv.created_at AS "verificationCreatedAt"
      FROM users u
      LEFT JOIN user_verifications uv ON u.id = uv.user_id AND uv.role = 'seller' AND uv.status = 'pending'
      WHERE ARRAY['seller']::text[] && u.roles
      ORDER BY u.created_at DESC
    `);
    res.json(result.rows);
  } catch (e) {
    console.error('Admin GET /sellers error:', e);
    res.status(500).json({ error: 'Failed to fetch sellers' });
  }
});

router.put('/sellers/:id/verify', adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const upd = await pool.query('UPDATE users SET is_seller_verified = true, updated_at = NOW() WHERE id = $1 RETURNING id', [id]);
    if (upd.rows.length === 0) return res.status(404).json({ error: 'Seller not found' });
    res.json({ message: 'Seller verified' });
  } catch (e) {
    console.error('Admin PUT /sellers/:id/verify error:', e);
    res.status(500).json({ error: 'Failed to verify seller' });
  }
});

// Reject seller verification (clear submitted ID and keep unverified)
router.put('/sellers/:id/reject', adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};
    const upd = await pool.query('UPDATE users SET is_seller_verified = false, student_id_url = NULL, updated_at = NOW() WHERE id = $1 RETURNING id', [id]);
    if (upd.rows.length === 0) return res.status(404).json({ error: 'Seller not found' });
    writeAudit(req.user.id, 'reject_seller', 'user', id, reason || null);
    res.json({ message: 'Seller verification rejected' });
  } catch (e) {
    console.error('Admin PUT /sellers/:id/reject error:', e);
    res.status(500).json({ error: 'Failed to reject seller' });
  }
});

// Bulk verify sellers
router.put('/sellers/verify-bulk', adminOnly, async (req, res) => {
  try {
    const { ids } = req.body || {};
    if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids array required' });
    const q = `UPDATE users SET is_seller_verified = true, updated_at = NOW() WHERE id = ANY($1::int[]) RETURNING id`;
    const upd = await pool.query(q, [ids.map(Number)]);
    upd.rows.forEach(r => writeAudit(req.user.id, 'verify_seller', 'user', r.id, 'bulk'));
    res.json({ message: 'Sellers verified', count: upd.rowCount });
  } catch (e) {
    console.error('Admin PUT /sellers/verify-bulk error:', e);
    res.status(500).json({ error: 'Failed to bulk verify sellers' });
  }
});

// BUSINESS VERIFICATION MANAGEMENT
router.get('/business-verifications', adminOnly, async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT bv.*, b.name as business_name, u.username, u.email
      FROM business_verifications bv
      JOIN businesses b ON b.id = bv.business_id
      JOIN users u ON u.id = bv.user_id
      ORDER BY bv.created_at DESC
    `);
    res.json(result.rows);
  } catch (e) {
    console.error('Admin GET /business-verifications error:', e);
    res.status(500).json({ error: 'Failed to fetch business verifications' });
  }
});

router.put('/business-verifications/:id', adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'approved' | 'rejected'
    
    if (!['approved','rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      // Update verification status
      const updated = await client.query(
        `UPDATE business_verifications SET status = $1, reviewer_id = $2, reviewed_at = NOW() WHERE id = $3 RETURNING *`,
        [status, req.user.id, id]
      );
      
      if (updated.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Business verification not found' });
      }
      
      // If approved, mark business as verified
      if (status === 'approved') {
        const verification = updated.rows[0];
        await client.query(
          'UPDATE businesses SET is_verified = true, updated_at = NOW() WHERE id = $1',
          [verification.business_id]
        );
      }
      
      await client.query('COMMIT');
      res.json(updated.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  } catch (e) {
    console.error('Admin PUT /business-verifications/:id error:', e);
    res.status(500).json({ error: 'Failed to update business verification' });
  }
});

// BUSINESS VERIFICATIONS (pending businesses)
router.get('/pending-businesses', adminOnly, async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT b.*, u.username, u.email
      FROM businesses b
      JOIN users u ON u.id = b.owner_id
      WHERE b.is_verified = false AND b.is_active = true
      ORDER BY b.created_at DESC
    `);
    res.json(result.rows);
  } catch (e) {
    console.error('Admin GET /pending-businesses error:', e);
    res.status(500).json({ error: 'Failed to fetch pending businesses' });
  }
});

// USERS
router.get('/users', adminOnly, async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, username, email, roles, is_suspended, created_at
      FROM users
      ORDER BY created_at DESC
    `);
    res.json(result.rows);
  } catch (e) {
    console.error('Admin GET /users error:', e);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

router.delete('/users/:id', adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const del = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
    if (del.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    writeAudit(req.user.id, 'delete_user', 'user', id, null);
    res.json({ message: 'User deleted' });
  } catch (e) {
// Suspend/Unsuspend user
router.put('/users/:id/suspend', adminOnly, async (req, res) => {
  try {
    const { id } = req.params; const { suspend = true } = req.body || {};
    const upd = await pool.query('UPDATE users SET is_suspended = $1, updated_at = NOW() WHERE id = $2 RETURNING id, is_suspended', [!!suspend, id]);
    if (upd.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    writeAudit(req.user.id, suspend ? 'suspend_user' : 'unsuspend_user', 'user', id, null);
    res.json({ message: suspend ? 'User suspended' : 'User unsuspended' });
  } catch (e) {
    console.error('Admin PUT /users/:id/suspend error:', e);
    res.status(500).json({ error: 'Failed to update user suspension' });
  }
});

// Update user roles (replace roles array and sync user_roles mapping)
router.put('/users/:id/roles', adminOnly, async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params; const { roles } = req.body || {};
    if (!Array.isArray(roles)) return res.status(400).json({ error: 'roles array required' });
    await client.query('BEGIN');
    const upd = await client.query('UPDATE users SET roles = $1, updated_at = NOW() WHERE id = $2 RETURNING id, roles', [roles, id]);
    if (upd.rows.length === 0) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'User not found' }); }
    const roleRows = await client.query('SELECT id, name FROM roles WHERE name = ANY($1::text[])', [roles]);
    await client.query('DELETE FROM user_roles WHERE user_id = $1', [id]);
    for (const r of roleRows.rows) {
      await client.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [id, r.id]);
    }
    await client.query('COMMIT');
    writeAudit(req.user.id, 'update_user_roles', 'user', id, roles.join(','));
    res.json({ message: 'Roles updated', user: upd.rows[0] });
  } catch (e) {
    await (async () => { try { await client.query('ROLLBACK'); } catch (_) {} })();
    console.error('Admin PUT /users/:id/roles error:', e);
    res.status(500).json({ error: 'Failed to update roles' });
  } finally {
    client.release();
  }
});
    console.error('Admin DELETE /users/:id error:', e);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// BUSINESSES
router.get('/businesses', adminOnly, async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT b.id, b.name, b.business_type, b.is_verified, b.is_active, b.created_at,
             u.username AS owner_username, u.id AS owner_id,
             bv.images_base64 AS "verificationImages", bv.status AS "verificationStatus", 
             bv.created_at AS "verificationCreatedAt", bv.id AS "verificationId"
      FROM businesses b
      LEFT JOIN users u ON u.id = b.owner_id
      LEFT JOIN business_verifications bv ON b.id = bv.business_id AND bv.status = 'pending'
      ORDER BY b.created_at DESC
    `);
    res.json(result.rows);
  } catch (e) {
    console.error('Admin GET /businesses error:', e);
    res.status(500).json({ error: 'Failed to fetch businesses' });
  }
});

router.put('/businesses/:id/approve', adminOnly, async (req, res) => {
  try {
    const { id } = req.params; const { note } = req.body || {};
    const upd = await pool.query('UPDATE businesses SET is_verified = true, updated_at = NOW() WHERE id = $1 RETURNING id', [id]);
    if (upd.rows.length === 0) return res.status(404).json({ error: 'Business not found' });
    writeAudit(req.user.id, 'approve_business', 'business', id, note || null);
    res.json({ message: 'Business approved' });
  } catch (e) {
    console.error('Admin PUT /businesses/:id/approve error:', e);
    res.status(500).json({ error: 'Failed to approve business' });
  }
});

router.delete('/businesses/:id', adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const del = await pool.query('DELETE FROM businesses WHERE id = $1 RETURNING id', [id]);
    if (del.rows.length === 0) return res.status(404).json({ error: 'Business not found' });
    writeAudit(req.user.id, 'delete_business', 'business', id, null);
    res.json({ message: 'Business deleted' });
  } catch (e) {
    console.error('Admin DELETE /businesses/:id error:', e);
    res.status(500).json({ error: 'Failed to delete business' });
  }
});

// PRODUCTS
router.get('/products', adminOnly, async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.id, p.name, p.price, p.is_available,
             b.name AS business_name, b.id AS business_id,
             u.username AS owner_username, u.id AS owner_id
      FROM products p
      LEFT JOIN businesses b ON b.id = p.business_id
      LEFT JOIN users u ON u.id = b.owner_id
      ORDER BY p.created_at DESC
    `);
    res.json(result.rows);
  } catch (e) {
    console.error('Admin GET /products error:', e);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Toggle product availability
router.put('/products/:id/availability', adminOnly, async (req, res) => {
  try {
    const { id } = req.params; const { available } = req.body || {};
    if (typeof available === 'undefined') return res.status(400).json({ error: 'available is required' });
    const upd = await pool.query('UPDATE products SET is_available = $1, updated_at = NOW() WHERE id = $2 RETURNING id, is_available', [!!available, id]);
    if (upd.rows.length === 0) return res.status(404).json({ error: 'Product not found' });
    writeAudit(req.user.id, available ? 'enable_product' : 'disable_product', 'product', id, null);
    res.json({ message: 'Availability updated', product: upd.rows[0] });
  } catch (e) {
    console.error('Admin PUT /products/:id/availability error:', e);
    res.status(500).json({ error: 'Failed to update availability' });
  }
});

router.delete('/products/:id', adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const del = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
    if (del.rows.length === 0) return res.status(404).json({ error: 'Product not found' });
    writeAudit(req.user.id, 'delete_product', 'product', id, null);
    res.json({ message: 'Product deleted' });
  } catch (e) {
    console.error('Admin DELETE /products/:id error:', e);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// ORDERS
router.get('/orders', adminOnly, async (req, res) => {
  try {
    const { status, from, to } = req.query;
    const params = [];
    let where = '1=1';
    if (status) { params.push(status); where += ` AND o.status = $${params.length}`; }
    if (from) { params.push(from); where += ` AND o.created_at >= $${params.length}`; }
    if (to) { params.push(to); where += ` AND o.created_at <= $${params.length}`; }
    const q = `
      SELECT o.*, u.username as user_username, b.name as business_name
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      LEFT JOIN businesses b ON b.id = o.business_id
      WHERE ${where}
      ORDER BY o.created_at DESC
      LIMIT 500
    `;
    const result = await pool.query(q, params);
    res.json(result.rows);
  } catch (e) {
    console.error('Admin GET /orders error:', e);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Order items detail
router.get('/orders/:id/items', adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const q = `
      SELECT oi.id, oi.product_id, p.name as product_name, oi.quantity, oi.unit_price
      FROM order_items oi
      LEFT JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = $1
      ORDER BY oi.id ASC
    `;
    const result = await pool.query(q, [id]);
    res.json(result.rows);
  } catch (e) {
    console.error('Admin GET /orders/:id/items error:', e);
    res.status(500).json({ error: 'Failed to fetch order items' });
  }
});

router.put('/orders/:id/cancel', adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const upd = await pool.query('UPDATE orders SET status = \"cancelled\", updated_at = NOW() WHERE id = $1 RETURNING id', [id]);
    if (upd.rows.length === 0) return res.status(404).json({ error: 'Order not found' });
    writeAudit(req.user.id, 'cancel_order', 'order', id, null);
    res.json({ message: 'Order cancelled' });
  } catch (e) {
    console.error('Admin PUT /orders/:id/cancel error:', e);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
});

router.delete('/orders/:id', adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const del = await pool.query('DELETE FROM orders WHERE id = $1 RETURNING id', [id]);
    if (del.rows.length === 0) return res.status(404).json({ error: 'Order not found' });
    writeAudit(req.user.id, 'delete_order', 'order', id, null);
    res.json({ message: 'Order deleted' });
  } catch (e) {
    console.error('Admin DELETE /orders/:id error:', e);
    res.status(500).json({ error: 'Failed to delete order' });
  }
});

// AUDIT LOGS
router.get('/audit-logs', adminOnly, async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT l.*, u.username as admin_username
      FROM admin_audit_logs l
      LEFT JOIN users u ON u.id = l.admin_id
      ORDER BY l.created_at DESC
      LIMIT 200
    `);
    res.json(result.rows);
  } catch (e) {
    console.error('Admin GET /audit-logs error:', e);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

module.exports = router;


