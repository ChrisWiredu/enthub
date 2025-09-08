## Session Changes Summary (2025-08-31)

### Highlights
- Fixed welcome text showing "undefined" after login by standardizing displayName fallbacks and preventing duplicate welcome alerts.
- Unified cart across all pages via `js/cart-manager.js`; removed page-specific cart logic and static modals.
- Centralized MoMo payment flow in a new `js/payment.js` used by all pages.
- Removed redundant/legacy code (duplicate cart, payment, and auth modal code; deleted `public/scripts.js`).
- Improved roles UX: "Manage Roles" in the dropdown now reliably opens the role modal; navbar updates after changes.
- Made "Register Business" visible for all logged-in users (including buyers), not only sellers.

### Behavior Changes
- Welcome toast: now always uses `firstName || username || 'User'` and only shows once per session.
- Cart: one shared cart modal injected automatically; cart state persists across pages; add-to-cart paths normalized.
- Payment: one payment modal and process handler (`showMoMoPaymentModal(cart)` + `processMoMoPayment`) used everywhere.
- Roles: role modal accessible from dropdown; selecting roles updates nav/actions immediately.
- Navbar: a `Register Business` link is shown for any authenticated user.

### Files Added
- `public/js/payment.js`: Centralized MoMo payment modal and processing.

### Files Removed
- `public/scripts.js`: Legacy cart/payment/UI code (redundant after centralization).

### Files Updated (key points)
- `public/js/auth.js`
  - Welcome text: safe fallback for name; prevent duplicate alerts.
  - Dropdown: wired "Manage Roles" to open role modal; warning if manager unavailable.
  - Navigation: shows `register-business-nav` for any logged-in user.
  - Cleanup: removed legacy custom dropdown builder and inline form builders.

- `public/login.html`
  - Uses safe displayName; sets `sessionStorage.welcomeShown` to avoid duplicate welcome.

- `public/register.html`
  - Uses safe displayName; sets `sessionStorage.welcomeShown` to avoid duplicate welcome.

- `public/js/cart-manager.js`
  - On checkout, passes the current cart to `showMoMoPaymentModal(cart)`.

- `public/js/marketplace.js`
  - Simplified `addToCart` to always use `window.cartManager` (removed fallback simple cart code).

- `public/js/business-page.js`
  - Delegates MoMo payment to centralized `payment.js`; removed duplicated process/success code.

- `public/index.html`
  - Removed inline cart logic; added `js/payment.js` include.
  - Added `Register Business` navbar item with id `register-business-nav`.

- `public/marketplace.html`, `public/buyer-dashboard.html`, `public/seller-dashboard.html`
  - Added `js/payment.js` include.
  - Added `Register Business` navbar item with id `register-business-nav`.
  - Removed page-embedded cart modal (CartManager injects a unified modal).

- `public/business.html`
  - Removed `scripts.js` reference; added `js/payment.js` include.
  - Removed page-embedded cart modal; rely on CartManager.

### Notes
- Role management logic lives in `public/js/user-roles.js`. After role changes, the navbar and permitted actions update automatically.
- If any page needs role UI and doesn’t include `js/user-roles.js`, add it near the bottom alongside other scripts.


