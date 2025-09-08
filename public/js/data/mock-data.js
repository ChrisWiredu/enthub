// Centralized Mock Data for KNUST Enterprise Hub
// This file contains comprehensive dummy data for businesses and products

class MockDataService {
    constructor() {
        this.businesses = [];
        this.products = [];
        this.users = [];
        this.reviews = [];
        this.orders = [];
        
        this.initializeData();
    }

    initializeData() {
        this.createUsers();
        this.createBusinesses();
        this.createProducts();
        this.createReviews();
        this.createOrders();
        this.createAuditLogs();
        this.diversifyDemoStates();
        this.ensureImageCoverage();
    }

    createUsers() {
        this.users = [
            // Admin users
            {
                id: 1,
                username: 'admin_knust',
                email: 'admin@knust.edu.gh',
                first_name: 'Admin',
                last_name: 'KNUST',
                index_number: 'ADMIN001',
                hall_of_residence: 'Administration',
                department: 'Administration',
                phone_number: '+233501234567',
                is_verified: true,
                roles: ['admin'],
                is_suspended: false,
                created_at: '2023-01-01T00:00:00Z'
            },
            {
                id: 2,
                username: 'moderator_1',
                email: 'moderator1@knust.edu.gh',
                first_name: 'Sarah',
                last_name: 'Osei',
                index_number: 'ADMIN002',
                hall_of_residence: 'Administration',
                department: 'Student Affairs',
                phone_number: '+233501234568',
                is_verified: true,
                roles: ['admin'],
                is_suspended: false,
                created_at: '2023-01-15T00:00:00Z'
            },
            // Verified sellers (also buyers)
            {
                id: 3,
                username: 'kwame_mensah',
                email: 'kwame.mensah@st.knust.edu.gh',
                first_name: 'Kwame',
                last_name: 'Mensah',
                index_number: '20200123456',
                hall_of_residence: 'Unity Hall',
                department: 'Computer Science',
                phone_number: '+233257270471',
                is_verified: true,
                roles: ['buyer','seller'],
                isSellerVerified: true,
                studentIdUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop',
                created_at: '2023-01-10T00:00:00Z'
            },
            {
                id: 4,
                username: 'ama_serwaa',
                email: 'ama.serwaa@st.knust.edu.gh',
                first_name: 'Ama',
                last_name: 'Serwaa',
                index_number: '20210987654',
                hall_of_residence: 'Africa Hall',
                department: 'Business Administration',
                phone_number: '+233244556677',
                is_verified: true,
                roles: ['buyer','seller'],
                isSellerVerified: true,
                studentIdUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop',
                created_at: '2023-02-01T00:00:00Z'
            },
            {
                id: 5,
                username: 'kofi_tech',
                email: 'kofi.tech@st.knust.edu.gh',
                first_name: 'Kofi',
                last_name: 'Owusu',
                index_number: '20190789123',
                hall_of_residence: 'Republic Hall',
                department: 'Electrical Engineering',
                phone_number: '+233276889900',
                is_verified: true,
                roles: ['buyer','seller'],
                isSellerVerified: true,
                studentIdUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop',
                created_at: '2023-01-20T00:00:00Z'
            },
            // Pending sellers (unverified)
            {
                id: 6,
                username: 'efua_asante',
                email: 'efua.asante@st.knust.edu.gh',
                first_name: 'Efua',
                last_name: 'Asante',
                index_number: '20210234567',
                hall_of_residence: 'Queen\'s Hall',
                department: 'Fashion Design',
                phone_number: '+233265778899',
                is_verified: true,
                roles: ['buyer','seller'],
                isSellerVerified: false,
                studentIdUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop',
                created_at: '2023-03-01T00:00:00Z'
            },
            {
                id: 7,
                username: 'yaw_boateng',
                email: 'yaw.boateng@st.knust.edu.gh',
                first_name: 'Yaw',
                last_name: 'Boateng',
                index_number: '20210345678',
                hall_of_residence: 'Independence Hall',
                department: 'Mechanical Engineering',
                phone_number: '+233255667788',
                is_verified: true,
                roles: ['buyer','seller'],
                isSellerVerified: false,
                studentIdUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop',
                created_at: '2023-03-05T00:00:00Z'
            },
            {
                id: 8,
                username: 'akosua_gyamfi',
                email: 'akosua.gyamfi@st.knust.edu.gh',
                first_name: 'Akosua',
                last_name: 'Gyamfi',
                index_number: '20210456789',
                hall_of_residence: 'Unity Hall',
                department: 'Food Science',
                phone_number: '+233244556678',
                is_verified: true,
                roles: ['buyer','seller'],
                isSellerVerified: false,
                studentIdUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop',
                created_at: '2023-03-10T00:00:00Z'
            },
            {
                id: 9,
                username: 'kwaku_ansah',
                email: 'kwaku.ansah@st.knust.edu.gh',
                first_name: 'Kwaku',
                last_name: 'Ansah',
                index_number: '20210567890',
                hall_of_residence: 'Katanga Hall',
                department: 'Civil Engineering',
                phone_number: '+233265778890',
                is_verified: true,
                roles: ['buyer','seller'],
                isSellerVerified: false,
                studentIdUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop',
                created_at: '2023-03-15T00:00:00Z'
            },
            // Buyers only
            {
                id: 10,
                username: 'kwesi_manu',
                email: 'kwesi.manu@st.knust.edu.gh',
                first_name: 'Kwesi',
                last_name: 'Manu',
                index_number: '20200456789',
                hall_of_residence: 'Independence Hall',
                department: 'Mechanical Engineering',
                phone_number: '+233255667788',
                is_verified: true,
                roles: ['buyer'],
                is_suspended: false,
                created_at: '2023-02-15T00:00:00Z'
            },
            {
                id: 11,
                username: 'adwoa_konadu',
                email: 'adwoa.konadu@st.knust.edu.gh',
                first_name: 'Adwoa',
                last_name: 'Konadu',
                index_number: '20210678901',
                hall_of_residence: 'Queen\'s Hall',
                department: 'Pharmacy',
                phone_number: '+233244556679',
                is_verified: true,
                roles: ['buyer'],
                is_suspended: false,
                created_at: '2023-03-20T00:00:00Z'
            },
            {
                id: 12,
                username: 'kojo_nti',
                email: 'kojo.nti@st.knust.edu.gh',
                first_name: 'Kojo',
                last_name: 'Nti',
                index_number: '20210789012',
                hall_of_residence: 'Republic Hall',
                department: 'Mathematics',
                phone_number: '+233265778891',
                is_verified: true,
                roles: ['buyer'],
                is_suspended: false,
                created_at: '2023-03-25T00:00:00Z'
            },
            {
                id: 13,
                username: 'maame_akua',
                email: 'maame.akua@st.knust.edu.gh',
                first_name: 'Maame',
                last_name: 'Akua',
                index_number: '20210890123',
                hall_of_residence: 'Africa Hall',
                department: 'Economics',
                phone_number: '+233255667789',
                is_verified: true,
                roles: ['buyer'],
                is_suspended: false,
                created_at: '2023-04-01T00:00:00Z'
            },
            {
                id: 14,
                username: 'bright_owusu',
                email: 'bright.owusu@st.knust.edu.gh',
                first_name: 'Bright',
                last_name: 'Owusu',
                index_number: '20210901234',
                hall_of_residence: 'Unity Hall',
                department: 'Physics',
                phone_number: '+233244556680',
                is_verified: true,
                roles: ['buyer'],
                is_suspended: false,
                created_at: '2023-04-05T00:00:00Z'
            },
            // Service providers
            {
                id: 15,
                username: 'patience_quaye',
                email: 'patience.quaye@st.knust.edu.gh',
                first_name: 'Patience',
                last_name: 'Quaye',
                index_number: '20211012345',
                hall_of_residence: 'Queen\'s Hall',
                department: 'Education',
                phone_number: '+233265778892',
                is_verified: true,
                roles: ['buyer','service_provider'],
                is_suspended: false,
                created_at: '2023-04-10T00:00:00Z'
            },
            {
                id: 16,
                username: 'richmond_amponsah',
                email: 'richmond.amponsah@st.knust.edu.gh',
                first_name: 'Richmond',
                last_name: 'Amponsah',
                index_number: '20211123456',
                hall_of_residence: 'Independence Hall',
                department: 'Computer Science',
                phone_number: '+233255667790',
                is_verified: true,
                roles: ['buyer','service_provider'],
                is_suspended: false,
                created_at: '2023-04-15T00:00:00Z'
            },
            // Suspended users
            {
                id: 17,
                username: 'suspended_user',
                email: 'suspended@st.knust.edu.gh',
                first_name: 'Suspended',
                last_name: 'User',
                index_number: '20211234567',
                hall_of_residence: 'Republic Hall',
                department: 'Business',
                phone_number: '+233244556681',
                is_verified: true,
                roles: ['buyer'],
                is_suspended: true,
                created_at: '2023-02-01T00:00:00Z'
            }
        ];
    }

