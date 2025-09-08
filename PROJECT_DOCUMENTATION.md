# KNUST Enterprise Hub – Project Documentation

Overview
KNUST Enterprise Hub is a student-focused marketplace enabling buyers to discover products/services and sellers to register and manage their businesses. The MVP uses a static frontend (public/*.html) and an Express backend (backend/*) with PostgreSQL.

Key Features
- Authentication with JWT (login, registration, profile update)
- Role management (buyer, seller, service_provider, admin)
- Unified shopping cart across pages
- Centralized Mobile Money (MoMo) payment flow
- Seller and buyer dashboards

Directory Structure (Frontend Only)
- public/
  - index.html – landing/home page
  - marketplace.html – buyer marketplace
  - buyer-dashboard.html – buyer dashboard
  - seller-dashboard.html – seller dashboard
  - register-business.html – business registration page
  - js/ – modular frontend scripts
    - auth.js – authentication state/UI control
    - user-roles.js – role selection, role-based UI
    - cart-manager.js – shared cart state + modal
    - payment.js – centralized MoMo payment modal/process
    - marketplace.js – marketplace logic (search, filters, add-to-cart)
    - business-page.js – business detail/product listing page logic
    - ai-faq.js, ai-recommendations.js, seller-metrics.js, etc. – auxiliary features

Backend (High-Level)
- backend/routes/auth.js – register/login/logout/profile, token verification
- backend/routes/businesses.js – businesses CRUD
- backend/routes/products.js – products CRUD
- backend/routes/orders.js – create order (mock checkout)
- backend/middleware/auth.js – JWT utilities
- DB integration via pg Pool (Postgres)

Authentication & Roles
- Frontend stores token in localStorage and cookie is set by backend
- auth.js checks token (via /api/auth/verify), updates navbar dropdown and applies role visibility
- user-roles.js provides a modal to add roles; post-save the UI/nav refresh

Cart
- Single cart persisted in localStorage via cart-manager.js
- Injects a unified cart modal on pages where it’s missing
- Listens to storage events to keep counts in sync

Payments
- payment.js centralizes showMoMoPaymentModal(cart) and processMoMoPayment
- Called by cart-manager.js during checkout

MVP Flow
- Auth: register/login, navbar role hints
- Seller: register business, add products
- Buyer: browse marketplace, add to cart
- Checkout: mock MoMo modal + order record

How to Extend
- Add pages: include the shared scripts (auth.js, user-roles.js, cart-manager.js, payment.js) as needed
- Add new roles: update user-roles.js role map and backend RBAC
- Add payment methods: extend payment.js and backend order endpoints

Build/Run (Dev)
- Backend: npm run dev (Express at PORT in .env)
- Frontend: static pages under /public
