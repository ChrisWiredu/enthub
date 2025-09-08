# CRM (Customer Relationship Management) System

## Overview

The KNUST Enterprise Hub now includes a comprehensive CRM system that enables sellers to manage customer relationships and admins to handle disputes effectively. This lightweight CRM solution provides essential features for managing buyer-seller interactions without the complexity of enterprise CRM systems.

## Features Implemented

### 🏪 **Seller-Facing CRM Features**

#### 1. **My Customers Dashboard**
- **Customer List**: View all customers who have purchased from your businesses
- **Customer Analytics**: Track total orders, spending, and customer lifetime value
- **Customer Segmentation**: Filter customers by value, activity, and other criteria
- **Customer Details**: Comprehensive view of individual customer information

#### 2. **Customer Management**
- **Customer Profiles**: Name, email, phone, order history, and spending patterns
- **Order History**: Complete order history for each customer
- **Customer Tags**: Add custom tags to categorize customers (VIP, Regular, New, etc.)
- **Customer Search**: Search customers by name or email

#### 3. **Customer Communication**
- **Messaging System**: Send messages directly to customers
- **Message Types**: General messages, follow-ups, compliments, and internal notes
- **Interaction History**: Track all communications with customers
- **Customer Notes**: Add private notes about customer interactions

#### 4. **Customer Analytics**
- **Overview Cards**: Total customers, new customers, repeat customers, average order value
- **Customer Segmentation**: High-value, repeat, recent, and new customer filters
- **Export Functionality**: Export customer data to CSV
- **Performance Insights**: Customer lifetime value and satisfaction tracking

### 🛡️ **Admin-Facing CRM Features**

#### 1. **Disputes Management**
- **Dispute Dashboard**: Overview of all disputes with status tracking
- **Dispute Categories**: Late delivery, wrong item, damaged item, payment issues, service quality
- **Priority Levels**: Urgent, high, medium, low priority disputes
- **Status Management**: Open, in progress, resolved, closed

#### 2. **Dispute Resolution**
- **Dispute Details**: Comprehensive view of dispute information
- **Resolution Notes**: Add detailed resolution notes and comments
- **Bulk Actions**: Update multiple disputes at once
- **Timeline Tracking**: Track dispute creation and resolution dates

#### 3. **Admin Analytics**
- **Dispute Overview**: Count of disputes by status and priority
- **Resolution Tracking**: Monitor dispute resolution times
- **Party Information**: View buyer and seller details for each dispute

### 🛒 **Buyer-Facing CRM Features**

#### 1. **Issue Reporting**
- **Report Issues**: Easy-to-use form for reporting problems with orders
- **Issue Types**: Predefined categories for common issues
- **Priority Selection**: Choose urgency level for the issue
- **Detailed Description**: Provide comprehensive information about the problem

## Database Schema

### New Tables Added