    createBusinesses() {
        this.businesses = [
            // Food & Drinks Businesses
            {
                id: 1,
                name: "Los Barbados",
                description: "Premium homemade Ghanaian and continental dishes delivered fresh to your hostel. We specialize in jollof rice, banku, fufu, and grilled meats with authentic spices.",
                category: "Food & Drinks",
                location: "Unity Hall",
                contact_number: "+233257270471",
                whatsapp_link: "https://wa.me/233257270471",
                instagram_handle: "@losbarbados_knust",
                logo_url: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgdmlld0JveD0iMCAwIDE1MCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxNTAiIGhlaWdodD0iMTUwIiBmaWxsPSIjNENBRjUwIi8+Cjx0ZXh0IHg9Ijc1IiB5PSI3NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkxPU0I8L3RleHQ+Cjwvc3ZnPg==",
                owner_id: 3,
                is_verified: true,
                is_active: true,
                operating_hours: "7:00 AM - 10:00 PM",
                delivery_fee: 3.00,
                min_order: 15.00,
                average_rating: 4.6,
                review_count: 127,
                total_sales: 1850,
                created_at: "2023-01-15T00:00:00Z"
            },
            {
                id: 2,
                name: "Mama Efya's Kitchen",
                description: "Authentic traditional Ghanaian cuisine made with love. Famous for our banku with tilapia, red red, and waakye. Using fresh ingredients and traditional recipes.",
                category: "Food & Drinks",
                location: "Queen's Hall",
                contact_number: "+233244556677",
                whatsapp_link: "https://wa.me/233244556677",
                instagram_handle: "@mamaefyaskitchen",
                logo_url: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=200&fit=crop",
                owner_id: 4,
                is_verified: true,
                is_active: true,
                operating_hours: "6:00 AM - 9:00 PM",
                delivery_fee: 2.50,
                min_order: 12.00,
                average_rating: 4.8,
                review_count: 203,
                total_sales: 2340,
                created_at: "2023-02-20T00:00:00Z"
            },
            {
                id: 3,
                name: "Campus Smoothie Bar",
                description: "Fresh smoothies, natural juices, and healthy snacks perfect for busy students. Made with fresh fruits and superfoods to keep you energized.",
                category: "Food & Drinks",
                location: "Republic Hall",
                contact_number: "+233276889900",
                whatsapp_link: "https://wa.me/233276889900",
                instagram_handle: "@campussmoothiebar",
                logo_url: "https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=300&h=200&fit=crop",
                owner_id: 5,
                is_verified: false,
                is_active: true,
                operating_hours: "6:30 AM - 8:00 PM",
                delivery_fee: 2.00,
                min_order: 8.00,
                average_rating: 4.4,
                review_count: 89,
                total_sales: 1120,
                created_at: "2023-03-10T00:00:00Z"
            },
            {
                id: 4,
                name: "Bro Yaw's Joint",
                description: "The ultimate spot for grilled meats, kebabs, and local favorites. Perfect for late-night cravings with fast delivery across campus.",
                category: "Food & Drinks",
                location: "Katanga Hall",
                contact_number: "+233234567890",
                whatsapp_link: "https://wa.me/233234567890",
                instagram_handle: "@broyawsjoint",
                logo_url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=300&h=200&fit=crop",
                owner_id: 3,
                is_verified: true,
                is_active: true,
                operating_hours: "11:00 AM - 11:00 PM",
                delivery_fee: 4.00,
                min_order: 20.00,
                average_rating: 4.2,
                review_count: 156,
                total_sales: 1670,
                created_at: "2023-01-25T00:00:00Z"
            },

            // Electronics & Tech Businesses
            {
                id: 5,
                name: "Ayeduase Tech Solutions",
                description: "Professional electronics repair services including laptop repairs, phone screen replacements, software installations, and data recovery. Certified technicians with warranty.",
                category: "Electronics",
                location: "CCB",
                contact_number: "+233255667788",
                whatsapp_link: "https://wa.me/233255667788",
                instagram_handle: "@ayeduasetech",
                logo_url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=300&h=200&fit=crop",
                owner_id: 3,
                is_verified: true,
                is_active: true,
                operating_hours: "8:00 AM - 6:00 PM",
                delivery_fee: 5.00,
                min_order: 50.00,
                average_rating: 4.7,
                review_count: 94,
                total_sales: 850,
                created_at: "2023-02-01T00:00:00Z"
            },
            {
                id: 6,
                name: "Campus Gadget Hub",
                description: "Your one-stop shop for electronics, phone accessories, chargers, headphones, and gadgets. Original products with student-friendly prices.",
                category: "Electronics",
                location: "Independence Hall",
                contact_number: "+233265778899",
                whatsapp_link: "https://wa.me/233265778899",
                instagram_handle: "@campusgadgethub",
                logo_url: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=300&h=200&fit=crop",
                owner_id: 4,
                is_verified: true,
                is_active: true,
                operating_hours: "9:00 AM - 8:00 PM",
                delivery_fee: 3.00,
                min_order: 25.00,
                average_rating: 4.3,
                review_count: 67,
                total_sales: 720,
                created_at: "2023-03-15T00:00:00Z"
            },

            // Fashion Businesses
            {
                id: 7,
                name: "Kwaku's Thrift Collections",
                description: "Trendy second-hand clothes, vintage pieces, and accessories at unbeatable prices. Carefully curated fashion for the style-conscious student.",
                category: "Fashion",
                location: "Africa Hall",
                contact_number: "+233298765432",
                whatsapp_link: "https://wa.me/233298765432",
                instagram_handle: "@kwakuthrift",
                logo_url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=200&fit=crop",
                owner_id: 1,
                is_verified: true,
                is_active: true,
                operating_hours: "10:00 AM - 7:00 PM",
                delivery_fee: 4.00,
                min_order: 30.00,
                average_rating: 4.1,
                review_count: 78,
                total_sales: 560,
                created_at: "2023-02-14T00:00:00Z"
            },
            {
                id: 8,
                name: "Efua's Fashion House",
                description: "Custom clothing, traditional wear, and modern designs. Specializing in kente accessories, African prints, and bespoke tailoring services.",
                category: "Fashion",
                location: "Queen's Hall",
                contact_number: "+233265778899",
                whatsapp_link: "https://wa.me/233265778899",
                instagram_handle: "@efuasfashionhouse",
                logo_url: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=300&h=200&fit=crop",
                owner_id: 4,
                is_verified: false,
                is_active: true,
                operating_hours: "9:00 AM - 6:00 PM",
                delivery_fee: 5.00,
                min_order: 40.00,
                average_rating: 4.9,
                review_count: 112,
                total_sales: 980,
                created_at: "2023-01-30T00:00:00Z"
            },

            // Services
            {
                id: 9,
                name: "Scholar Tutoring Services",
                description: "Expert tutoring in Mathematics, Physics, Chemistry, and Computer Science. Individual and group sessions available with experienced tutors.",
                category: "Services",
                location: "CCB",
                contact_number: "+233287654321",
                whatsapp_link: "https://wa.me/233287654321",
                instagram_handle: "@scholartutoring",
                logo_url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300&h=200&fit=crop",
                owner_id: 5,
                is_verified: true,
                is_active: true,
                operating_hours: "2:00 PM - 9:00 PM",
                delivery_fee: 0.00,
                min_order: 25.00,
                average_rating: 4.8,
                review_count: 145,
                total_sales: 1240,
                created_at: "2023-02-28T00:00:00Z"
            },
            {
                id: 10,
                name: "Type & Print Express",
                description: "Fast and affordable typing, printing, and document services. Perfect for assignments, projects, CVs, and academic materials.",
                category: "Services",
                location: "Unity Hall",
                contact_number: "+233219876543",
                whatsapp_link: "https://wa.me/233219876543",
                instagram_handle: "@typeprintexpress",
                logo_url: "https://images.unsplash.com/photo-1586281010691-d0c50b20ef94?w=300&h=200&fit=crop",
                owner_id: 2,
                is_verified: true,
                is_active: true,
                operating_hours: "7:00 AM - 10:00 PM",
                delivery_fee: 2.00,
                min_order: 5.00,
                average_rating: 4.5,
                review_count: 89,
                total_sales: 670,
                created_at: "2023-03-05T00:00:00Z"
            },
            {
                id: 11,
                name: "Campus Bookstore Plus",
                description: "Textbooks, novels, stationery, and academic materials for all departments.",
                category: "Books & Stationery",
                location: "CCB",
                contact_number: "+233209988776",
                whatsapp_link: "https://wa.me/233209988776",
                instagram_handle: "@knust_bookstore",
                logo_url: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=200&fit=crop",
                owner_id: 3,
                is_verified: true,
                is_active: true,
                operating_hours: "8:00 AM - 6:00 PM",
                average_rating: 4.2,
                review_count: 43,
                total_sales: 540,
                created_at: "2023-04-01T00:00:00Z"
            },
            {
                id: 12,
                name: "FitLife Gym & Wellness",
                description: "Student fitness center with workout equipment and wellness programs.",
                category: "Health & Wellness",
                location: "Katanga Hall",
                contact_number: "+233258877665",
                whatsapp_link: "https://wa.me/233258877665",
                instagram_handle: "@fitlife_knust",
                logo_url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=200&fit=crop",
                owner_id: 1,
                is_verified: true,
                is_active: true,
                operating_hours: "6:00 AM - 10:00 PM",
                average_rating: 4.6,
                review_count: 58,
                total_sales: 890,
                created_at: "2023-04-15T00:00:00Z"
            }
        ];

        // Ensure we have at least 5 businesses per major category by padding with realistic placeholders
        this.padBusinessesPerCategory(5);
    }

