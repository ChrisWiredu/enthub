const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Database connection
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'knust_hub',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5433,
});

async function recreateDatabase() {
  try {
    console.log('🔄 Recreating database schema...');
    
    // Read the fixed schema file
    const schemaPath = path.join(__dirname, 'schema_fixed.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
    
    // Drop all tables first (in reverse order to handle foreign keys)
    console.log('🗑️ Dropping existing tables...');
    const dropTables = [
      'DROP TABLE IF EXISTS customer_tags CASCADE;',
      'DROP TABLE IF EXISTS customer_analytics CASCADE;',
      'DROP TABLE IF EXISTS customer_interactions CASCADE;',
      'DROP TABLE IF EXISTS disputes CASCADE;',
      'DROP TABLE IF EXISTS reviews CASCADE;',
      'DROP TABLE IF EXISTS order_items CASCADE;',
      'DROP TABLE IF EXISTS orders CASCADE;',
      'DROP TABLE IF EXISTS products CASCADE;',
      'DROP TABLE IF EXISTS businesses CASCADE;',
      'DROP TABLE IF EXISTS business_verifications CASCADE;',
      'DROP TABLE IF EXISTS user_verifications CASCADE;',
      'DROP TABLE IF EXISTS user_roles CASCADE;',
      'DROP TABLE IF EXISTS roles CASCADE;',
      'DROP TABLE IF EXISTS categories CASCADE;',
      'DROP TABLE IF EXISTS users CASCADE;',
      'DROP TABLE IF EXISTS admin_users CASCADE;'
    ];
    
    for (const dropQuery of dropTables) {
      try {
        await pool.query(dropQuery);
      } catch (error) {
        console.log(`⚠️ Warning: ${error.message}`);
      }
    }
    
    console.log('✅ Tables dropped successfully');
    
    // Create all tables
    console.log('🏗️ Creating tables...');
    await pool.query(schemaSQL);
    console.log('✅ Tables created successfully');
    
    // Load sample data
    console.log('🌱 Loading sample data...');
    const seedPath = path.join(__dirname, 'seed.js');
    if (fs.existsSync(seedPath)) {
      const { seedDatabase } = require('./seed.js');
      await seedDatabase();
    }
    
    console.log('🎉 Database recreation completed successfully!');
    
  } catch (error) {
    console.error('❌ Database recreation failed:', error);
  } finally {
    await pool.end();
  }
}

// Run if called directly
if (require.main === module) {
  recreateDatabase();
}

module.exports = { recreateDatabase };
