<h1 align="center">🛒 MERN Stack E-Commerce Platform</h1>

<p align="center">
  A full-stack, multi-vendor e-commerce marketplace where users can buy and sell products,
  chat in real time, track deliveries, and manage everything from a role-based admin panel.
</p>

<p align="center">
  <a href="https://mern-stack-ecommerce-chi.vercel.app/"><img src="https://img.shields.io/badge/LIVE%20DEMO-000000?style=for-the-badge&logo=vercel&logoColor=white" /></a>
  <img src="https://img.shields.io/badge/MERN-STACK-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" />
</p>

---

## 📖 Introduction

This is a full-stack e-commerce marketplace built on the MERN stack (MongoDB, Express, React, Node.js). Unlike a simple buy-only storefront, it's built as a **marketplace**: any signed-up user can list products for sale as well as buy from other sellers. It includes real-time buyer↔seller chat, wishlists, order tracking with automated delivery status updates, product reviews, a reporting/moderation system, and a full admin dashboard.

It was built solo, from schema design through deployment — the backend as a REST API with session-based auth, and the frontend as a React SPA consuming that API.

---

## ✨ Key Features

- 🔐 **Authentication** — session-based signup/login (not just a stateless token), with role-based access (`user` / `admin`)
- 🛍️ **Product marketplace** — any user can list, edit, and sell products; browse by category or search
- 🖼️ **Image uploads** — product photos and profile pictures uploaded via Multer and stored on **Cloudinary** (so images survive redeploys on hosts with ephemeral disks)
- 🛒 **Cart & checkout** — persistent cart tied to the user's session, delivery option selection, order placement with tax/shipping breakdown
- 📦 **Order tracking** — buyers can track order status; a scheduled background job (`deliverySweep`) automatically advances orders from *pending* to *delivered*
- 💬 **Real-time chat** — buyers and sellers message each other per-product via **Socket.IO**, authenticated using the same session as the REST API
- 🔔 **Notifications** — in-app notifications for order placed/delivered, new reviews, product removal/reports
- ⭐ **Reviews & ratings** — one review per user per product, aggregated into a product's star rating
- ❤️ **Wishlist** — save products for later
- 🚩 **Reporting & moderation** — users can report listings; admins review and resolve reports
- 🧑‍💼 **Admin panel** — manage users, remove products, view and resolve reports, view sales
- 📱 **Responsive UI** — built with Tailwind CSS v4 and shadcn/ui components

---

## 🛠️ Tech Stack

### Frontend (`ecommerce-frontend`)

| Category | Technology |
|---|---|
| Framework | React 19 + Vite |
| Routing | React Router 7 |
| Styling | Tailwind CSS v4, shadcn/ui, Radix UI |
| Animation | Framer Motion, tw-animate-css |
| HTTP Client | Axios |
| Real-time | socket.io-client |
| UI Extras | Lucide Icons, Embla Carousel, Day.js |

### Backend (`ecommerce-backend`)

| Category | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express 5 |
| Database | MongoDB with Mongoose ODM |
| Auth | express-session + connect-mongodb-session (server-side sessions, not JWT) |
| Password hashing | bcrypt |
| Real-time | Socket.IO (sharing the Express session for auth) |
| File uploads | Multer → Cloudinary |
| Validation | express-validator |

### Deployment

| Part | Host |
|---|---|
| Frontend | Vercel |
| Backend | Render (or similar Node host) |
| Database | MongoDB Atlas |
| Images | Cloudinary |

---

## 📁 Project Structure