    createProducts() {
        this.products = [
            // Los Barbados Products (Business ID: 1)
            {
                id: 1,
                name: "Jollof Rice & Chicken",
                description: "Perfectly seasoned Ghanaian jollof rice with tender fried chicken, coleslaw salad, and spicy pepper sauce. Our signature dish!",
                price: 25.00,
                image_url: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=300&h=200&fit=crop",
                business_id: 1,
                category: "Food & Drinks",
                stock_quantity: 50,
                is_available: true,
                preparation_time: "20-25 minutes",
                spice_level: "Medium",
                created_at: "2023-01-15T00:00:00Z"
            },
            {
                id: 2,
                name: "Banku with Tilapia",
                description: "Traditional banku served with grilled tilapia fish, fresh tomatoes, onions, and authentic pepper sauce. A local favorite!",
                price: 30.00,
                image_url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop",
                business_id: 1,
                category: "Food & Drinks",
                stock_quantity: 35,
                is_available: true,
                preparation_time: "25-30 minutes",
                spice_level: "Hot",
                created_at: "2023-01-15T00:00:00Z"
            },
            {
                id: 3,
                name: "Fried Rice Special",
                description: "Colorful fried rice with mixed vegetables, scrambled eggs, and your choice of chicken, beef, or shrimp. Perfectly seasoned.",
                price: 22.00,
                image_url: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300&h=200&fit=crop",
                business_id: 1,
                category: "Food & Drinks",
                stock_quantity: 40,
                is_available: true,
                preparation_time: "15-20 minutes",
                spice_level: "Mild",
                created_at: "2023-01-15T00:00:00Z"
            },
            {
                id: 4,
                name: "Kelewele & Groundnuts",
                description: "Spicy fried plantain cubes (kelewele) served with roasted groundnuts. Perfect snack for any time of day.",
                price: 8.00,
                image_url: "https://images.unsplash.com/photo-1587132137056-bfbf0166836e?w=300&h=200&fit=crop",
                business_id: 1,
                category: "Food & Drinks",
                stock_quantity: 60,
                is_available: true,
                preparation_time: "10 minutes",
                spice_level: "Hot",
                created_at: "2023-01-15T00:00:00Z"
            },

            // Mama Efya's Kitchen Products (Business ID: 2)
            {
                id: 5,
                name: "Red Red with Plantain",
                description: "Traditional red red (black-eyed peas stew) served with fried plantain and gari. Comfort food at its best.",
                price: 18.00,
                image_url: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=300&h=200&fit=crop",
                business_id: 2,
                category: "Food & Drinks",
                stock_quantity: 45,
                is_available: true,
                preparation_time: "15 minutes",
                spice_level: "Medium",
                created_at: "2023-02-20T00:00:00Z"
            },
            {
                id: 6,
                name: "Waakye with Stew",
                description: "Rice and beans (waakye) served with beef stew, boiled egg, and traditional sides. A complete nutritious meal.",
                price: 20.00,
                image_url: "https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=300&h=200&fit=crop",
                business_id: 2,
                category: "Food & Drinks",
                stock_quantity: 38,
                is_available: true,
                preparation_time: "12 minutes",
                spice_level: "Medium",
                created_at: "2023-02-20T00:00:00Z"
            },
            {
                id: 7,
                name: "Fufu with Light Soup",
                description: "Fresh fufu served with flavorful light soup containing fish, meat, and vegetables. Traditional dining experience.",
                price: 35.00,
                image_url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&h=200&fit=crop",
                business_id: 2,
                category: "Food & Drinks",
                stock_quantity: 25,
                is_available: true,
                preparation_time: "30 minutes",
                spice_level: "Medium",
                created_at: "2023-02-20T00:00:00Z"
            },

            // Campus Smoothie Bar Products (Business ID: 3)
            {
                id: 8,
                name: "Tropical Mango Smoothie",
                description: "Fresh mango blended with pineapple, banana, and coconut milk. Naturally sweet and refreshing.",
                price: 12.00,
                image_url: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=300&h=200&fit=crop",
                business_id: 3,
                category: "Food & Drinks",
                stock_quantity: 30,
                is_available: true,
                preparation_time: "5 minutes",
                size: "500ml",
                created_at: "2023-03-10T00:00:00Z"
            },
            {
                id: 9,
                name: "Green Power Smoothie",
                description: "Spinach, apple, cucumber, lemon, and ginger blend. Packed with vitamins and perfect for energy boost.",
                price: 15.00,
                image_url: "https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=300&h=200&fit=crop",
                business_id: 3,
                category: "Food & Drinks",
                stock_quantity: 25,
                is_available: true,
                preparation_time: "5 minutes",
                size: "500ml",
                created_at: "2023-03-10T00:00:00Z"
            },
            {
                id: 10,
                name: "Mixed Fruit Salad",
                description: "Fresh seasonal fruits including watermelon, pineapple, orange, and grapes. Perfect healthy snack.",
                price: 10.00,
                image_url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop",
                business_id: 3,
                category: "Food & Drinks",
                stock_quantity: 20,
                is_available: true,
                preparation_time: "3 minutes",
                size: "Medium bowl",
                created_at: "2023-03-10T00:00:00Z"
            },

            // Bro Yaw's Joint Products (Business ID: 4)
            {
                id: 11,
                name: "Grilled Chicken & Chips",
                description: "Perfectly grilled chicken served with crispy chips and spicy sauce. A satisfying complete meal.",
                price: 28.00,
                image_url: "https://images.unsplash.com/photo-1514516345957-556ca7d90a29?w=300&h=200&fit=crop",
                business_id: 4,
                category: "Food & Drinks",
                stock_quantity: 32,
                is_available: true,
                preparation_time: "25 minutes",
                spice_level: "Medium",
                created_at: "2023-01-25T00:00:00Z"
            },
            {
                id: 12,
                name: "Beef Kebab Skewers",
                description: "Tender beef kebabs marinated in special spices, grilled to perfection. Served with bread and sauce.",
                price: 24.00,
                image_url: "https://images.unsplash.com/photo-1529042410759-befb1204b468?w=300&h=200&fit=crop",
                business_id: 4,
                category: "Food & Drinks",
                stock_quantity: 28,
                is_available: true,
                preparation_time: "20 minutes",
                spice_level: "Medium",
                created_at: "2023-01-25T00:00:00Z"
            },

            // Ayeduase Tech Solutions Products (Business ID: 5)
            {
                id: 13,
                name: "Laptop Screen Replacement",
                description: "Professional laptop screen replacement service with 6-month warranty. Compatible with all major brands including HP, Dell, Lenovo.",
                price: 180.00,
                image_url: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=200&fit=crop",
                business_id: 5,
                category: "Electronics",
                stock_quantity: 15,
                is_available: true,
                service_time: "2-4 hours",
                warranty: "6 months",
                created_at: "2023-02-01T00:00:00Z"
            },
            {
                id: 14,
                name: "Phone Screen Repair",
                description: "Quick and reliable phone screen repair for iPhone and Android devices. Original quality screens with warranty.",
                price: 80.00,
                image_url: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=300&h=200&fit=crop",
                business_id: 5,
                category: "Electronics",
                stock_quantity: 25,
                is_available: true,
                service_time: "30-60 minutes",
                warranty: "3 months",
                created_at: "2023-02-01T00:00:00Z"
            },
            {
                id: 15,
                name: "Software Installation",
                description: "Professional software installation including Windows, Office, antivirus, and specialized academic software.",
                price: 25.00,
                image_url: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=300&h=200&fit=crop",
                business_id: 5,
                category: "Electronics",
                stock_quantity: 50,
                is_available: true,
                service_time: "1-2 hours",
                warranty: "1 month support",
                created_at: "2023-02-01T00:00:00Z"
            },
            {
                id: 16,
                name: "Data Recovery Service",
                description: "Professional data recovery from damaged hard drives, USB drives, and memory cards. High success rate.",
                price: 120.00,
                image_url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=300&h=200&fit=crop",
                business_id: 5,
                category: "Electronics",
                stock_quantity: 10,
                is_available: true,
                service_time: "1-3 days",
                warranty: "Success guarantee",
                created_at: "2023-02-01T00:00:00Z"
            },

            // Campus Gadget Hub Products (Business ID: 6)
            {
                id: 17,
                name: "USB-C Fast Charger",
                description: "Original quality USB-C fast charger compatible with latest smartphones and laptops. 25W power delivery.",
                price: 35.00,
                image_url: "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=300&h=200&fit=crop",
                business_id: 6,
                category: "Electronics",
                stock_quantity: 45,
                is_available: true,
                warranty: "1 year",
                brand: "Original",
                created_at: "2023-03-15T00:00:00Z"
            },
            {
                id: 18,
                name: "Wireless Bluetooth Headphones",
                description: "High-quality wireless Bluetooth headphones with noise cancellation and long battery life. Perfect for studying.",
                price: 85.00,
                image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop",
                business_id: 6,
                category: "Electronics",
                stock_quantity: 20,
                is_available: true,
                warranty: "6 months",
                brand: "Generic",
                created_at: "2023-03-15T00:00:00Z"
            },
            {
                id: 19,
                name: "Phone Case Collection",
                description: "Protective phone cases for various phone models. Durable materials with stylish designs.",
                price: 15.00,
                image_url: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=300&h=200&fit=crop",
                business_id: 6,
                category: "Electronics",
                stock_quantity: 60,
                is_available: true,
                warranty: "3 months",
                brand: "Various",
                created_at: "2023-03-15T00:00:00Z"
            },

            // Kwaku's Thrift Collections Products (Business ID: 7)
            {
                id: 20,
                name: "Vintage Denim Jacket",
                description: "Classic vintage denim jacket in excellent condition. Timeless style perfect for campus fashion.",
                price: 45.00,
                image_url: "https://images.unsplash.com/photo-1544966503-7e5657c73161?w=300&h=200&fit=crop",
                business_id: 7,
                category: "Fashion",
                stock_quantity: 8,
                is_available: true,
                size: "Multiple sizes",
                condition: "Excellent",
                created_at: "2023-02-14T00:00:00Z"
            },
            {
                id: 21,
                name: "Designer Sneakers",
                description: "Authentic pre-owned designer sneakers in great condition. Various brands and styles available.",
                price: 120.00,
                image_url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=300&h=200&fit=crop",
                business_id: 7,
                category: "Fashion",
                stock_quantity: 12,
                is_available: true,
                size: "Multiple sizes",
                condition: "Very Good",
                created_at: "2023-02-14T00:00:00Z"
            },
            {
                id: 22,
                name: "Casual T-Shirts Pack",
                description: "Pack of 3 high-quality casual t-shirts in different colors. Comfortable cotton blend material.",
                price: 30.00,
                image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=200&fit=crop",
                business_id: 7,
                category: "Fashion",
                stock_quantity: 25,
                is_available: true,
                size: "S, M, L, XL",
                condition: "Good",
                created_at: "2023-02-14T00:00:00Z"
            },

            // Efua's Fashion House Products (Business ID: 8)
            {
                id: 23,
                name: "Custom Kente Stole",
                description: "Beautiful handwoven kente stole perfect for graduation ceremonies and special occasions. Custom colors available.",
                price: 75.00,
                image_url: "https://images.unsplash.com/photo-1594736797933-d0ea5c706b88?w=300&h=200&fit=crop",
                business_id: 8,
                category: "Fashion",
                stock_quantity: 15,
                is_available: true,
                material: "Cotton blend",
                customizable: true,
                created_at: "2023-01-30T00:00:00Z"
            },
            {
                id: 24,
                name: "African Print Dress",
                description: "Elegant African print dress with modern cut. Perfect for formal events and cultural celebrations.",
                price: 95.00,
                image_url: "https://images.unsplash.com/photo-1594736797933-d0ea5c706b88?w=300&h=200&fit=crop",
                business_id: 8,
                category: "Fashion",
                stock_quantity: 10,
                is_available: true,
                material: "Ankara",
                customizable: true,
                created_at: "2023-01-30T00:00:00Z"
            },
            {
                id: 25,
                name: "Tailoring Service",
                description: "Professional tailoring and alteration services. Transform your clothes for the perfect fit.",
                price: 40.00,
                image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=200&fit=crop",
                business_id: 8,
                category: "Fashion",
                stock_quantity: 999,
                is_available: true,
                service_time: "2-5 days",
                customizable: true,
                created_at: "2023-01-30T00:00:00Z"
            },

            // Scholar Tutoring Services Products (Business ID: 9)
            {
                id: 26,
                name: "Mathematics Tutoring",
                description: "Individual or group mathematics tutoring covering calculus, algebra, statistics, and engineering mathematics.",
                price: 30.00,
                image_url: "https://images.unsplash.com/photo-1596495578065-6e0763fa1178?w=300&h=200&fit=crop",
                business_id: 9,
                category: "Services",
                stock_quantity: 999,
                is_available: true,
                duration: "1 hour",
                session_type: "Individual/Group",
                created_at: "2023-02-28T00:00:00Z"
            },
            {
                id: 27,
                name: "Computer Science Tutoring",
                description: "Programming, algorithms, data structures, and software engineering tutoring by experienced computer science students.",
                price: 35.00,
                image_url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&h=200&fit=crop",
                business_id: 9,
                category: "Services",
                stock_quantity: 999,
                is_available: true,
                duration: "1 hour",
                session_type: "Individual/Group",
                created_at: "2023-02-28T00:00:00Z"
            },
            {
                id: 28,
                name: "Physics & Chemistry Tutoring",
                description: "Comprehensive physics and chemistry tutoring covering all undergraduate topics with practical examples.",
                price: 32.00,
                image_url: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=300&h=200&fit=crop",
                business_id: 9,
                category: "Services",
                stock_quantity: 999,
                is_available: true,
                duration: "1 hour",
                session_type: "Individual/Group",
                created_at: "2023-02-28T00:00:00Z"
            },

            // Type & Print Express Products (Business ID: 10)
            {
                id: 29,
                name: "Document Typing Service",
                description: "Fast and accurate typing services for assignments, reports, CVs, and academic documents. Professional formatting included.",
                price: 2.00,
                image_url: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300&h=200&fit=crop",
                business_id: 10,
                category: "Services",
                stock_quantity: 999,
                is_available: true,
                unit: "Per page",
                turnaround: "Same day",
                created_at: "2023-03-05T00:00:00Z"
            },
            {
                id: 30,
                name: "Printing & Binding",
                description: "High-quality printing and binding services for thesis, projects, and assignments. Color and black & white options.",
                price: 1.00,
                image_url: "https://images.unsplash.com/photo-1586281010691-d0c50b20ef94?w=300&h=200&fit=crop",
                business_id: 10,
                category: "Services",
                stock_quantity: 999,
                is_available: true,
                unit: "Per page",
                turnaround: "1 hour",
                created_at: "2023-03-05T00:00:00Z"
            },
            {
                id: 31,
                name: "CV Design & Writing",
                description: "Professional CV design and writing service to help you stand out. Modern templates and expert writing.",
                price: 50.00,
                image_url: "https://images.unsplash.com/photo-1586281010691-d0c50b20ef94?w=300&h=200&fit=crop",
                business_id: 10,
                category: "Services",
                stock_quantity: 999,
                is_available: true,
                unit: "Complete CV",
                turnaround: "2-3 days",
                created_at: "2023-03-05T00:00:00Z"
            },
            {
                id: 32,
                name: "Engineering Mathematics Textbook",
                description: "Required textbook for Engineering Mathematics I & II",
                price: 100.00,
                image_url: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd87?w=300&h=200&fit=crop",
                business_id: 11,
                category: "Books & Stationery",
                stock_quantity: 15,
                is_available: true,
                created_at: "2023-04-01T00:00:00Z"
            },
            {
                id: 33,
                name: "KNUST Branded Notebooks (Pack of 5)",
                description: "High-quality notebooks with KNUST logo, A4 size",
                price: 30.00,
                image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=200&fit=crop",
                business_id: 11,
                category: "Books & Stationery",
                stock_quantity: 50,
                is_available: true,
                created_at: "2023-04-02T00:00:00Z"
            },
            {
                id: 34,
                name: "Scientific Calculator",
                description: "Casio FX-991EX ClassWiz scientific calculator",
                price: 75.00,
                image_url: "https://images.unsplash.com/photo-1584697964191-5c35ef83d63a?w=300&h=200&fit=crop",
                business_id: 11,
                category: "Books & Stationery",
                stock_quantity: 35,
                is_available: true,
                created_at: "2023-04-03T00:00:00Z"
            },
            {
                id: 35,
                name: "Monthly Gym Membership",
                description: "Access to all gym equipment and group classes for one month",
                price: 100.00,
                image_url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=200&fit=crop",
                business_id: 12,
                category: "Health & Wellness",
                stock_quantity: 999,
                is_available: true,
                created_at: "2023-04-15T00:00:00Z"
            },
            {
                id: 36,
                name: "Personal Training Session (1 Hour)",
                description: "One-on-one personal training session with certified trainer",
                price: 70.00,
                image_url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=200&fit=crop",
                business_id: 12,
                category: "Health & Wellness",
                stock_quantity: 999,
                is_available: true,
                created_at: "2023-04-15T00:00:00Z"
            },
            {
                id: 37,
                name: "Protein Shake (Post-Workout)",
                description: "High-protein recovery shake with whey and banana",
                price: 25.00,
                image_url: "https://images.unsplash.com/photo-1586201375761-83865001e31b?w=300&h=200&fit=crop",
                business_id: 12,
                category: "Health & Wellness",
                stock_quantity: 60,
                is_available: true,
                created_at: "2023-04-15T00:00:00Z"
            }
        ];
    }

