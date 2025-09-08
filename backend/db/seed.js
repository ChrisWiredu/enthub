const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'knust_enterprise_hub',
  password: process.env.DB_PASSWORD || 'yourpassword',
  port: process.env.DB_PORT || 5432,
});

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🌱 Starting database seeding...');
    
    // Clear existing data (in reverse order due to foreign key constraints)
    await client.query('DELETE FROM customer_tags');
    await client.query('DELETE FROM customer_analytics');
    await client.query('DELETE FROM customer_interactions');
    await client.query('DELETE FROM disputes');
    await client.query('DELETE FROM reviews');
    await client.query('DELETE FROM order_items');
    await client.query('DELETE FROM orders');
    await client.query('DELETE FROM products');
    await client.query('DELETE FROM businesses');
    await client.query('DELETE FROM users');
    
    console.log('🧹 Cleared existing data');
    
    // Reset sequences
    await client.query('ALTER SEQUENCE users_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE businesses_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE products_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE orders_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE order_items_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE reviews_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE disputes_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE customer_interactions_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE customer_analytics_id_seq RESTART WITH 1');
    await client.query('ALTER SEQUENCE customer_tags_id_seq RESTART WITH 1');
    
    console.log('🔄 Reset ID sequences');
    
    // Insert users
    await client.query(`
      INSERT INTO users (username, email, password_hash, first_name, last_name, index_number, hall_of_residence, department, phone_number, is_verified) VALUES
      ('kwame_mensah', 'kwame.mensah@st.knust.edu.gh', '$2b$10$hashedpassword1', 'Kwame', 'Mensah', '20200123456', 'Unity Hall', 'Computer Science', '+233257270471', true),
      ('ama_serwaa', 'ama.serwaa@st.knust.edu.gh', '$2b$10$hashedpassword2', 'Ama', 'Serwaa', '20210987654', 'Africa Hall', 'Business Administration', '+233244556677', true),
      ('kwesi_manu', 'kwesi.manu@st.knust.edu.gh', '$2b$10$hashedpassword3', 'Kwesi', 'Manu', '20200456789', 'Independence Hall', 'Mechanical Engineering', '+233255667788', true),
      ('efua_asante', 'efua.asante@st.knust.edu.gh', '$2b$10$hashedpassword4', 'Efua', 'Asante', '20210234567', 'Queen''s Hall', 'Fashion Design', '+233265778899', true),
      ('admin_user', 'admin@st.knust.edu.gh', '$2b$10$hashedpassword6', 'Admin', 'User', '20180000001', 'CCB', 'Computer Science', '+233200000000', true)
    `);
    
    console.log('👥 Inserted users');
    
    // Insert roles
    await client.query(`
      INSERT INTO roles (name) VALUES
      ('buyer'),
      ('seller'),
      ('service_provider'),
      ('admin')
    `);
    
    console.log('🎭 Inserted roles');
    
    // Insert user roles
    await client.query(`
      INSERT INTO user_roles (user_id, role_id) VALUES
      (1, 1), (1, 2),  -- Kwame: buyer, seller
      (2, 1), (2, 3),  -- Ama: buyer, service_provider
      (3, 1),          -- Kwesi: buyer
      (4, 1), (4, 2),  -- Efua: buyer, seller
      (5, 1), (5, 2), (5, 3), (5, 4)  -- Admin: all roles
    `);
    
    console.log('👤 Inserted user roles');
    
    // Insert businesses
    await client.query(`
      INSERT INTO businesses (name, description, category, location, contact_number, whatsapp_link, instagram_handle, logo_url, owner_id, is_verified, is_active) VALUES
      ('Los Barbados', 'Premium homemade Ghanaian and continental dishes delivered fresh to your hostel. We specialize in jollof rice, banku, fufu, and grilled meats with authentic spices.', 'Food & Drinks', 'Unity Hall', '+233257270471', 'https://wa.me/233257270471', '@losbarbados_knust', 'img2/losb.jpg', 1, true, true),
      ('Mama Efya''s Kitchen', 'Authentic traditional Ghanaian cuisine made with love. Famous for our banku with tilapia, red red, and waakye. Using fresh ingredients and traditional recipes.', 'Food & Drinks', 'Queen''s Hall', '+233244556677', 'https://wa.me/233244556677', '@mamaefyaskitchen', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop', 2, true, true),
      ('Campus Smoothie Bar', 'Fresh smoothies, natural juices, and healthy snacks perfect for busy students. Made with fresh fruits and superfoods to keep you energized.', 'Food & Drinks', 'Republic Hall', '+233276889900', 'https://wa.me/233276889900', '@campussmoothiebar', 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=300&h=200&fit=crop', 5, true, true),
      ('Bro Yaw''s Joint', 'The ultimate spot for grilled meats, kebabs, and local favorites. Perfect for late-night cravings with fast delivery across campus.', 'Food & Drinks', 'Katanga Hall', '+233234567890', 'https://wa.me/233234567890', '@broyawsjoint', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=300&h=200&fit=crop', 3, true, true),
      ('Ayeduase Tech Solutions', 'Professional electronics repair services including laptop repairs, phone screen replacements, software installations, and data recovery. Certified technicians with warranty.', 'Electronics', 'CCB', '+233255667788', 'https://wa.me/233255667788', '@ayeduasetech', 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=300&h=200&fit=crop', 3, true, true),
      ('Campus Gadget Hub', 'Your one-stop shop for electronics, phone accessories, chargers, headphones, and gadgets. Original products with student-friendly prices.', 'Electronics', 'Independence Hall', '+233265778899', 'https://wa.me/233265778899', '@campusgadgethub', 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=300&h=200&fit=crop', 4, true, true),
      ('Kwaku''s Thrift Collections', 'Trendy second-hand clothes, vintage pieces, and accessories at unbeatable prices. Carefully curated fashion for the style-conscious student.', 'Fashion', 'Africa Hall', '+233298765432', 'https://wa.me/233298765432', '@kwakuthrift', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=200&fit=crop', 1, true, true),
      ('Efua''s Fashion House', 'Custom clothing, traditional wear, and modern designs. Specializing in kente accessories, African prints, and bespoke tailoring services.', 'Fashion', 'Queen''s Hall', '+233265778899', 'https://wa.me/233265778899', '@efuasfashionhouse', 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=300&h=200&fit=crop', 4, true, true),
      ('Scholar Tutoring Services', 'Expert tutoring in Mathematics, Physics, Chemistry, and Computer Science. Individual and group sessions available with experienced tutors.', 'Services', 'CCB', '+233287654321', 'https://wa.me/233287654321', '@scholartutoring', 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300&h=200&fit=crop', 5, true, true),
      ('Type & Print Express', 'Fast and affordable typing, printing, and document services. Perfect for assignments, projects, CVs, and academic materials.', 'Services', 'Unity Hall', '+233219876543', 'https://wa.me/233219876543', '@typeprintexpress', 'https://images.unsplash.com/photo-1586281010691-d0c50b20ef94?w=300&h=200&fit=crop', 2, true, true)
    `);
    
    console.log('🏢 Inserted businesses');
    
    // Insert products (first batch)
    await client.query(`
      INSERT INTO products (name, description, price, image_url, business_id, category, stock_quantity, is_available) VALUES
      ('Jollof Rice & Chicken', 'Perfectly seasoned Ghanaian jollof rice with tender fried chicken, coleslaw salad, and spicy pepper sauce. Our signature dish!', 25.00, 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=300&h=200&fit=crop', 1, 'Food & Drinks', 50, true),
      ('Banku with Tilapia', 'Traditional banku served with grilled tilapia fish, fresh tomatoes, onions, and authentic pepper sauce. A local favorite!', 30.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop', 1, 'Food & Drinks', 35, true),
      ('Fried Rice Special', 'Colorful fried rice with mixed vegetables, scrambled eggs, and your choice of chicken, beef, or shrimp. Perfectly seasoned.', 22.00, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300&h=200&fit=crop', 1, 'Food & Drinks', 40, true),
      ('Kelewele & Groundnuts', 'Spicy fried plantain cubes (kelewele) served with roasted groundnuts. Perfect snack for any time of day.', 8.00, 'https://images.unsplash.com/photo-1587132137056-bfbf0166836e?w=300&h=200&fit=crop', 1, 'Food & Drinks', 60, true),
      ('Red Red with Plantain', 'Traditional red red (black-eyed peas stew) served with fried plantain and gari. Comfort food at its best.', 18.00, 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=300&h=200&fit=crop', 2, 'Food & Drinks', 45, true),
      ('Waakye with Stew', 'Rice and beans (waakye) served with beef stew, boiled egg, and traditional sides. A complete nutritious meal.', 20.00, 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=300&h=200&fit=crop', 2, 'Food & Drinks', 38, true),
      ('Fufu with Light Soup', 'Fresh fufu served with flavorful light soup containing fish, meat, and vegetables. Traditional dining experience.', 35.00, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=200&fit=crop', 2, 'Food & Drinks', 25, true),
      ('Tropical Mango Smoothie', 'Fresh mango blended with pineapple, banana, and coconut milk. Naturally sweet and refreshing.', 12.00, 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=300&h=200&fit=crop', 3, 'Food & Drinks', 30, true),
      ('Green Power Smoothie', 'Spinach, apple, cucumber, lemon, and ginger blend. Packed with vitamins and perfect for energy boost.', 15.00, 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=300&h=200&fit=crop', 3, 'Food & Drinks', 25, true),
      ('Mixed Fruit Salad', 'Fresh seasonal fruits including watermelon, pineapple, orange, and grapes. Perfect healthy snack.', 10.00, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop', 3, 'Food & Drinks', 20, true)
    `);
    
    // Insert more products (second batch)
    await client.query(`
      INSERT INTO products (name, description, price, image_url, business_id, category, stock_quantity, is_available) VALUES
      ('Grilled Chicken & Chips', 'Perfectly grilled chicken served with crispy chips and spicy sauce. A satisfying complete meal.', 28.00, 'https://images.unsplash.com/photo-1514516345957-556ca7d90a29?w=300&h=200&fit=crop', 4, 'Food & Drinks', 32, true),
      ('Beef Kebab Skewers', 'Tender beef kebabs marinated in special spices, grilled to perfection. Served with bread and sauce.', 24.00, 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=300&h=200&fit=crop', 4, 'Food & Drinks', 28, true),
      ('Laptop Screen Replacement', 'Professional laptop screen replacement service with 6-month warranty. Compatible with all major brands including HP, Dell, Lenovo.', 180.00, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=200&fit=crop', 5, 'Electronics', 15, true),
      ('Phone Screen Repair', 'Quick and reliable phone screen repair for iPhone and Android devices. Original quality screens with warranty.', 80.00, 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=300&h=200&fit=crop', 5, 'Electronics', 25, true),
      ('Software Installation', 'Professional software installation including Windows, Office, antivirus, and specialized academic software.', 25.00, 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=300&h=200&fit=crop', 5, 'Electronics', 50, true),
      ('Data Recovery Service', 'Professional data recovery from damaged hard drives, USB drives, and memory cards. High success rate.', 120.00, 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=300&h=200&fit=crop', 5, 'Electronics', 10, true),
      ('USB-C Fast Charger', 'Original quality USB-C fast charger compatible with latest smartphones and laptops. 25W power delivery.', 35.00, 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=300&h=200&fit=crop', 6, 'Electronics', 45, true),
      ('Wireless Bluetooth Headphones', 'High-quality wireless Bluetooth headphones with noise cancellation and long battery life. Perfect for studying.', 85.00, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop', 6, 'Electronics', 20, true),
      ('Phone Case Collection', 'Protective phone cases for various phone models. Durable materials with stylish designs.', 15.00, 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=300&h=200&fit=crop', 6, 'Electronics', 60, true),
      ('Vintage Denim Jacket', 'Classic vintage denim jacket in excellent condition. Timeless style perfect for campus fashion.', 45.00, 'https://images.unsplash.com/photo-1544966503-7e5657c73161?w=300&h=200&fit=crop', 7, 'Fashion', 8, true)
    `);
    
    // Insert remaining products (third batch)
    await client.query(`
      INSERT INTO products (name, description, price, image_url, business_id, category, stock_quantity, is_available) VALUES
      ('Designer Sneakers', 'Authentic pre-owned designer sneakers in great condition. Various brands and styles available.', 120.00, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300&h=200&fit=crop', 7, 'Fashion', 12, true),
      ('Casual T-Shirts Pack', 'Pack of 3 high-quality casual t-shirts in different colors. Comfortable cotton blend material.', 30.00, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=200&fit=crop', 7, 'Fashion', 25, true),
      ('Custom Kente Stole', 'Beautiful handwoven kente stole perfect for graduation ceremonies and special occasions. Custom colors available.', 75.00, 'https://images.unsplash.com/photo-1594736797933-d0ea5c706b88?w=300&h=200&fit=crop', 8, 'Fashion', 15, true),
      ('African Print Dress', 'Elegant African print dress with modern cut. Perfect for formal events and cultural celebrations.', 95.00, 'https://images.unsplash.com/photo-1594736797933-d0ea5c706b88?w=300&h=200&fit=crop', 8, 'Fashion', 10, true),
      ('Tailoring Service', 'Professional tailoring and alteration services. Transform your clothes for the perfect fit.', 40.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=200&fit=crop', 8, 'Fashion', 999, true),
      ('Mathematics Tutoring', 'Individual or group mathematics tutoring covering calculus, algebra, statistics, and engineering mathematics.', 30.00, 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=300&h=200&fit=crop', 9, 'Services', 999, true),
      ('Computer Science Tutoring', 'Programming, algorithms, data structures, and software engineering tutoring by experienced computer science students.', 35.00, 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&h=200&fit=crop', 9, 'Services', 999, true),
      ('Physics & Chemistry Tutoring', 'Comprehensive physics and chemistry tutoring covering all undergraduate topics with practical examples.', 32.00, 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=300&h=200&fit=crop', 9, 'Services', 999, true),
      ('Document Typing Service', 'Fast and accurate typing services for assignments, reports, CVs, and academic documents. Professional formatting included.', 2.00, 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300&h=200&fit=crop', 10, 'Services', 999, true),
      ('Printing & Binding', 'High-quality printing and binding services for thesis, projects, and assignments. Color and black & white options.', 1.00, 'https://images.unsplash.com/photo-1586281010691-d0c50b20ef94?w=300&h=200&fit=crop', 10, 'Services', 999, true),
      ('CV Design & Writing', 'Professional CV design and writing service to help you stand out. Modern templates and expert writing.', 50.00, 'https://images.unsplash.com/photo-1586281010691-d0c50b20ef94?w=300&h=200&fit=crop', 10, 'Services', 999, true)
    `);
    
    console.log('📦 Inserted products');
    
    // Insert sample reviews
    await client.query(`
      INSERT INTO reviews (user_id, business_id, rating, comment) VALUES
      (2, 1, 5, 'Amazing jollof rice! Delivered hot and on time. Will definitely order again.'),
      (3, 1, 4, 'Good food, reasonable prices. The chicken was perfectly cooked.'),
      (4, 2, 5, 'Authentic Ghanaian taste. Mama Efya''s fufu is the best on campus!'),
      (1, 5, 5, 'Fixed my laptop screen perfectly. Great service and reasonable price!'),
      (5, 8, 5, 'Beautiful kente stole for graduation. Highly recommended for special occasions!'),
      (2, 3, 4, 'Love the smoothies! Fresh and healthy options for busy students.'),
      (3, 9, 5, 'Excellent tutoring service. Really helped me understand calculus better.'),
      (4, 7, 4, 'Great selection of vintage clothes at affordable prices.'),
      (1, 6, 4, 'Good quality phone accessories. Fast delivery within campus.'),
      (5, 10, 5, 'Professional typing service. My assignment was formatted perfectly.')
    `);
    
    console.log('⭐ Inserted reviews');
    
    // Ensure admin role/user mapping exists and a usable admin password (admin_user / admin123)
    await client.query(`INSERT INTO roles (name) VALUES ('admin') ON CONFLICT (name) DO NOTHING;`);
    const bcrypt = require('bcryptjs');
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const adminHash = await bcrypt.hash(adminPassword, 12);
    const adminUser = await client.query('SELECT id FROM users WHERE username = $1', ['admin_user']);
    let adminId;
    if (adminUser.rows.length === 0) {
      const inserted = await client.query(`
        INSERT INTO users (username, email, password_hash, first_name, last_name, hall_of_residence, department, phone_number, is_verified)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
        RETURNING id
      `, ['admin_user', 'admin@example.com', adminHash, 'Admin', 'User', 'Off Campus', 'Administration', '233000000000']);
      adminId = inserted.rows[0].id;
    } else {
      adminId = adminUser.rows[0].id;
      await client.query(`
        UPDATE users
        SET password_hash = $1,
            updated_at = NOW()
        WHERE id = $2
      `, [adminHash, adminId]);
    }
    const roleIdRes = await client.query(`SELECT id FROM roles WHERE name = 'admin'`);
    const roleId = roleIdRes.rows[0]?.id;
    if (roleId) {
      await client.query(`
        INSERT INTO user_roles (user_id, role_id)
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING
      `, [adminId, roleId]);
    }

    // Insert mock disputes data
    console.log('⚖️ Inserting mock disputes...');
    
    // Get some sample orders and users for disputes
    const ordersResult = await client.query('SELECT id, user_id, business_id FROM orders LIMIT 5');
    const usersResult = await client.query('SELECT id FROM users WHERE id != $1 LIMIT 4', [adminId]);
    
    if (ordersResult.rows.length > 0 && usersResult.rows.length > 0) {
      const disputes = [
        {
          buyer_id: ordersResult.rows[0].user_id,
          seller_id: 1, // Assuming first user is a seller
          order_id: ordersResult.rows[0].id,
          business_id: ordersResult.rows[0].business_id,
          title: 'Late Delivery - Order #1',
          description: 'My order was supposed to be delivered yesterday but I still haven\'t received it. The seller promised same-day delivery but it\'s been 2 days now.',
          dispute_type: 'late_delivery',
          status: 'open',
          priority: 'high',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
        },
        {
          buyer_id: ordersResult.rows[1]?.user_id || usersResult.rows[0].id,
          seller_id: 1,
          order_id: ordersResult.rows[1]?.id || 1,
          business_id: ordersResult.rows[1]?.business_id || 1,
          title: 'Wrong Item Received',
          description: 'I ordered a laptop charger but received a phone charger instead. The packaging was correct but the item inside was wrong.',
          dispute_type: 'wrong_item',
          status: 'in_progress',
          priority: 'medium',
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
        },
        {
          buyer_id: ordersResult.rows[2]?.user_id || usersResult.rows[1]?.id || usersResult.rows[0].id,
          seller_id: 1,
          order_id: ordersResult.rows[2]?.id || 2,
          business_id: ordersResult.rows[2]?.business_id || 1,
          title: 'Damaged Product',
          description: 'The textbook I ordered arrived with torn pages and water damage. The seller claims it was in perfect condition when shipped.',
          dispute_type: 'damaged_item',
          status: 'resolved',
          priority: 'medium',
          resolution_notes: 'Refunded customer and provided replacement book. Issue resolved amicably.',
          resolved_by: adminId,
          resolved_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
          created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 days ago
        },
        {
          buyer_id: ordersResult.rows[3]?.user_id || usersResult.rows[2]?.id || usersResult.rows[0].id,
          seller_id: 1,
          order_id: ordersResult.rows[3]?.id || 3,
          business_id: ordersResult.rows[3]?.business_id || 1,
          title: 'Payment Not Processed',
          description: 'I paid via mobile money but the seller claims they never received the payment. I have proof of payment from my mobile money app.',
          dispute_type: 'payment_issue',
          status: 'open',
          priority: 'urgent',
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
        },
        {
          buyer_id: ordersResult.rows[4]?.user_id || usersResult.rows[3]?.id || usersResult.rows[0].id,
          seller_id: 1,
          order_id: ordersResult.rows[4]?.id || 4,
          business_id: ordersResult.rows[4]?.business_id || 1,
          title: 'Poor Service Quality',
          description: 'The tutoring service was not as described. The tutor was late, unprepared, and didn\'t cover the topics we agreed on.',
          dispute_type: 'service_quality',
          status: 'closed',
          priority: 'low',
          resolution_notes: 'Customer was offered a free session with a different tutor. Case closed.',
          resolved_by: adminId,
          resolved_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
          created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) // 10 days ago
        }
      ];

      for (const dispute of disputes) {
        await client.query(`
          INSERT INTO disputes (buyer_id, seller_id, order_id, business_id, title, description, 
                              dispute_type, status, priority, resolution_notes, resolved_by, 
                              resolved_at, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        `, [
          dispute.buyer_id,
          dispute.seller_id,
          dispute.order_id,
          dispute.business_id,
          dispute.title,
          dispute.description,
          dispute.dispute_type,
          dispute.status,
          dispute.priority,
          dispute.resolution_notes || null,
          dispute.resolved_by || null,
          dispute.resolved_at || null,
          dispute.created_at,
          dispute.created_at
        ]);
      }
    }

    // Insert mock customer interactions
    console.log('💬 Inserting mock customer interactions...');
    
    // Get actual order IDs for interactions
    const actualOrders = await client.query('SELECT id FROM orders LIMIT 3');
    
    const interactions = [
      {
        sender_id: 1, // Seller
        receiver_id: 2, // Customer
        business_id: 1,
        order_id: actualOrders.rows[0]?.id || null,
        interaction_type: 'message',
        subject: 'Order Update',
        message: 'Hi! Your order is being prepared and will be ready for pickup tomorrow.',
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        sender_id: 2, // Customer
        receiver_id: 1, // Seller
        business_id: 1,
        order_id: actualOrders.rows[0]?.id || null,
        interaction_type: 'complaint',
        subject: 'Late Delivery',
        message: 'My order is still not ready. This is unacceptable.',
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        sender_id: 1, // Seller
        receiver_id: 3, // Customer
        business_id: 1,
        order_id: actualOrders.rows[1]?.id || null,
        interaction_type: 'follow_up',
        subject: 'How was your order?',
        message: 'Hope you enjoyed your purchase! Please leave a review if you have time.',
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      }
    ];

    for (const interaction of interactions) {
      await client.query(`
        INSERT INTO customer_interactions (sender_id, receiver_id, business_id, order_id, 
                                        interaction_type, subject, message, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        interaction.sender_id,
        interaction.receiver_id,
        interaction.business_id,
        interaction.order_id,
        interaction.interaction_type,
        interaction.subject,
        interaction.message,
        interaction.created_at
      ]);
    }

    // Insert mock customer analytics
    console.log('📊 Inserting mock customer analytics...');
    
    const analytics = [
      {
        customer_id: 2,
        business_id: 1,
        total_orders: 3,
        total_spent: 150.00,
        last_order_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        first_order_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        average_order_value: 50.00,
        customer_lifetime_value: 150.00,
        satisfaction_score: 3.5,
        last_interaction: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      },
      {
        customer_id: 3,
        business_id: 1,
        total_orders: 1,
        total_spent: 75.00,
        last_order_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        first_order_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        average_order_value: 75.00,
        customer_lifetime_value: 75.00,
        satisfaction_score: 4.0,
        last_interaction: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      }
    ];

    for (const analytic of analytics) {
      await client.query(`
        INSERT INTO customer_analytics (customer_id, business_id, total_orders, total_spent, 
                                      last_order_date, first_order_date, average_order_value, 
                                      customer_lifetime_value, satisfaction_score, last_interaction, 
                                      created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      `, [
        analytic.customer_id,
        analytic.business_id,
        analytic.total_orders,
        analytic.total_spent,
        analytic.last_order_date,
        analytic.first_order_date,
        analytic.average_order_value,
        analytic.customer_lifetime_value,
        analytic.satisfaction_score,
        analytic.last_interaction,
        new Date(),
        new Date()
      ]);
    }

    // Insert mock customer tags
    console.log('🏷️ Inserting mock customer tags...');
    
    const tags = [
      { customer_id: 2, business_id: 1, tag_name: 'VIP', tag_color: '#ff6b6b' },
      { customer_id: 2, business_id: 1, tag_name: 'Regular', tag_color: '#4ecdc4' },
      { customer_id: 3, business_id: 1, tag_name: 'New', tag_color: '#45b7d1' },
      { customer_id: 4, business_id: 1, tag_name: 'High Value', tag_color: '#96ceb4' }
    ];

    for (const tag of tags) {
      await client.query(`
        INSERT INTO customer_tags (customer_id, business_id, tag_name, tag_color, created_at)
        VALUES ($1, $2, $3, $4, $5)
      `, [tag.customer_id, tag.business_id, tag.tag_name, tag.tag_color, new Date()]);
    }

    // Get counts for verification
    const userCount = await client.query('SELECT COUNT(*) FROM users');
    const businessCount = await client.query('SELECT COUNT(*) FROM businesses');
    const productCount = await client.query('SELECT COUNT(*) FROM products');
    const reviewCount = await client.query('SELECT COUNT(*) FROM reviews');
    const disputeCount = await client.query('SELECT COUNT(*) FROM disputes');
    const interactionCount = await client.query('SELECT COUNT(*) FROM customer_interactions');
    const analyticsCount = await client.query('SELECT COUNT(*) FROM customer_analytics');
    const tagsCount = await client.query('SELECT COUNT(*) FROM customer_tags');
    
    console.log('🎉 Database seeding completed successfully!');
    console.log(`📊 Summary:
    - Users: ${userCount.rows[0].count}
    - Businesses: ${businessCount.rows[0].count}
    - Products: ${productCount.rows[0].count}
    - Reviews: ${reviewCount.rows[0].count}
    - Disputes: ${disputeCount.rows[0].count}
    - Customer Interactions: ${interactionCount.rows[0].count}
    - Customer Analytics: ${analyticsCount.rows[0].count}
    - Customer Tags: ${tagsCount.rows[0].count}`);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✅ Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
