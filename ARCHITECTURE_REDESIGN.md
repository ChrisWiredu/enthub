# Proposed System Redesign for KNUST Enterprise Hub

## 1) MVP Implementation Scope (Final-Year Project Core Build)

### Frontend
- Framework: Next.js (App Router) – CSR-first, SSR only where SEO matters
- Styling: Tailwind CSS (Bootstrap optional via next/script)
- State Management:
  - React Query for server cache (products, businesses, orders)
  - React Context for authentication and cart state
- Routing:
  - / (Landing)
  - /marketplace (Marketplace)
  - /business/[id] (Business details)
  - /auth/login, /auth/register
  - /dashboard/buyer, /dashboard/seller, /admin

### Authentication & Roles
- Auth Flow:
  - Access token in memory
  - Refresh token in httpOnly cookie
- RBAC Guard: Applied both on client and server
- Roles: buyer, seller, service_provider, admin

### Cart & Orders
- Cart: Context-based with React Query sync to server; localStorage fallback for guests
- Orders: Checkout flow integrated with centralized payment service

### Backend
- Framework: Node.js/Express REST API
- Validation: Zod for schema validation
- Auth: JWT (access + refresh), RBAC middleware, rate limiting
- Database: Postgres (via Prisma ORM)
- Tables: users, roles, user_roles, businesses, products, carts, cart_items, orders, order_items, payments

### Payments
- MoMo Integration: Centralized payment flow
- paymentService Abstraction (basic):
  - initiatePayment() → creates pending transaction
  - confirmPayment() → verifies settlement

### Deployment
- Docker Compose for Postgres + Redis (Redis optional at MVP stage)
- Static hosting for Next.js frontend
- Express API exposed with secure CORS and Helmet

## 2) Future Expansion (Beyond MVP)

### Architecture Enhancements
- Monorepo: Unified structure for frontend + backend + shared libraries
- Redis Cache: Hot lists (popular products, featured businesses), session revocation, rate-limiting counters
- Audit Logs: Optional table to track system events for accountability

### Payments
- Extend paymentService to support multiple providers:
  - momoDriver (current)
  - paystackDriver
  - stripeDriver
- Unified driver interface for easy switching

### Search
- Phase 1: Postgres Full Text Search (FTS) with tsvector
- Phase 2: ElasticSearch for advanced search and recommendations

### Advanced Features
- AI-Powered Recommendations: Personalized suggestions for buyers
- Seller Metrics Dashboard: Revenue trends, order history, product performance
- Rating & Review System: Builds seller trust and accountability
- In-App Messaging: Buyer ↔ Seller chat with notifications

### Security & Operations
- Refresh token rotation + Redis blacklist
- Automated CI/CD pipeline (linting, tests, deployments)
- Enhanced brute-force protection and detailed logging

### Migration Roadmap
1. Stand up monorepo + infra (Postgres, Redis)
2. Implement Auth + Roles
3. Build Businesses & Products APIs
4. Cart + Orders + MoMo Integration
5. Dashboards (buyer, seller, admin)
6. Add search + caching
7. Extend payments to Paystack/Stripe

## Summary
- MVP = A fully working student marketplace with verified sellers, product/service listings, JWT-based auth, RBAC, cart/orders, and MoMo payment integration.
- Future Expansion = Enterprise-ready features (multi-payment, Redis caching, advanced search, AI recommendations, reviews, chat, CI/CD).

This structure delivers a working system now and shows a clear path to scaling into a robust campus-wide entrepreneurial ecosystem.