    createReviews() {
        this.reviews = [
            { id: 1, user_id: 2, business_id: 1, rating: 5, comment: "Amazing jollof rice! Delivered hot and on time.", created_at: "2023-04-01T00:00:00Z" },
            { id: 2, user_id: 3, business_id: 1, rating: 4, comment: "Good food, reasonable prices. Will order again.", created_at: "2023-04-02T00:00:00Z" },
            { id: 3, user_id: 4, business_id: 2, rating: 5, comment: "Authentic Ghanaian taste. Mama Efya is the best!", created_at: "2023-04-03T00:00:00Z" },
            { id: 4, user_id: 1, business_id: 5, rating: 5, comment: "Fixed my laptop screen perfectly. Great service!", created_at: "2023-04-04T00:00:00Z" },
            { id: 5, user_id: 5, business_id: 8, rating: 5, comment: "Beautiful kente stole for graduation. Highly recommended!", created_at: "2023-04-05T00:00:00Z" }
        ];
    }

    createOrders() {
        this.orders = [
            {
                id: 1,
                user_id: 10,
                business_id: 1,
                total_amount: 47.00,
                delivery_address: "Unity Hall, Room 204",
                payment_method: "momo",
                status: "completed",
                created_at: "2023-04-01T12:30:00Z",
                items: [
                    { product_id: 1, quantity: 1, unit_price: 25.00 },
                    { product_id: 4, quantity: 2, unit_price: 8.00 },
                    { delivery_fee: 3.00 }
                ]
            },
            {
                id: 2,
                user_id: 11,
                business_id: 5,
                total_amount: 185.00,
                delivery_address: "Independence Hall",
                payment_method: "cash",
                status: "pending",
                created_at: "2023-04-05T10:15:00Z",
                items: [
                    { product_id: 13, quantity: 1, unit_price: 180.00 },
                    { delivery_fee: 5.00 }
                ]
            },
            {
                id: 3,
                user_id: 12,
                business_id: 3,
                total_amount: 27.00,
                delivery_address: "Republic Hall",
                payment_method: "momo",
                status: "confirmed",
                created_at: "2023-04-07T08:00:00Z",
                items: [ { product_id: 8, quantity: 1, unit_price: 12.00 }, { product_id: 10, quantity: 1, unit_price: 10.00 }, { delivery_fee: 5.00 } ]
            },
            {
                id: 4,
                user_id: 13,
                business_id: 4,
                total_amount: 28.00,
                delivery_address: "Katanga Hall",
                payment_method: "cash",
                status: "preparing",
                created_at: "2023-04-08T13:45:00Z",
                items: [ { product_id: 11, quantity: 1, unit_price: 28.00 } ]
            },
            {
                id: 5,
                user_id: 14,
                business_id: 7,
                total_amount: 120.00,
                delivery_address: "Africa Hall",
                payment_method: "momo",
                status: "ready",
                created_at: "2023-04-09T16:20:00Z",
                items: [ { product_id: 21, quantity: 1, unit_price: 120.00 } ]
            },
            {
                id: 6,
                user_id: 10,
                business_id: 8,
                total_amount: 95.00,
                delivery_address: "Queen's Hall",
                payment_method: "momo",
                status: "cancelled",
                created_at: "2023-04-10T11:10:00Z",
                items: [ { product_id: 24, quantity: 1, unit_price: 95.00 } ]
            }
        ];
    }

