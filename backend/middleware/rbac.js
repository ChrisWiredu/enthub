// Role-Based Access Control utilities and middleware
const { Pool } = require('pg');
const { config } = require('../config/env');

const pool = new Pool(config.database);

async function getUserRoles(userId) {
  const result = await pool.query(
    `SELECT r.name
     FROM user_roles ur
     JOIN roles r ON r.id = ur.role_id
     WHERE ur.user_id = $1`,
    [userId]
  );
  return result.rows.map(r => r.name);
}

async function getUserPermissions(userId) {
  const result = await pool.query(
    `SELECT DISTINCT p.key
     FROM user_roles ur
     JOIN role_permissions rp ON rp.role_id = ur.role_id
     JOIN permissions p ON p.id = rp.permission_id
     WHERE ur.user_id = $1`,
    [userId]
  );
  return result.rows.map(r => r.key);
}

function buildCapabilities(roles, permissions) {
  const can = new Set(permissions);
  const has = (perm) => can.has(perm) || can.has('admin:all');

  return {
    isAdmin: roles.includes('admin') || has('admin:all'),
    isSeller: roles.includes('seller'),
    isServiceProvider: roles.includes('service_provider'),
    isBuyer: roles.includes('buyer'),
    canManageBusiness: has('business:create') || has('business:update') || has('business:delete'),
    canManageProducts: has('product:create') || has('product:update') || has('product:delete'),
    canViewOrders: has('orders:read') || has('orders:manage'),
    canManageOrders: has('orders:manage'),
    permissions,
  };
}

function authorizeRole(...allowedRoles) {
  return async (req, res, next) => {
    try {
      if (!req.user?.id) return res.status(401).json({ error: 'Unauthorized' });
      const roles = await getUserRoles(req.user.id);
      if (roles.some(r => allowedRoles.includes(r))) return next();
      return res.status(403).json({ error: 'Forbidden' });
    } catch (e) {
      console.error('authorizeRole error:', e);
      return res.status(500).json({ error: 'Authorization failed' });
    }
  };
}

function authorizePermission(...requiredPermissions) {
  return async (req, res, next) => {
    try {
      if (!req.user?.id) return res.status(401).json({ error: 'Unauthorized' });
      const permissions = await getUserPermissions(req.user.id);
      const hasAll = requiredPermissions.every(p => permissions.includes(p) || permissions.includes('admin:all'));
      if (hasAll) return next();
      return res.status(403).json({ error: 'Forbidden' });
    } catch (e) {
      console.error('authorizePermission error:', e);
      return res.status(500).json({ error: 'Authorization failed' });
    }
  };
}

async function getUserContext(userId) {
  const [roles, permissions] = await Promise.all([
    getUserRoles(userId),
    getUserPermissions(userId),
  ]);
  const capabilities = buildCapabilities(roles, permissions);
  return { roles, permissions, capabilities };
}

module.exports = {
  getUserRoles,
  getUserPermissions,
  getUserContext,
  authorizeRole,
  authorizePermission,
  buildCapabilities,
};