#### 1. **disputes**
```sql
- id (Primary Key)
- buyer_id (Foreign Key to users)
- seller_id (Foreign Key to users)
- order_id (Foreign Key to orders)
- business_id (Foreign Key to businesses)
- title (VARCHAR)
- description (TEXT)
- dispute_type (ENUM: late_delivery, wrong_item, damaged_item, payment_issue, service_quality, other)
- status (ENUM: open, in_progress, resolved, closed)
- priority (ENUM: low, medium, high, urgent)
- resolution_notes (TEXT)
- resolved_by (Foreign Key to users)
- resolved_at (TIMESTAMP)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 2. **customer_interactions**
```sql
- id (Primary Key)
- sender_id (Foreign Key to users)
- receiver_id (Foreign Key to users)
- business_id (Foreign Key to businesses)
- order_id (Foreign Key to orders, nullable)
- interaction_type (ENUM: message, note, complaint, compliment, follow_up)
- subject (VARCHAR)
- message (TEXT)
- is_read (BOOLEAN)
- read_at (TIMESTAMP)
- created_at (TIMESTAMP)
```

#### 3. **customer_analytics**
```sql
- id (Primary Key)
- customer_id (Foreign Key to users)
- business_id (Foreign Key to businesses)
- total_orders (INTEGER)
- total_spent (DECIMAL)
- last_order_date (TIMESTAMP)
- first_order_date (TIMESTAMP)
- average_order_value (DECIMAL)
- customer_lifetime_value (DECIMAL)
- satisfaction_score (DECIMAL)
- last_interaction (TIMESTAMP)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
- UNIQUE(customer_id, business_id)
```

#### 4. **customer_tags**
```sql
- id (Primary Key)
- customer_id (Foreign Key to users)
- business_id (Foreign Key to businesses)
- tag_name (VARCHAR)
- tag_color (VARCHAR)
- created_at (TIMESTAMP)
- UNIQUE(customer_id, business_id, tag_name)
```

## API Endpoints

### Customer Management
- `GET /api/crm/customers` - Get all customers for seller's businesses
- `GET /api/crm/customers/:customerId` - Get detailed customer information
- `POST /api/crm/customers/:customerId/message` - Send message to customer
- `POST /api/crm/customers/:customerId/tags` - Add tag to customer
- `DELETE /api/crm/customers/:customerId/tags/:tagName` - Remove tag from customer

### Disputes Management
- `GET /api/crm/disputes` - Get all disputes (admin only)
- `POST /api/crm/disputes` - Create new dispute (buyer)
- `PUT /api/crm/disputes/:disputeId` - Update dispute status (admin only)

### Analytics
- `GET /api/crm/analytics/customers` - Get customer analytics summary

## Usage Examples

### For Sellers

1. **View Customers**: Navigate to Seller Dashboard → Customers tab
2. **Send Message**: Click message button next to customer → Fill form → Send
3. **Add Tags**: Click tag button → Enter tag name and color → Add
4. **View Details**: Click eye icon to see complete customer information
5. **Export Data**: Click export button to download customer CSV

### For Admins

1. **View Disputes**: Navigate to Admin Dashboard → Disputes tab
2. **Resolve Dispute**: Click edit button → Update status → Add notes → Save
3. **Bulk Actions**: Select multiple disputes → Choose action → Apply
4. **Filter Disputes**: Use search and filter options to find specific disputes

### For Buyers

1. **Report Issue**: Go to order history → Click "Report Issue" → Fill form → Submit
2. **Track Status**: Your dispute will be reviewed by admin team
3. **Communication**: Admins can contact you for additional information

## Benefits

### For Sellers
- **Better Customer Relationships**: Track and manage customer interactions
- **Customer Insights**: Understand customer behavior and preferences
- **Improved Service**: Respond to customer needs more effectively
- **Business Growth**: Identify high-value customers and opportunities

### For Admins
- **Dispute Resolution**: Efficiently manage and resolve customer complaints
- **Platform Quality**: Maintain high service standards across the platform
- **Analytics**: Monitor dispute patterns and platform health
- **User Satisfaction**: Ensure fair resolution of buyer-seller conflicts

### For Buyers
- **Issue Resolution**: Easy way to report and track problems
- **Fair Treatment**: Structured process for dispute resolution
- **Communication**: Direct line to platform administrators
- **Trust**: Confidence in platform's commitment to quality service

## Technical Implementation

### Frontend Components
- **Seller Dashboard**: Enhanced with CRM section and modals
- **Admin Dashboard**: New disputes management tab
- **Buyer Dashboard**: Issue reporting modal
- **JavaScript Modules**: CRM manager classes for each user type

### Backend Components
- **API Routes**: RESTful endpoints for CRM operations
- **Database Schema**: New tables with proper relationships
- **Authentication**: Role-based access control
- **Validation**: Input validation and error handling

## Future Enhancements

### Potential Additions
- **Email Notifications**: Automated notifications for disputes and messages
- **SMS Integration**: SMS alerts for urgent disputes
- **Advanced Analytics**: Customer segmentation and predictive analytics
- **Integration**: Connect with external CRM systems
- **Mobile App**: Mobile-specific CRM features
- **AI Insights**: AI-powered customer behavior analysis

### Scalability Considerations
- **Caching**: Redis caching for frequently accessed data
- **Pagination**: Efficient handling of large customer lists
- **Search**: Full-text search capabilities
- **Real-time**: WebSocket integration for real-time updates

## Conclusion

The CRM system transforms the KNUST Enterprise Hub from a simple marketplace into a comprehensive platform that supports strong buyer-seller relationships. By providing tools for customer management, dispute resolution, and communication, the platform ensures a high-quality experience for all users while maintaining the simplicity appropriate for a student-focused marketplace.

This implementation demonstrates understanding of customer relationship management principles while remaining lightweight and focused on the specific needs of the KNUST community.