    createAuditLogs() {
        this.auditLogs = [
            // Recent audit logs (last 24 hours)
            {
                id: 1,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'verify_seller',
                target_type: 'user',
                target_id: 3,
                detail: 'Verified seller kwame_mensah',
                created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
            },
            {
                id: 2,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'approve_business',
                target_type: 'business',
                target_id: 1,
                detail: 'Approved business Los Barbados',
                created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() // 4 hours ago
            },
            {
                id: 3,
                admin_id: 2,
                admin_username: 'moderator_1',
                action: 'reject_seller',
                target_type: 'user',
                target_id: 6,
                detail: 'Rejected seller efua_asante - Invalid student ID',
                created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() // 6 hours ago
            },
            {
                id: 4,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'suspend_user',
                target_type: 'user',
                target_id: 17,
                detail: 'Suspended user for policy violation',
                created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString() // 8 hours ago
            },
            {
                id: 5,
                admin_id: 2,
                admin_username: 'moderator_1',
                action: 'delete_product',
                target_type: 'product',
                target_id: 12,
                detail: 'Removed inappropriate product content',
                created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() // 12 hours ago
            },
            {
                id: 6,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'verify_seller',
                target_type: 'user',
                target_id: 4,
                detail: 'Verified seller ama_serwaa',
                created_at: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString() // 18 hours ago
            },
            {
                id: 7,
                admin_id: 2,
                admin_username: 'moderator_1',
                action: 'approve_business',
                target_type: 'business',
                target_id: 2,
                detail: 'Approved business Mama Efya\'s Kitchen',
                created_at: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString() // 20 hours ago
            },
            // Older audit logs (2-7 days ago)
            {
                id: 8,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'verify_seller',
                target_type: 'user',
                target_id: 5,
                detail: 'Verified seller kofi_tech',
                created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
            },
            {
                id: 9,
                admin_id: 2,
                admin_username: 'moderator_1',
                action: 'reject_business',
                target_type: 'business',
                target_id: 3,
                detail: 'Rejected business - Incomplete documentation',
                created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days ago
            },
            {
                id: 10,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'delete_user',
                target_type: 'user',
                target_id: 18,
                detail: 'Deleted user account - Spam violations',
                created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() // 4 days ago
            },
            {
                id: 11,
                admin_id: 2,
                admin_username: 'moderator_1',
                action: 'approve_business',
                target_type: 'business',
                target_id: 5,
                detail: 'Approved business Ayeduase Tech Solutions',
                created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() // 5 days ago
            },
            {
                id: 12,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'verify_seller',
                target_type: 'user',
                target_id: 7,
                detail: 'Verified seller yaw_boateng',
                created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() // 6 days ago
            },
            {
                id: 13,
                admin_id: 2,
                admin_username: 'moderator_1',
                action: 'suspend_user',
                target_type: 'user',
                target_id: 19,
                detail: 'Suspended user - Payment issues',
                created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days ago
            },
            // System actions
            {
                id: 14,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'system_maintenance',
                target_type: 'system',
                target_id: null,
                detail: 'Performed database optimization',
                created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() // 1 day ago
            },
            {
                id: 15,
                admin_id: 2,
                admin_username: 'moderator_1',
                action: 'bulk_verify_sellers',
                target_type: 'user',
                target_id: null,
                detail: 'Bulk verified 5 sellers',
                created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days ago
            },
            {
                id: 16,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'export_data',
                target_type: 'system',
                target_id: null,
                detail: 'Exported user data for reporting',
                created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() // 5 days ago
            },
            {
                id: 17,
                admin_id: 2,
                admin_username: 'moderator_1',
                action: 'update_system_settings',
                target_type: 'system',
                target_id: null,
                detail: 'Updated platform configuration',
                created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() // 6 days ago
            },
            {
                id: 18,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'delete_business',
                target_type: 'business',
                target_id: 20,
                detail: 'Deleted business - Fraudulent activity',
                created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() // 8 days ago
            },
            {
                id: 19,
                admin_id: 2,
                admin_username: 'moderator_1',
                action: 'approve_business',
                target_type: 'business',
                target_id: 6,
                detail: 'Approved business Campus Gadget Hub',
                created_at: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString() // 9 days ago
            },
            {
                id: 20,
                admin_id: 1,
                admin_username: 'admin_knust',
                action: 'verify_seller',
                target_type: 'user',
                target_id: 8,
                detail: 'Verified seller akosua_gyamfi',
                created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() // 10 days ago
            }
        ];
    }