```
MERN-Stack-Ecommerce/
├── ecommerce-backend/
│   ├── app.js                  # Express app entry — routes, session, socket.io, sweep job
│   ├── config/                 # Cloudinary config & storage
│   ├── controller/             # Route handler logic, one per resource
│   ├── init/                   # Auto-creates an admin user on first boot
│   ├── jobs/                   # deliverySweep.js — background job for order status
│   ├── middleware/             # requireLogin / requireAdmin guards
│   ├── model/                  # Mongoose schemas
│   ├── routes/                 # Express routers, one per resource
│   ├── sockets/                # Socket.IO chat handlers
│   └── uploads/                # Local upload fallback dir
│
└── ecommerce-frontend/
    ├── src/
    │   ├── components/         # Header, Sidebar, CartDrawer, ChatWindow, NotificationBell...
    │   ├── context/            # ShopContext — global cart/wishlist/auth state
    │   ├── pages/              # Route-level views (Home, Product, Checkout, Chat, Admin...)
    │   ├── services/           # Axios calls to the backend API
    │   └── config/             # API base URL config
    └── vite.config.js
```

---

## 🔧 Backend Documentation

### Data Models

| Model | Purpose |
|---|---|
| `User` | Account info, address, role (`user`/`admin`), linked cart, wishlist |
| `Product` | Listing details, seller reference, images, stock, aggregated rating, linked reviews/reports |
| `Cart` / `CartItem` | A user's active cart and its line items (product, quantity, delivery option, price) |
| `Order` | Snapshot of purchased items, cost breakdown (product cost, shipping, tax), delivery address, status |
| `Review` | Star rating + text, one per user per product |
| `Report` | A flagged product with reason/details, resolved by an admin |
| `DeliveryOptions` | Shipping speed tiers and their price/ETA |
| `Conversation` / `Message` | Buyer↔seller chat threads, one conversation per buyer+seller+product |
| `Notification` | In-app alerts (order placed/delivered, new review, product removed/reported) |

### API Routes

All routes are mounted under `/api`. Routes marked 🔒 require a logged-in session (`requireLogin`); 🔒👑 require an admin session (`requireAdmin`).

**Auth** — `/api/auth`
| Method | Endpoint | Description |
|---|---|---|
| POST | `/signup` | Create an account (validated) |
| POST | `/login` | Log in, starts a server-side session |
| POST | `/logout` | Destroy the session |
| GET | `/me` | Get the currently logged-in user |

**Products** — `/api/products`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | List all products |
| GET | `/search` | Search products |
| GET | `/category/:cat` | Filter by category |
| GET | `/:id` | Get a single product |
| POST | `/` | Create a listing (with image upload) |
| PUT | `/edit/:id` | Edit a listing |
| POST | `/report/:id` | Report a product |

**Cart** 🔒 — `/api/cart` &nbsp;·&nbsp; **Wishlist** 🔒 — `/api/wishlist` &nbsp;·&nbsp; **Delivery Options** 🔒 — `/api/delivery-options/:id`

**Orders** 🔒 — `/api/order`
| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Place an order from the cart |
| GET | `/:role` | Get orders as buyer or seller |
| GET | `/sold/products` | Get products sold by the current seller |

**Reviews** — `/api/review/:id` (GET public, PUT 🔒) &nbsp;·&nbsp; **Payment Summary** 🔒 — `/api/payment-summary`

**Chat** 🔒 — `/api/chat`
| Method | Endpoint | Description |
|---|---|---|
| POST | `/start` | Start (or reuse) a conversation with a seller |
| GET | `/` | List my conversations |
| GET | `/:conversationId/messages` | Get a conversation's message history |

**Notifications** 🔒 — `/api/notifications` &nbsp;·&nbsp; **Profile** — `/api/profile` (GET public, PUT 🔒 with image upload)

**Admin** 🔒👑 — `/api/admin`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/users` | List all users |
| DELETE | `/delete` | Delete a user |
| DELETE | `/delete/product/:id` | Remove a product |
| GET | `/reports` | List reported products |
| PATCH | `/reports/:id/resolve` | Mark a report as resolved |

### Authentication Flow

Unlike token-based (JWT) auth, this project uses **server-side sessions**: `express-session` with sessions persisted in MongoDB via `connect-mongodb-session`. On login, the server sets an `httpOnly` session cookie; the browser sends it automatically with each request (`credentials: 'include'` on the frontend). This same session middleware is shared with Socket.IO connections, so chat sockets know who's connected without a separate auth handshake.

An admin account is auto-created on server startup from `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars if one doesn't already exist (`init/adminInit.js`).

