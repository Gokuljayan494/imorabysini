# Imora by Sini

Next.js storefront for clothes, accessories, and jewellery. The store supports search, category filters, sorting, and pagination.

## Local setup

1. Run `npm install`.
2. Copy `.env.example` to `.env.local`. Set `MONGODB_URI` to an Anora database.
3. Generate `SESSION_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Set `ADMIN_EMAIL` and an `ADMIN_PASSWORD` of at least 16 characters.
4. Optionally load sample products with `npm run seed`.
5. Run `npm run dev` and open http://localhost:3000.

With no MongoDB connection configured, the storefront uses sample products. Accounts and purchases require MongoDB.

The temporary storefront preview lock is enabled by default. Set `STORE_PREVIEW_PASSWORD`
to change its password, or set it to `off` and redeploy to open the store.

For local admin testing without sign-in, set `LOCAL_ADMIN_ACCESS=1` and
`STORE_PREVIEW_PASSWORD=off`, then run `npm run dev -- --hostname localhost`.
The admin shortcut is available only on loopback hosts in development mode.

## Orders and checkout

- `/checkout` accepts delivery details from guests and signed-in customers.
- `/account` supports registration, sign-in, sign-out, and history for orders placed while signed in.
- `/track-order` accepts the order ID for new guest orders. Guests should save the ID shown at checkout. Creating an account later does not automatically attach guest orders.
- `/admin` requires the configured admin credentials. The Orders list is paginated. Paid orders can be marked Processing, Shipped, Out for delivery, Delivered, or Cancelled. Cancelling changes fulfilment status only. Process refunds separately in Razorpay.

## Razorpay setup

Leave the Razorpay variables empty to disable payment. Add Test Mode credentials to `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` when ready. Configure automatic capture in Razorpay. Add an HTTPS webhook at `/api/razorpay/webhook` for the `payment.captured` event, and set `RAZORPAY_WEBHOOK_SECRET` to the same webhook secret. Set these variables on the server for each environment.

Before going live, complete a Test Mode payment and confirm the order shows Paid via the checkout callback and webhook. Use separate credentials and webhook settings for Live Mode.

Cloudinary variables in `.env.example` are optional and enable product image uploads in admin.

## Tests

Run `npm run test:orders` to build the app and test account access, guest tracking, checkout, payment verification, delivery updates, and pagination. The suite uses a temporary MongoDB instance and a simulated Razorpay API. The first run may download a MongoDB binary.