    // Getter methods for accessing data
    getAllBusinesses() {
        return this.businesses;
    }

    getAllProducts() {
        // Return core products plus generated ones for businesses without products
        const generated = this.generateProductsForAllBusinesses();
        // Merge without duplicating ids
        const existingIds = new Set(this.products.map(p => String(p.id)));
        const merged = [...this.products, ...generated.filter(p => !existingIds.has(String(p.id)))];
        return merged;
    }

    getProductsByBusinessId(businessId) {
        const explicit = this.products.filter(product => product.business_id === businessId);
        if (explicit.length > 0) return explicit;
        // Generate fallback products/services for this business
        const business = this.getBusinessById(businessId);
        return business ? this.generateProductsForBusiness(business, 4) : [];
    }

    getBusinessById(id) {
        return this.businesses.find(business => business.id === id);
    }

    getProductById(id) {
        return this.products.find(product => product.id === id);
    }

    getUserById(id) {
        return this.users.find(user => user.id === id);
    }

    getReviewsByBusinessId(businessId) {
        return this.reviews.filter(review => review.business_id === businessId);
    }

    getOrdersByUserId(userId) {
        return this.orders.filter(order => order.user_id === userId);
    }

    getAllAuditLogs() {
        return this.auditLogs;
    }

    getAuditLogsByAdminId(adminId) {
        return this.auditLogs.filter(log => log.admin_id === adminId);
    }

