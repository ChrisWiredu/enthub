-- KNUST Enterprise Hub Database Schema

-- Create database (run this separately if needed)
-- CREATE DATABASE knust_enterprise_hub;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    index_number VARCHAR(20) UNIQUE,
    hall_of_residence VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    profile_picture_url TEXT,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Business verifications table
CREATE TABLE IF NOT EXISTS business_verifications (
    id SERIAL PRIMARY KEY,
    business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    images_base64 TEXT[],
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
    reviewer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User role verification submissions
CREATE TABLE IF NOT EXISTS user_verifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(30) NOT NULL CHECK (role IN ('seller','service_provider')),
    images_base64 TEXT[],
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
    reviewer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- RBAC: roles
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- RBAC: permissions
CREATE TABLE IF NOT EXISTS permissions (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL
);

-- RBAC: user_roles mapping
CREATE TABLE IF NOT EXISTS user_roles (
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

-- RBAC: role_permissions mapping
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
    permission_id INTEGER REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- Businesses table
CREATE TABLE IF NOT EXISTS businesses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    location VARCHAR(100) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    whatsapp_link VARCHAR(255),
    instagram_handle VARCHAR(100),
    logo_url TEXT,
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    is_verified BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image_url TEXT,
    business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL,
    stock_quantity INTEGER DEFAULT 0,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
    total_amount DECIMAL(10,2) NOT NULL,
    delivery_address TEXT NOT NULL,
    delivery_instructions TEXT,
    payment_method VARCHAR(50) DEFAULT 'cash',
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reviews table
CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    icon_class VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default categories
INSERT INTO categories (name, description, icon_class) VALUES
('Food & Drinks', 'Restaurants, cafes, and food delivery services', 'fas fa-utensils'),
('Fashion', 'Clothing, accessories, and beauty products', 'fas fa-tshirt'),
('Electronics', 'Gadgets, repairs, and tech services', 'fas fa-laptop'),
('Services', 'Tutoring, cleaning, and other services', 'fas fa-tools'),
('Books & Stationery', 'Academic books and school supplies', 'fas fa-book'),
('Health & Wellness', 'Fitness, health products, and wellness services', 'fas fa-heartbeat'),
('Transportation', 'Ride sharing and delivery services', 'fas fa-car'),
('Other', 'Miscellaneous products and services', 'fas fa-ellipsis-h')
ON CONFLICT (name) DO NOTHING;

-- CRM Tables for Customer Relationship Management

-- Disputes table for handling buyer-seller conflicts
CREATE TABLE IF NOT EXISTS disputes (
    id SERIAL PRIMARY KEY,
    buyer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    dispute_type VARCHAR(50) NOT NULL CHECK (dispute_type IN ('late_delivery', 'wrong_item', 'damaged_item', 'payment_issue', 'service_quality', 'other')),
    status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
    priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    resolution_notes TEXT,
    resolved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer interactions/messages table
CREATE TABLE IF NOT EXISTS customer_interactions (
    id SERIAL PRIMARY KEY,
    sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
    order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
    interaction_type VARCHAR(30) NOT NULL CHECK (interaction_type IN ('message', 'note', 'complaint', 'compliment', 'follow_up')),
    subject VARCHAR(200),
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Customer analytics table for tracking customer behavior
CREATE TABLE IF NOT EXISTS customer_analytics (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
    total_orders INTEGER DEFAULT 0,
    total_spent DECIMAL(10,2) DEFAULT 0,
    last_order_date TIMESTAMP,
    first_order_date TIMESTAMP,
    average_order_value DECIMAL(10,2) DEFAULT 0,
    customer_lifetime_value DECIMAL(10,2) DEFAULT 0,
    satisfaction_score DECIMAL(3,2) DEFAULT 0,
    last_interaction TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(customer_id, business_id)
);

-- Customer tags for segmentation
CREATE TABLE IF NOT EXISTS customer_tags (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    business_id INTEGER REFERENCES businesses(id) ON DELETE CASCADE,
    tag_name VARCHAR(50) NOT NULL,
    tag_color VARCHAR(7) DEFAULT '#007bff',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(customer_id, business_id, tag_name)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_businesses_owner_id ON businesses(owner_id);
CREATE INDEX IF NOT EXISTS idx_businesses_category ON businesses(category);
CREATE INDEX IF NOT EXISTS idx_businesses_location ON businesses(location);
CREATE INDEX IF NOT EXISTS idx_products_business_id ON products(business_id);

-- CRM specific indexes
CREATE INDEX IF NOT EXISTS idx_disputes_buyer_id ON disputes(buyer_id);
CREATE INDEX IF NOT EXISTS idx_disputes_seller_id ON disputes(seller_id);
CREATE INDEX IF NOT EXISTS idx_disputes_status ON disputes(status);
CREATE INDEX IF NOT EXISTS idx_disputes_created_at ON disputes(created_at);
CREATE INDEX IF NOT EXISTS idx_customer_interactions_sender ON customer_interactions(sender_id);
CREATE INDEX IF NOT EXISTS idx_customer_interactions_receiver ON customer_interactions(receiver_id);
CREATE INDEX IF NOT EXISTS idx_customer_interactions_business ON customer_interactions(business_id);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_customer ON customer_analytics(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_analytics_business ON customer_analytics(business_id);
CREATE INDEX IF NOT EXISTS idx_customer_tags_customer ON customer_tags(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_tags_business ON customer_tags(business_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_business_id ON orders(business_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_reviews_business_id ON reviews(business_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_index_number ON users(index_number);
CREATE INDEX IF NOT EXISTS idx_business_verifications_business ON business_verifications(business_id);
CREATE INDEX IF NOT EXISTS idx_business_verifications_user ON business_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_business_verifications_status ON business_verifications(status);
CREATE INDEX IF NOT EXISTS idx_user_verifications_user ON user_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_user_verifications_status ON user_verifications(status);
CREATE INDEX IF NOT EXISTS idx_user_roles_user ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role_id);
CREATE INDEX IF NOT EXISTS idx_role_permissions_role ON role_permissions(role_id);
CREATE INDEX IF NOT EXISTS idx_role_permissions_permission ON role_permissions(permission_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON businesses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for testing
INSERT INTO users (username, email, password_hash, first_name, last_name, index_number, hall_of_residence, department, phone_number, is_verified) VALUES
('kwame_mensah', 'kwame.mensah@st.knust.edu.gh', '$2b$10$hashedpassword1', 'Kwame', 'Mensah', '20200123456', 'Unity Hall', 'Computer Science', '+233257270471', true),
('ama_serwaa', 'ama.serwaa@st.knust.edu.gh', '$2b$10$hashedpassword2', 'Ama', 'Serwaa', '20210987654', 'Africa Hall', 'Business Administration', '+233244556677', true),
('kwesi_manu', 'kwesi.manu@st.knust.edu.gh', '$2b$10$hashedpassword3', 'Kwesi', 'Manu', '20200456789', 'Independence Hall', 'Mechanical Engineering', '+233255667788', true),
('efua_asante', 'efua.asante@st.knust.edu.gh', '$2b$10$hashedpassword4', 'Efua', 'Asante', '20210234567', 'Queen''s Hall', 'Fashion Design', '+233265778899', true),
('kofi_tech', 'kofi.tech@st.knust.edu.gh', '$2b$10$hashedpassword5', 'Kofi', 'Owusu', '20190789123', 'Republic Hall', 'Electrical Engineering', '+233276889900', true)
ON CONFLICT (username) DO NOTHING;

-- Insert default roles
INSERT INTO roles (name) VALUES
('buyer'),
('seller'),
('service_provider'),
('admin')
ON CONFLICT (name) DO NOTHING;

-- Insert default permissions
INSERT INTO permissions (key) VALUES
('business:create'), ('business:update'), ('business:delete'),
('product:create'), ('product:update'), ('product:delete'),
('orders:read'), ('orders:manage'),
('admin:all')
ON CONFLICT (key) DO NOTHING;

-- Role to permission bindings
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON (
    (r.name = 'seller' AND p.key IN ('business:create','business:update','business:delete','product:create','product:update','product:delete')) OR
    (r.name = 'service_provider' AND p.key IN ('business:create','business:update','business:delete')) OR
    (r.name = 'buyer' AND p.key IN ('orders:read')) OR
    (r.name = 'admin' AND p.key IN ('admin:all'))
)
ON CONFLICT DO NOTHING;

INSERT INTO businesses (name, description, category, location, contact_number, whatsapp_link, instagram_handle, logo_url, owner_id, is_verified, is_active) VALUES
-- Food & Drinks Businesses
('Los Barbados', 'Premium homemade Ghanaian and continental dishes delivered fresh to your hostel. We specialize in jollof rice, banku, fufu, and grilled meats with authentic spices.', 'Food & Drinks', 'Unity Hall', '+233257270471', 'https://wa.me/233257270471', '@losbarbados_knust', 'img2/losb.jpg', 1, true, true),
('Mama Efya''s Kitchen', 'Authentic traditional Ghanaian cuisine made with love. Famous for our banku with tilapia, red red, and waakye. Using fresh ingredients and traditional recipes.', 'Food & Drinks', 'Queen''s Hall', '+233244556677', 'https://wa.me/233244556677', '@mamaefyaskitchen', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop', 2, true, true),
('Campus Smoothie Bar', 'Fresh smoothies, natural juices, and healthy snacks perfect for busy students. Made with fresh fruits and superfoods to keep you energized.', 'Food & Drinks', 'Republic Hall', '+233276889900', 'https://wa.me/233276889900', '@campussmoothiebar', 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=300&h=200&fit=crop', 5, true, true),
('Bro Yaw''s Joint', 'The ultimate spot for grilled meats, kebabs, and local favorites. Perfect for late-night cravings with fast delivery across campus.', 'Food & Drinks', 'Katanga Hall', '+233234567890', 'https://wa.me/233234567890', '@broyawsjoint', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=300&h=200&fit=crop', 3, true, true),
-- Electronics & Tech Businesses
('Ayeduase Tech Solutions', 'Professional electronics repair services including laptop repairs, phone screen replacements, software installations, and data recovery. Certified technicians with warranty.', 'Electronics', 'CCB', '+233255667788', 'https://wa.me/233255667788', '@ayeduasetech', 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=300&h=200&fit=crop', 3, true, true),
('Campus Gadget Hub', 'Your one-stop shop for electronics, phone accessories, chargers, headphones, and gadgets. Original products with student-friendly prices.', 'Electronics', 'Independence Hall', '+233265778899', 'https://wa.me/233265778899', '@campusgadgethub', 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=300&h=200&fit=crop', 4, true, true),
-- Fashion Businesses
('Kwaku''s Thrift Collections', 'Trendy second-hand clothes, vintage pieces, and accessories at unbeatable prices. Carefully curated fashion for the style-conscious student.', 'Fashion', 'Africa Hall', '+233298765432', 'https://wa.me/233298765432', '@kwakuthrift', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=200&fit=crop', 1, true, true),
('Efua''s Fashion House', 'Custom clothing, traditional wear, and modern designs. Specializing in kente accessories, African prints, and bespoke tailoring services.', 'Fashion', 'Queen''s Hall', '+233265778899', 'https://wa.me/233265778899', '@efuasfashionhouse', 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=300&h=200&fit=crop', 4, true, true),
-- Services
('Scholar Tutoring Services', 'Expert tutoring in Mathematics, Physics, Chemistry, and Computer Science. Individual and group sessions available with experienced tutors.', 'Services', 'CCB', '+233287654321', 'https://wa.me/233287654321', '@scholartutoring', 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300&h=200&fit=crop', 5, true, true),
('Type & Print Express', 'Fast and affordable typing, printing, and document services. Perfect for assignments, projects, CVs, and academic materials.', 'Services', 'Unity Hall', '+233219876543', 'https://wa.me/233219876543', '@typeprintexpress', 'https://images.unsplash.com/photo-1586281010691-d0c50b20ef94?w=300&h=200&fit=crop', 2, true, true)
ON CONFLICT DO NOTHING;

INSERT INTO products (name, description, price, image_url, business_id, category, stock_quantity, is_available) VALUES
-- Los Barbados Products (Business ID: 1)
('Jollof Rice & Chicken', 'Perfectly seasoned Ghanaian jollof rice with tender fried chicken, coleslaw salad, and spicy pepper sauce. Our signature dish!', 25.00, 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=300&h=200&fit=crop', 1, 'Food & Drinks', 50, true),
('Banku with Tilapia', 'Traditional banku served with grilled tilapia fish, fresh tomatoes, onions, and authentic pepper sauce. A local favorite!', 30.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop', 1, 'Food & Drinks', 35, true),
('Fried Rice Special', 'Colorful fried rice with mixed vegetables, scrambled eggs, and your choice of chicken, beef, or shrimp. Perfectly seasoned.', 22.00, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300&h=200&fit=crop', 1, 'Food & Drinks', 40, true),
('Kelewele & Groundnuts', 'Spicy fried plantain cubes (kelewele) served with roasted groundnuts. Perfect snack for any time of day.', 8.00, 'https://images.unsplash.com/photo-1587132137056-bfbf0166836e?w=300&h=200&fit=crop', 1, 'Food & Drinks', 60, true),
-- Mama Efya''s Kitchen Products (Business ID: 2)
('Red Red with Plantain', 'Traditional red red (black-eyed peas stew) served with fried plantain and gari. Comfort food at its best.', 18.00, 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=300&h=200&fit=crop', 2, 'Food & Drinks', 45, true),
('Waakye with Stew', 'Rice and beans (waakye) served with beef stew, boiled egg, and traditional sides. A complete nutritious meal.', 20.00, 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=300&h=200&fit=crop', 2, 'Food & Drinks', 38, true),
('Fufu with Light Soup', 'Fresh fufu served with flavorful light soup containing fish, meat, and vegetables. Traditional dining experience.', 35.00, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=200&fit=crop', 2, 'Food & Drinks', 25, true),
-- Campus Smoothie Bar Products (Business ID: 3)
('Tropical Mango Smoothie', 'Fresh mango blended with pineapple, banana, and coconut milk. Naturally sweet and refreshing.', 12.00, 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=300&h=200&fit=crop', 3, 'Food & Drinks', 30, true),
('Green Power Smoothie', 'Spinach, apple, cucumber, lemon, and ginger blend. Packed with vitamins and perfect for energy boost.', 15.00, 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=300&h=200&fit=crop', 3, 'Food & Drinks', 25, true),
('Mixed Fruit Salad', 'Fresh seasonal fruits including watermelon, pineapple, orange, and grapes. Perfect healthy snack.', 10.00, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop', 3, 'Food & Drinks', 20, true),
-- Bro Yaw''s Joint Products (Business ID: 4)
('Grilled Chicken & Chips', 'Perfectly grilled chicken served with crispy chips and spicy sauce. A satisfying complete meal.', 28.00, 'https://images.unsplash.com/photo-1514516345957-556ca7d90a29?w=300&h=200&fit=crop', 4, 'Food & Drinks', 32, true),
('Beef Kebab Skewers', 'Tender beef kebabs marinated in special spices, grilled to perfection. Served with bread and sauce.', 24.00, 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=300&h=200&fit=crop', 4, 'Food & Drinks', 28, true),
-- Ayeduase Tech Solutions Products (Business ID: 5)
('Laptop Screen Replacement', 'Professional laptop screen replacement service with 6-month warranty. Compatible with all major brands including HP, Dell, Lenovo.', 180.00, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=200&fit=crop', 5, 'Electronics', 15, true),
('Phone Screen Repair', 'Quick and reliable phone screen repair for iPhone and Android devices. Original quality screens with warranty.', 80.00, 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=300&h=200&fit=crop', 5, 'Electronics', 25, true),
('Software Installation', 'Professional software installation including Windows, Office, antivirus, and specialized academic software.', 25.00, 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=300&h=200&fit=crop', 5, 'Electronics', 50, true),
('Data Recovery Service', 'Professional data recovery from damaged hard drives, USB drives, and memory cards. High success rate.', 120.00, 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=300&h=200&fit=crop', 5, 'Electronics', 10, true),
-- Campus Gadget Hub Products (Business ID: 6)
('USB-C Fast Charger', 'Original quality USB-C fast charger compatible with latest smartphones and laptops. 25W power delivery.', 35.00, 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=300&h=200&fit=crop', 6, 'Electronics', 45, true),
('Wireless Bluetooth Headphones', 'High-quality wireless Bluetooth headphones with noise cancellation and long battery life. Perfect for studying.', 85.00, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop', 6, 'Electronics', 20, true),
('Phone Case Collection', 'Protective phone cases for various phone models. Durable materials with stylish designs.', 15.00, 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=300&h=200&fit=crop', 6, 'Electronics', 60, true),
-- Kwaku''s Thrift Collections Products (Business ID: 7)
('Vintage Denim Jacket', 'Classic vintage denim jacket in excellent condition. Timeless style perfect for campus fashion.', 45.00, 'https://images.unsplash.com/photo-1544966503-7e5657c73161?w=300&h=200&fit=crop', 7, 'Fashion', 8, true),
('Designer Sneakers', 'Authentic pre-owned designer sneakers in great condition. Various brands and styles available.', 120.00, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300&h=200&fit=crop', 7, 'Fashion', 12, true),
('Casual T-Shirts Pack', 'Pack of 3 high-quality casual t-shirts in different colors. Comfortable cotton blend material.', 30.00, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=200&fit=crop', 7, 'Fashion', 25, true),
-- Efua''s Fashion House Products (Business ID: 8)
('Custom Kente Stole', 'Beautiful handwoven kente stole perfect for graduation ceremonies and special occasions. Custom colors available.', 75.00, 'https://images.unsplash.com/photo-1594736797933-d0ea5c706b88?w=300&h=200&fit=crop', 8, 'Fashion', 15, true),
('African Print Dress', 'Elegant African print dress with modern cut. Perfect for formal events and cultural celebrations.', 95.00, 'https://images.unsplash.com/photo-1594736797933-d0ea5c706b88?w=300&h=200&fit=crop', 8, 'Fashion', 10, true),
('Tailoring Service', 'Professional tailoring and alteration services. Transform your clothes for the perfect fit.', 40.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=200&fit=crop', 8, 'Fashion', 999, true),
-- Scholar Tutoring Services Products (Business ID: 9)
('Mathematics Tutoring', 'Individual or group mathematics tutoring covering calculus, algebra, statistics, and engineering mathematics.', 30.00, 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=300&h=200&fit=crop', 9, 'Services', 999, true),
('Computer Science Tutoring', 'Programming, algorithms, data structures, and software engineering tutoring by experienced computer science students.', 35.00, 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&h=200&fit=crop', 9, 'Services', 999, true),
('Physics & Chemistry Tutoring', 'Comprehensive physics and chemistry tutoring covering all undergraduate topics with practical examples.', 32.00, 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=300&h=200&fit=crop', 9, 'Services', 999, true),
-- Type & Print Express Products (Business ID: 10)
('Document Typing Service', 'Fast and accurate typing services for assignments, reports, CVs, and academic documents. Professional formatting included.', 2.00, 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300&h=200&fit=crop', 10, 'Services', 999, true),
('Printing & Binding', 'High-quality printing and binding services for thesis, projects, and assignments. Color and black & white options.', 1.00, 'https://images.unsplash.com/photo-1586281010691-d0c50b20ef94?w=300&h=200&fit=crop', 10, 'Services', 999, true),
('CV Design & Writing', 'Professional CV design and writing service to help you stand out. Modern templates and expert writing.', 50.00, 'https://images.unsplash.com/photo-1586281010691-d0c50b20ef94?w=300&h=200&fit=crop', 10, 'Services', 999, true)
ON CONFLICT DO NOTHING;

-- Insert sample reviews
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
ON CONFLICT DO NOTHING;


