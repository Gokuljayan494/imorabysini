# Imora by Sini — Sustainable fashion store

Next.js 15 (App Router) + MongoDB storefront. Browse by category, search & filter,
add to cart, and enquire over **WhatsApp**. No customer login, no online payment
(WhatsApp enquiry is phase 1).

## Stack
- **Next.js 15** (App Router, TypeScript) — deploys to Vercel as-is
- **MongoDB + Mongoose** — category-wise `Product` schema
- **localStorage cart** — no login needed
- Product images are **URLs** (Unsplash/Cloudinary/etc.), pasted in the admin panel

## Pages
| Route      | What it does                                                        |
|------------|---------------------------------------------------------------------|
| `/`        | Home — hero, category cards, featured picks                         |
| `/store`   | All products; category tabs + search + type/price/stock filters     |
| `/cart`    | Cart + **Enquire on WhatsApp** (pre-fills the order message)        |
| `/admin`   | Add / list / delete products (image via URL). **No auth yet.**      |

## Categories
Fixed main categories: **Clothes, Accessories, Jewellery** (+ free-text subcategory
per product). Edit them in `lib/categories.ts`.

## Local setup
1. `npm install`
2. Copy `.env.example` → `.env.local` and fill in:
   - `MONGODB_URI` — a MongoDB Atlas connection string (free tier is fine)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` — country code + number, no `+` (e.g. `919876543210`)
3. (optional) `node scripts/seed.mjs` to load 8 sample products
4. `npm run dev` → http://localhost:3000

## Deploy to Vercel
1. Push this folder to a Git repo and import it in Vercel.
2. In **Project → Settings → Environment Variables**, add:
   - `MONGODB_URI`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`
3. In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0` (Vercel IPs are dynamic).
4. Deploy. That's it.

## Phase 2 ideas
Online payment (Razorpay/Stripe), order history, admin login, product detail pages.