    // Utility methods
    getBusinessesByCategory(category) {
        return this.businesses.filter(business => business.category === category);
    }

    getProductsByCategory(category) {
        return this.products.filter(product => product.category === category);
    }

    searchBusinesses(query) {
        const lowercaseQuery = query.toLowerCase();
        return this.businesses.filter(business => 
            business.name.toLowerCase().includes(lowercaseQuery) ||
            business.description.toLowerCase().includes(lowercaseQuery) ||
            business.category.toLowerCase().includes(lowercaseQuery)
        );
    }

    searchProducts(query) {
        const lowercaseQuery = query.toLowerCase();
        return this.products.filter(product => 
            product.name.toLowerCase().includes(lowercaseQuery) ||
            product.description.toLowerCase().includes(lowercaseQuery) ||
            product.category.toLowerCase().includes(lowercaseQuery)
        );
    }

    // --- Helpers to enrich dummy data ---
    padBusinessesPerCategory(minPerCategory = 5) {
        const categories = ['Food & Drinks', 'Electronics', 'Fashion', 'Services', 'Books & Stationery', 'Health & Wellness'];
        let nextId = Math.max(...this.businesses.map(b => b.id)) + 1;
        for (const category of categories) {
            const current = this.businesses.filter(b => b.category === category);
            const missing = Math.max(0, minPerCategory - current.length);
            for (let i = 0; i < missing; i++) {
                const nameSeed = `${category.split(' ')[0]} ${['Hub','Plus','Express','Corner','Works','Outlet','Studio'][i % 7]}`;
                this.businesses.push({
                    id: nextId++,
                    name: `${nameSeed} ${nextId % 100}`,
                    description: `Quality ${category.toLowerCase()} offerings by KNUST students. Reliable, affordable, and campus-friendly.`,
                    category,
                    location: ['Unity Hall','Queen\'s Hall','Independence Hall','Republic Hall','CCB','Katanga Hall','Africa Hall'][i % 7],
                    contact_number: `+2332${Math.floor(10000000 + Math.random()*89999999)}`,
                    whatsapp_link: 'https://wa.me/233501234567',
                    instagram_handle: '@knust_student_business',
                    logo_url: this.getImageForCategory(category, i, 'business'),
                    owner_id: ((i % 5) + 1),
                    is_verified: true,
                    is_active: true,
                    operating_hours: '8:00 AM - 6:00 PM',
                    average_rating: 4 + Math.random()*1,
                    review_count: 10 + Math.floor(Math.random()*90),
                    total_sales: 100 + Math.floor(Math.random()*900),
                    created_at: new Date().toISOString()
                });
            }
        }
    }

    generateProductsForAllBusinesses() {
        const out = [];
        for (const b of this.businesses) {
            const existingCount = this.products.filter(p => p.business_id === b.id).length;
            if (existingCount === 0) {
                out.push(...this.generateProductsForBusiness(b, 6));
            }
        }
        return out;
    }

