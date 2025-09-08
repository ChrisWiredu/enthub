# Database Setup Guide

This guide will help you set up the KNUST Enterprise Hub database with comprehensive dummy data.

## Prerequisites

1. **PostgreSQL**: Make sure PostgreSQL is installed and running
2. **Node.js**: Node.js and npm should be installed
3. **Environment Variables**: Set up your `.env` file based on `env.example`

## Quick Setup

### Option 1: Complete Setup (Recommended)
```bash
# Install dependencies (if not already done)
npm install

# Set up database with tables and seed data
npm run db:setup
```

### Option 2: Step by Step
```bash
# 1. Initialize database tables
npm run db:init

# 2. Seed with comprehensive dummy data
npm run db:seed
```

## What Gets Created

### Users (5 students)
- **Kwame Mensah** - Computer Science, Unity Hall
- **Ama Serwaa** - Business Administration, Africa Hall  
- **Kwesi Manu** - Mechanical Engineering, Independence Hall
- **Efua Asante** - Fashion Design, Queen's Hall
- **Kofi Owusu** - Electrical Engineering, Republic Hall

### Businesses (10 total)

#### Food & Drinks (4 businesses)
1. **Los Barbados** - Premium Ghanaian dishes (Unity Hall)
2. **Mama Efya's Kitchen** - Traditional Ghanaian cuisine (Queen's Hall)
3. **Campus Smoothie Bar** - Fresh smoothies and healthy snacks (Republic Hall)
4. **Bro Yaw's Joint** - Grilled meats and kebabs (Katanga Hall)

#### Electronics (2 businesses)
5. **Ayeduase Tech Solutions** - Electronics repair services (CCB)
6. **Campus Gadget Hub** - Phone accessories and gadgets (Independence Hall)

#### Fashion (2 businesses)
7. **Kwaku's Thrift Collections** - Vintage clothes and accessories (Africa Hall)
8. **Efua's Fashion House** - Custom clothing and traditional wear (Queen's Hall)

#### Services (2 businesses)
9. **Scholar Tutoring Services** - Academic tutoring (CCB)
10. **Type & Print Express** - Typing and printing services (Unity Hall)

### Products (31 total)
Each business has 2-4 products with detailed descriptions, images, and pricing:

- **Food items**: Jollof rice, banku, smoothies, grilled meals, etc.
- **Electronics**: Screen repairs, chargers, headphones, phone cases
- **Fashion**: Vintage jackets, sneakers, kente stoles, African prints
- **Services**: Tutoring, typing, printing, tailoring services

### Reviews (10 sample reviews)
Realistic customer reviews with ratings and comments for each business category.

## Data Consistency Features

### Frontend-Backend Integration
✅ **Centralized Mock Data Service** (`public/js/data/mock-data.js`)
- Provides fallback data when database is unavailable
- Maintains consistency between frontend and backend
- Enables development without database connection

✅ **Database-First Approach**
- Frontend tries database API first
- Falls back to mock data automatically
- Ensures seamless user experience

✅ **Comprehensive Coverage**
- All businesses have matching products
- Product-business relationships are consistent
- Data matches across marketplace, seller dashboard, and business pages

## Environment Setup

Make sure your `.env` file includes:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=knust_enterprise_hub
DB_USER=postgres
DB_PASSWORD=yourpassword
```

## Verification

After setup, verify the data:

1. **Check database tables**:
   ```sql
   SELECT COUNT(*) FROM users;      -- Should return 5
   SELECT COUNT(*) FROM businesses; -- Should return 10  
   SELECT COUNT(*) FROM products;   -- Should return 31
   SELECT COUNT(*) FROM reviews;    -- Should return 10
   ```

2. **Test frontend**:
   - Open `index.html` - should show 10 businesses
   - Open `marketplace.html` - should show 31 products
   - Open `seller-dashboard.html` - should show businesses and products for logged-in user

## Troubleshooting

### Database Connection Issues
If you encounter database connection errors:
1. Verify PostgreSQL is running
2. Check your `.env` configuration
3. Ensure the database exists: `createdb knust_enterprise_hub`

### Mock Data Fallback
If the database is unavailable, the frontend will automatically use mock data:
- Console will show: "📊 Database connection failed, using comprehensive mock data"
- All functionality will work with the centralized mock data

### Resetting Data
To completely reset and reseed the database:
```bash
# Clear and reseed everything
npm run db:seed
```

## Data Structure

### Business-Product Relationships
```
Business ID 1 (Los Barbados) → Products 1-4 (Jollof, Banku, etc.)
Business ID 2 (Mama Efya's) → Products 5-7 (Red Red, Waakye, etc.)
Business ID 3 (Smoothie Bar) → Products 8-10 (Smoothies, Fruit Salad)
... and so on
```

### Categories Distribution
- **Food & Drinks**: 13 products across 4 businesses
- **Electronics**: 9 products across 2 businesses  
- **Fashion**: 6 products across 2 businesses
- **Services**: 6 products across 2 businesses

## Next Steps

After successful setup:
1. Start the server: `npm run dev`
2. Test all pages work with database data
3. Verify seller dashboard shows correct products for each business owner
4. Test marketplace filtering and search functionality

The system is now ready for development and testing with comprehensive, consistent data! 🎉
