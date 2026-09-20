# Dual Sub — Next.js Full Stack App

## Stack
- **Frontend:** Next.js 14 App Router + Tailwind CSS
- **Backend:** Next.js API Routes (no separate server needed)
- **Database:** MongoDB + Mongoose
- **Auth:** JWT stored in localStorage
- **Payments:** Paystack

## Project Structure
```
dualsub-next/
├── app/
│   ├── api/                   ← All backend API routes
│   │   ├── auth/route.js      ← POST: register/login
│   │   ├── auth/me/route.js   ← GET: current user
│   │   ├── platforms/         ← GET: list + single
│   │   ├── orders/            ← POST: create, GET: list, PATCH: cancel
│   │   ├── payment/           ← Paystack initialize + verify
│   │   └── admin/             ← Stats, users, orders
│   ├── (auth)/login           ← /login
│   ├── (auth)/register        ← /register
│   ├── browse/                ← /browse
│   ├── platform/[slug]/       ← /platform/netflix
│   ├── dashboard/             ← /dashboard (sidebar layout)
│   └── admin/                 ← /admin
├── components/
│   ├── layout/Navbar.jsx
│   ├── layout/Footer.jsx
│   ├── layout/Providers.jsx
│   ├── ui/HomeClient.jsx
│   ├── ui/BrowseClient.jsx
│   ├── ui/PlatformClient.jsx
│   ├── ui/PlatformDetailsModal.jsx  ← Collects platform-specific details
│   ├── ui/PaystackModal.jsx         ← Opens Paystack payment
│   └── ui/Toast.jsx
├── context/AuthContext.jsx
├── models/User.js, Platform.js, Order.js
└── lib/db.js, auth.js, paystack.js, seed.js
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Fill in:
- `MONGO_URI` — your MongoDB Atlas connection string
- `JWT_SECRET` — any long random string
- `PAYSTACK_SECRET_KEY` — from paystack.com dashboard (Settings → API Keys)
- `PAYSTACK_PUBLIC_KEY` — same place
- `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` — same as public key (for frontend)
- `NEXT_PUBLIC_APP_URL` — http://localhost:3000

### 3. Seed the database
```bash
node lib/seed.js
```
Creates 8 platforms + admin user: `admin@dualsub.ng` / `admin123`

### 4. Run development server
```bash
npm run dev
```
Open http://localhost:3000

## Paystack Setup
1. Sign up at paystack.com
2. Go to Settings → API Keys
3. Copy Test Secret Key and Test Public Key
4. Paste into .env
5. Test with card: 4084 0840 8408 4081, any future date, any CVV

## Subscription Flow
1. User selects platform + duration on `/platform/[slug]`
2. Clicks "Proceed to payment"
3. **Platform Details Modal** opens → user enters their platform email/profile name
4. Paystack payment modal opens
5. On success → order created in MongoDB → redirect to `/dashboard?payment=success`

## After Building Your Own UI
Replace any component file with your own — the API routes in `app/api/` don't change.
All API endpoints are fully documented and working.