    generateProductsForBusiness(business, count = 6) {
        const items = [];
        const base = [
            { name: 'Classic Item', price: 25, type: 'product' },
            { name: 'Premium Item', price: 40, type: 'product' },
            { name: 'Budget Item', price: 15, type: 'product' },
            { name: 'Deluxe Item', price: 60, type: 'product' },
            { name: 'Standard Service', price: 30, type: 'service' },
            { name: 'Express Service', price: 50, type: 'service' },
            { name: 'Consultation', price: 20, type: 'service' },
            { name: 'Installation Service', price: 35, type: 'service' }
        ];
        for (let i = 0; i < count; i++) {
            const pick = base[i % base.length];
            const isServiceCategory = business.category === 'Services';
            const isService = isServiceCategory || pick.type === 'service';
            const id = `${business.id}_gen_${i}`;
            items.push({
                id,
                name: `${business.category.split(' ')[0]} ${pick.name} ${i+1}`,
                description: `${pick.name} by ${business.name}. Auto-generated for demo.`,
                price: pick.price,
                image_url: this.getImageForCategory(business.category, i, 'product'),
                business_id: business.id,
                category: business.category,
                stock_quantity: isService ? 999 : 20 + (i*5),
                is_available: true,
                service_time: isService ? '1-3 hours' : undefined,
                created_at: new Date().toISOString()
            });
        }
        return items;
    }

    // Map categories to reliable SVG data URIs for better demo visuals
    getImageForCategory(category, seed = 0, kind = 'business') {
        const categoryImages = {
            'Food & Drinks': 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkY2QjAwIi8+CjxjaXJjbGUgY3g9IjE1MCIgY3k9IjEwMCIgcj0iNDAiIGZpbGw9IiNGRkZGRkYiLz4KPHBhdGggZD0iTTEzMCAxMDBMMTcwIDEwMEwxNTAgODBMMTUwIDEyMFoiIGZpbGw9IiNGRkZGRkYiLz4KPC9zdmc+',
            'Electronics': 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMzMzMzMzIi8+CjxyZWN0IHg9IjUwIiB5PSI1MCIgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiNGRkZGRkYiIHJ4PSIxMCIvPgo8Y2lyY2xlIGN4PSIxNTAiIGN5PSIxMDAiIHI9IjEwIiBmaWxsPSIjMzMzMzMzIi8+Cjwvc3ZnPg==',
            'Fashion': 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRUE0QUZGIi8+CjxwYXRoIGQ9Ik0xNTAgNTBMMTIwIDEyMEwxODAgMTIwWiIgZmlsbD0iI0ZGRkZGRiIvPgo8cmVjdCB4PSIxMzAiIHk9IjEyMCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjMwIiBmaWxsPSIjRkZGRkZGIi8+Cjwvc3ZnPg==',
            'Services': 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMjhBNzQ1Ii8+CjxjaXJjbGUgY3g9IjE1MCIgY3k9IjEwMCIgcj0iMzAiIGZpbGw9IiNGRkZGRkYiLz4KPHBhdGggZD0iTTEzMCAxMDBMMTcwIDEwMEwxNTAgODBMMTUwIDEyMFoiIGZpbGw9IiNGRkZGRkYiLz4KPC9zdmc+',
            'Books & Stationery': 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkY5ODAwIi8+CjxyZWN0IHg9IjUwIiB5PSI0MCIgd2lkdGg9IjIwMCIgaGVpZ2h0PSIxMjAiIGZpbGw9IiNGRkZGRkYiIHJ4PSI1Ii8+CjxwYXRoIGQ9Ik0xMzAgNDBMMTcwIDQwTDE1MCAyMFoiIGZpbGw9IiNGRkZGRkYiLz4KPC9zdmc+',
            'Health & Wellness': 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkY0NzU3Ii8+CjxjaXJjbGUgY3g9IjE1MCIgY3k9IjEwMCIgcj0iNDAiIGZpbGw9IiNGRkZGRkYiLz4KPHBhdGggZD0iTTEzMCAxMDBMMTcwIDEwMEwxNTAgODBMMTUwIDEyMFoiIGZpbGw9IiNGRkZGRkYiLz4KPC9zdmc+'
        };
        return categoryImages[category] || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjNENBRjUwIi8+Cjx0ZXh0IHg9IjE1MCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+QnVzaW5lc3M8L3RleHQ+Cjwvc3ZnPg==';
    }

    ensureImageCoverage() {
        // Ensure every business has a logo image
        this.businesses = this.businesses.map((b, idx) => {
            const resolved = (b.logo_url && b.logo_url.trim()) ? b.logo_url : this.getImageForCategory(b.category, idx, 'business');
            return { ...b, logo_url: resolved, logo: b.logo || resolved };
        });
        // Ensure every product/service has an image
        this.products = this.products.map((p, idx) => {
            const resolved = (p.image_url && String(p.image_url).trim()) ? p.image_url : this.getImageForCategory(p.category || 'Services', idx, 'product');
            return { ...p, image_url: resolved, image: p.image || resolved };
        });
    }

    // Additional diversification to surface differences in Admin demo lists
    diversifyDemoStates() {
        try {
            // Ensure some users are suspended
            const u3 = this.users.find(u => u.id === 3); if (u3) u3.is_suspended = true;

            // Ensure at least two pending sellers (unverified) with student IDs
            const sellerCandidates = [4];
            sellerCandidates.forEach(id => {
                const u = this.users.find(x => x.id === id);
                if (u) {
                    if (!Array.isArray(u.roles)) u.roles = [];
                    if (!u.roles.includes('seller')) u.roles.push('seller');
                    u.isSellerVerified = false;
                    u.studentIdUrl = u.studentIdUrl || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop';
                }
            });

            // Mark a couple of businesses as unverified (already set above for ids 3 and 8)

            // Flip availability on a few products for variety
            const flipIds = [12, 19, 24, 33];
            this.products = this.products.map(p => ({
                ...p,
                is_available: flipIds.includes(p.id) ? false : p.is_available
            }));
        } catch (_) {}
    }
}

// Create global instance
window.mockDataService = new MockDataService();

// Export functions for backward compatibility
window.getAllBusinesses = () => window.mockDataService.getAllBusinesses();
window.getAllProducts = () => window.mockDataService.getAllProducts();
window.getBusinessById = (id) => window.mockDataService.getBusinessById(id);
window.getProductById = (id) => window.mockDataService.getProductById(id);

console.log('🎯 Mock Data Service initialized successfully!');
console.log(`📊 Loaded ${window.mockDataService.businesses.length} businesses, ${window.mockDataService.products.length} products, ${window.mockDataService.users.length} users, and ${window.mockDataService.auditLogs.length} audit logs`);

// Debug: Log first few businesses
console.log('🏢 First 5 businesses:', window.mockDataService.businesses.slice(0, 5).map(b => ({ id: b.id, name: b.name, category: b.category })));
