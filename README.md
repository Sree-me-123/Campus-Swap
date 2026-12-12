# CampusSwap

A student-to-student marketplace: buy, sell, and manage second-hand items
(textbooks, calculators, electronics, lab equipment, furniture, etc.)
within a campus community.

Built with the **MERN** stack:
- **M**ongoDB — database
- **E**xpress — backend web framework
- **R**eact (Vite) — frontend
- **N**ode.js — backend runtime

## Features (MVP)

- Signup / login with JWT authentication, password hashing (bcrypt)
- Signup validates email format and requires passwords with at least 8 characters, including uppercase, lowercase, a number, and a special character
- Student profile (name, phone, college ID) — viewable and editable
- **Sell**: Add Product page — title, description, category, price, condition, quantity, image URL
- Edit / delete your own listings
- **Buy**: Browse all listings, search by keyword, filter by category / condition / price range
- Item detail page with seller contact info
- **Cart**: add items to cart, adjust quantity, remove items
- **Checkout**: places an order and safely decrements stock (see note below), even if two people
  try to buy the last unit at the same time — the second buyer gets a clear "not enough stock" error
  instead of the item being oversold
- Items automatically flip to **"Sold Out"** once quantity reaches 0, and the Buy button disables
- My Orders page — separate tabs for "My Purchases" and "My Sales"

> **Note on payment:** Checkout is a mock/demo flow — it does not charge a real card. It exists to
> demonstrate the order + stock-decrement logic your invigilator will want to see. To add real
> payments later, plug Razorpay/Stripe into `server/controllers/orderController.js` before the
> `Order.create(...)` call.

## Project structure

```
campusswap/
├── server/              Express + MongoDB backend
│   ├── config/db.js
│   ├── models/          User, Listing, Order (Mongoose schemas)
│   ├── controllers/     Route logic (auth, listings, cart, orders)
│   ├── routes/          Express routers
│   ├── middleware/      JWT auth middleware
│   ├── server.js        App entry point
│   └── .env.example     Copy to .env and fill in your values
└── client/              React (Vite) + Tailwind frontend
    └── src/
        ├── pages/        Login, Signup, Browse, ItemDetail, ItemForm, MyListings, Cart, Orders, Profile
        ├── components/   Navbar, ItemCard, ProtectedRoute
        ├── context/      AuthContext (JWT + user state)
        └── api/axios.js  Pre-configured API client
```

## How to run it locally

### 1. Prerequisites
- Node.js (v18+) installed
- MongoDB running locally, **or** a free MongoDB Atlas connection string

The server uses `MONGO_URI` when available. If Atlas is unavailable, it tries local MongoDB and then
uses a persistent local fallback in `server/.data/mongo`, so data is retained across restarts.

### 2. Backend

```bash
cd server
cp .env.example .env
# edit .env: set MONGO_URI and a JWT_SECRET
npm install
npm run dev
```
Backend runs on `http://localhost:5000`.

Run `node seed.js` only when you want to add the demo data. The seed script is non-destructive and
will not delete existing users or listings.

### 3. Frontend

In a new terminal:
```bash
cd client
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` and proxies `/api` calls to the backend automatically.

## Shared deployment

Atlas is the shared source of truth: every backend instance must use the same `MONGO_URI` and
database name. Deploy the server to a public host with `NODE_ENV=production`, `MONGO_URI`,
`JWT_SECRET`, and `PORT` configured. Then set the frontend's `VITE_API_URL` to that server's public
API URL, for example `https://your-api.example.com/api`, before building and deploying the client.

Do not use `localhost` in the deployed frontend. It always refers to the computer opening the site,
which would make each person connect to a different local backend.

### 4. Try it out
1. Open `http://localhost:5173`
2. Sign up as a student
3. Post a listing ("Sell an Item")
4. Log in as a second (test) account, browse, add it to cart, and checkout
5. Watch the quantity/stock update and flip to "Sold Out" when it hits 0

## Suggested modifications for your demo / viva

Since your invigilator wants you to be able to extend this live, here are natural next additions
that fit cleanly into the existing structure without needing a rewrite:

- **Ratings & reviews**: add a `Review` model (buyer, seller, order, rating, comment) and a route
  under `/api/reviews`.
- **Real-time chat**: add Socket.io to `server.js` and a `Message` model; a `/messages/:listingId`
  page on the frontend.
- **Notifications**: a `Notification` model + a bell icon in the Navbar that polls `/api/notifications`.
- **Image upload**: swap the `imageUrl` text field for a real upload using `multer` + local storage
  or Cloudinary.
- **Admin dashboard**: a role field on `User`, and an admin-only page to remove listings/users.
- **Report listing/user**: a simple `Report` model and a "Report" button on `ItemDetail`.

Each of these is additive — you won't need to touch existing auth, listings, cart, or order logic.