### Real-Time Chat

`sockets/chatSocket.js` wires up Socket.IO events (joining a conversation room, sending/receiving messages) using the same Express session for identity — so a socket connection is tied to whichever user is logged in via the REST API, no extra token needed.

### Background Job

`jobs/deliverySweep.js` runs on an interval and automatically flips orders from `pending` to `delivered` once their estimated delivery date has passed, emitting a socket event/notification so the buyer sees the update live.

---

## 💻 Frontend Documentation

### Pages

| Page | Route purpose |
|---|---|
| `HomePage` / `ProductGrid` / `Product` | Landing page, product listings |
| `ProductPage` | Single product detail view |
| `CategoryGrid` / `CategoryPage` | Browse by category |
| `Login` / `Signup` | Auth forms |
| `ProductForm` | Create/edit a product listing |
| `checkout/CheckoutPage`, `OrderSummary`, `PaymentSummary` | Checkout flow |
| `OrderPage` / `TrackingPage` | Order history and delivery tracking |
| `WishList` | Saved products |
| `Chat/Conversations` | Buyer↔seller messaging |
| `ProfilePage` | Edit account/profile picture |
| `Users` / `ReportPage` / `ProductsSold` | Admin views — manage users, resolve reports, seller sales |
| `NotFoundPage` | 404 |

### Key Components

- **`Header`**, **`Sidebar`** / **`app-sidebar`** — navigation
- **`CartDrawer`** — slide-out cart, driven by global context
- **`ChatWindow`** — real-time messaging UI wired to `socket.io-client`
- **`NotificationBell`** — in-app notification dropdown
- **`ConfirmDialog`** — reusable confirmation modal (used for deletes, etc.)

### State Management

Global state (current user, cart, wishlist, auth status) lives in **`ShopContext`** (React Context + hooks) rather than Redux — `refreshCart`, `refreshWishlist`, and `refreshUser` re-sync from the backend on demand (e.g. after login or a cart mutation), so the server session is always the source of truth rather than anything cached client-side.

### API Communication

All backend calls go through **`src/services/service.js`** (Axios) and a shared `API_URL` (`src/config/api.js`). In local development this is left empty and requests go through Vite's dev proxy; in production it points at the deployed backend URL via the `VITE_API_URL` env var, since frontend (Vercel) and backend (Render) live on different domains.

---

## ⚙️ Environment Variables

**Backend** (`ecommerce-backend/.env`)

```
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ecommerce
ADMIN_EMAIL=admin@ecommerce.com
ADMIN_PASSWORD=change-me
SESSION_SECRET=long-random-string
NODE_ENV=production
FRONTEND_URL=https://your-frontend.vercel.app

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

**Frontend** (`ecommerce-frontend/.env`)

```
VITE_API_URL=https://your-backend.onrender.com
```

---

## 🚀 Running Locally

```bash
# 1. Clone the repo
git clone https://github.com/saadnaeem463/MERN-Stack-Ecommerce.git
cd MERN-Stack-Ecommerce

# 2. Backend
cd ecommerce-backend
npm install
cp .env.example .env   # then fill in your own values
npm start               # runs on http://localhost:3000

# 3. Frontend (in a new terminal)
cd ecommerce-frontend
npm install
npm run dev              # runs on http://localhost:5173
```

---

## 🌐 Live Demo

**[mern-stack-ecommerce-chi.vercel.app](https://mern-stack-ecommerce-chi.vercel.app/)**

> ⚠️ **Note:** The backend is hosted on Bonto's free tier, which spins down after inactivity. On first visit, the backend may need a moment (or a page refresh/reload a couple of times) to spin back up before requests start working — this is a free-tier cold-start limitation, not a bug. A paid tier with an always-on instance would remove this delay.

---

## 👤 Author

**Saad Naeem**
[GitHub](https://github.com/saadnaeem463) · [LinkedIn](https://www.linkedin.com/in/saad-naeem-5138a3409/)
