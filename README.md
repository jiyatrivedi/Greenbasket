# GreenBasket — Online Grocery Store

GreenBasket is a modern, responsive online grocery e-commerce web application built with **HTML5, CSS3, and Vanilla JavaScript (ES6)**. Designed with a fresh organic-luxury aesthetic inspired by leading quick-commerce platforms, it showcases a cohesive multi-page storefront featuring 78+ products across 6 categories, interactive search suggestions, smooth animations, wishlist management, dynamic cart calculations, checkout validation, and persistent `localStorage` state.

> **Note:** This is a frontend portfolio and educational project created to demonstrate modern UI/UX design, responsive layouts, DOM manipulation, and client-side state management.

---

## Design System

- **Color Palette:**
  - Primary: Deep Forest Green (`#14532D` / `#0D3B1E`)
  - Secondary: Fresh Green (`#22C55E` / `#16A34A`)
  - Background: Soft Cream (`#FAFAF5`) & Subtle Sage (`#F1F6F1`)
  - Accent: Warm Lime (`#D9F99D`)
  - Text: Dark Charcoal (`#1F2937`)
- **Typography:** `Fraunces` (editorial display headings) & `Plus Jakarta Sans` (modern UI body & tabular pricing)
- **Motion & Accessibility:** Smooth page entrance transitions, scroll-triggered reveals (`IntersectionObserver`), subtle floating hero & banner motion, hover zoom micro-interactions, and `prefers-reduced-motion` support.

---

## Features

### Storefront & Discovery
- **Sticky Glassmorphic Navbar:** Live cart and wishlist badge counters, delivery ETA indicator, and account/login trigger.
- **Interactive Search Bar:** Instant dropdown suggestions with trending search chips, product thumbnails, categories, and prices.
- **Homepage Showcase:** Full-width animated hero section, auto-sliding *Fresh Picks & Seasonal Offers* carousel, category cards, filterable *Popular / Trending / Farm Fresh* product tabs, promotional spotlights, customer testimonials, newsletter signup, and a footer with custom SVG brand social icons.

### Categories & Product Listing (`categories.html`)
- **78 Products Across 6 Aisles:** Vegetables, Fruits, Dairy & Eggs, Cold Drinks & Juices, Snacks, and Personal Care.
- **Sidebar & Mobile Drawer:** Desktop sticky aisle sidebar and slide-out mobile drawer with live item counts.
- **Sorting, Filtering & Pagination:** Sort by Popular, Newest, Price (Low/High), or Top Rated; quick filters for *Top Rated (4.6★+)* and *Budget Picks (Under ₹100)*; adjustable items per page (`12`, `24`, `All`) with pagination.

### Shopping Cart & Checkout (`cart.html`, `checkout.html`, `success.html`)
- **Interactive Cart:** Live quantity stepper (`−` / `+`), item removal, subtotal/discount calculation, and a free-delivery progress bar (free delivery on orders `₹499+`).
- **Checkout Flow:** Delivery address form (auto-prefilled for logged-in users), payment method selector (UPI, Credit/Debit Card, Cash on Delivery), sticky order summary, inline validation, and an order confirmation page (`success.html`) displaying the generated Order ID and itemized receipt.

### Wishlist, Orders & Account (`wishlist.html`, `orders.html`, `account.html`)
- **Wishlist:** Save/remove favorite items across any product grid and move items directly to the cart.
- **Order History:** View placed orders per logged-in user with status badges, payment method, delivery address, and one-click **Reorder**.
- **Account Hub:** 10-digit mobile sign-in modal, order/wishlist/cart stats, inline mobile number update, saved delivery address editor, and logout.

### LocalStorage Persistence
- `cart` — Active basket items and quantities
- `wishlist` — Saved favorite products
- `loggedInUser` — Signed-in 10-digit mobile session
- `addresses` — Saved delivery addresses keyed by user
- `allOrders` & `lastOrder` — Per-user order history and latest order confirmation

---

## Project Structure

```text
GreenBasket/
│
├── icons/                 # Feature and UI icons
├── images/                # Brand logos, category visuals, hero & promo banners
├── products/              # Product photography organized by category
├── Screenshots/           # Project preview screenshots
│
├── index.html             # Homepage
├── categories.html        # Category browsing, search & filtering
├── cart.html              # Shopping cart & order summary
├── checkout.html          # Delivery details & payment selection
├── success.html           # Order confirmation page
├── wishlist.html          # Saved wishlist items
├── orders.html            # User order history & reorder
├── account.html           # Profile, stats & saved address hub
│
├── theme.css              # Shared design tokens, header, cards, modal & footer
├── style.css              # Homepage styles & hero/banner animations
├── categories.css         # Categories layout, sidebar & filter controls
├── cart.css               # Cart table, progress bar & summary styles
├── checkout.css           # Checkout form & payment option styles
├── success.css            # Confirmation card styles
├── wishlist.css           # Wishlist grid styles
├── orders.css             # Order history card styles
├── account.css            # Account profile & stats styles
│
├── product.js             # 78-item product catalog & lookup helpers
├── script.js              # Shared navbar, search, auth modal, cart/wishlist sync & slider
├── categories.js          # Category switching, sorting, filtering & pagination
├── cart.js                # Cart rendering & total calculations
├── checkout.js            # Form validation, order creation & checkout flow
├── success.js             # Order confirmation summary rendering
├── wishlist.js            # Wishlist rendering & move-to-cart actions
├── orders.js              # User order history rendering & reorder logic
├── account.js             # Profile, mobile edit, address save & logout
│
└── README.md
```

---

## Getting Started

1. Clone or download the repository:
   ```bash
   git clone https://github.com/<your-username>/GreenBasket.git
   ```
2. Open `index.html` directly in your browser, or start a local static server from the project root:
   ```bash
   npx serve .
   ```

---

## Screenshots

### Home Page
![Home Page](Screenshots/home1.png)
![Home Page](Screenshots/home2.png)
![Home Page](Screenshots/home3.png)
![Home Page](Screenshots/home4.png)
![Home Page](Screenshots/home5.png)

### Product Listing & Categories Menu
![Categories](Screenshots/categoriesmenu.png)

### Wishlist & Shopping Cart
![Wishlist](Screenshots/wishlistpage.png)
![Shopping Cart](Screenshots/cartpage.png)

### Checkout & Order History
![Checkout](Screenshots/checkoutpage.png)
![Order History](Screenshots/orderspage.png)
![Order History](Screenshots/ordersuccesspage.png)

### Login & Account Page
![Login](Screenshots/loginpage..png)
![Account](Screenshots/accountpage.png)

---

## Technologies Used
- **HTML5** (Semantic markup & accessible ARIA attributes)
- **CSS3** (Custom properties, CSS Grid, Flexbox, glassmorphism & keyframe animations)
- **JavaScript (ES6)** (DOM manipulation, `IntersectionObserver`, `localStorage` persistence)
- **Font Awesome 6.5** & **Google Fonts** (`Fraunces`, `Plus Jakarta Sans`)

---

## Author

**Jiya Trivedi**  
Frontend Developer | Web Development Learner

If you like this project, consider giving it a star on GitHub!

## License

This project is developed for educational and portfolio purposes.
