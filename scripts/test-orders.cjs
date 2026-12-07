const { strict: assert } = require("node:assert");
const { createHmac, randomBytes } = require("node:crypto");
const { spawn } = require("node:child_process");
const path = require("node:path");
const project = path.resolve(__dirname, "..");
const { MongoMemoryServer } = require(path.join(project, "node_modules/mongodb-memory-server"));
const { MongoClient } = require(path.join(project, "node_modules/mongodb"));
const port = Number(process.env.ANORA_TEST_PORT || 3077);
const base = "http://localhost:" + port;
const sign = (secret, data) => createHmac("sha256", secret).update(data).digest("hex");
const paymentSecret = "fixture-only-razorpay-secret";
const webhookSecret = "fixture-only-webhook-secret";
let server, mongo, client;
let checks = 0;
async function api(route, { method = "GET", body, cookie, status = 200, headers } = {}) {
  const response = await fetch(base + route, {
    method, body: body === undefined ? undefined : (typeof body === "string" ? body : JSON.stringify(body)),
    headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...(cookie ? { Cookie: cookie } : {}), ...headers },
    signal: AbortSignal.timeout(45000),
  });
  assert.equal(response.status, status, route + " " + method + " " + await response.clone().text().catch(() => ""));
  checks++;
  const cookieHeader = response.headers.get("set-cookie");
  return { data: response.headers.get("content-type")?.includes("application/json") ? await response.json() : await response.text(), cookie: cookieHeader?.split(";")[0], cookieHeader };
}
async function start(db, enabled) {
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
    cwd: project, stdio: "inherit", env: { ...process.env, STORE_PREVIEW_PASSWORD: "", LOCAL_ADMIN_ACCESS: "1", MONGODB_URI: db,
      SESSION_SECRET: "local-test-secret-with-at-least-32-characters",
      ADMIN_EMAIL: "admin@example.test", ADMIN_PASSWORD: "local-admin-password-123",
      RAZORPAY_KEY_ID: enabled ? "fixture-key" : "", RAZORPAY_KEY_SECRET: enabled ? paymentSecret : "",
      RAZORPAY_WEBHOOK_SECRET: enabled ? webhookSecret : "", NEXT_TELEMETRY_DISABLED: "1",
      NODE_OPTIONS: enabled ? '--require="' + path.join(__dirname, "razorpay-fixture.cjs").split(path.sep).join("/") + '"' : "",
    },
  });
  for (let index = 0; index < 100; index++) {
    try { if ((await fetch(base + "/api/checkout")).ok) return; } catch {}
    if (server.exitCode !== null) throw new Error("Next exited");
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error("Next did not start");
}
async function stop() {
  if (!server || server.exitCode !== null) return;
  const exited = new Promise(resolve => server.once("exit", resolve));
  server.kill();
  await exited;
}
async function run() {
  mongo = await MongoMemoryServer.create();
  const db = mongo.getUri("anora_test");
  client = await MongoClient.connect(db);
  const products = client.db().collection("products");
  const seeded = await products.insertMany(Array.from({ length: 25 }, (_, index) => ({
    name: "Test clothing " + index, slug: "clothing-" + index, price: 100 + index,
    category: "clothes", subcategory: "Dresses", inStock: true, createdAt: new Date(1000 * index), images: [],
  })));
  await start(db, false);
  assert.equal((await api("/api/checkout")).data.available, false);
  await api("/api/checkout", { method: "POST", body: {}, status: 503 });
  const pages = await Promise.all([1, 2, 3].map(page => api("/api/products?category=clothes&limit=12&page=" + page)));
  assert.deepEqual(pages.map(r => r.data.products.length), [12, 12, 1]);
  assert.equal(new Set(pages.flatMap(r => r.data.products.map(p => p._id))).size, 25);
  assert.equal((await api("/api/products?category=clothes&q=clothing%2024&limit=12&page=3")).data.page, 1);
  assert.equal((await api("/api/products?category=jewellery&limit=-1")).data.total, 0);
  assert.match((await api("/checkout")).data, /Checkout/);
  const adminSignIn = (await api("/admin")).data;
  assert.match(adminSignIn, /Admin sign-in/);
  assert.doesNotMatch(adminSignIn, /class="site-(header|footer)"/);
  await api("/api/orders?admin=1", { status: 401 });
  assert.match((await api("/account")).data, /Track a guest order/);
  assert.match((await api("/track-order")).data, /Order ID/);
  await stop();
  await start(db, true);
  assert.equal((await api("/api/checkout")).data.available, true);
  const register = (email) => api("/api/session", { method: "POST", body: { mode: "register", email, password: "a-test-password-123" } });
  const customer = await register("customer@example.test");
  const other = await register("other@example.test");
  assert.match(customer.cookieHeader, /HttpOnly/);
  assert.match(customer.cookieHeader, /Secure/);
  await api("/api/session", { method: "POST", body: { mode: "register", email: "customer@example.test", password: "a-test-password-123" }, status: 409 });
  const login = (email, password, mode) => ({ method: "POST", body: { mode, email, password } });
  await api("/api/session", { ...login("customer@example.test", "wrong", "login"), status: 401 });
  assert.equal((await api("/api/session", login("customer@example.test", "a-test-password-123", "login"))).data.ok, true);
  const admin = await api("/api/session", login("admin@example.test", "local-admin-password-123", "admin"));
  await api("/api/orders", { status: 401 });
  await api("/api/products", { method: "POST", body: {}, cookie: customer.cookie, status: 403 });
  await api("/api/session", { method: "DELETE", cookie: other.cookie });
  const line = { id: seeded.insertedIds[0].toString(), qty: 2 };
  const orderId = () => randomBytes(16).toString("hex").toUpperCase();
  const place = (reference, guest, cookie) => ({
    reference, guest, name: "Test Customer", email: "guest@example.test",
    phone: "9999999999", address: "1 Test Street, City 560001", expectedAmount: 20000, items: [line],
  });
  const guestBody = { ...place(orderId(), true), instructions: "Please use gift wrapping." };
  const buyerBody = place(orderId(), false);
  await api("/api/checkout", { method: "POST", body: { ...guestBody, expectedAmount: 1 }, status: 409 });
  await api("/api/checkout", { method: "POST", body: { ...guestBody, items: [{ id: line.id, qty: -1 }] }, status: 400 });
  await api("/api/checkout", { method: "POST", body: { ...guestBody, items: [{ id: "111111111111111111111111", qty: 1 }] }, status: 409 });
  const guest = (await api("/api/checkout", { method: "POST", body: guestBody })).data;
  const retry = (await api("/api/checkout", { method: "POST", body: guestBody })).data;
  assert.equal(retry.orderId, guest.orderId);
  assert.equal(guest.amount, 20000);
  const buyer = (await api("/api/checkout", { method: "POST", body: buyerBody, cookie: customer.cookie })).data;
  const find = (reference, status = 200) => api("/api/orders", { method: "POST", body: { reference }, status });
  assert.equal((await find(guest.reference.toLowerCase())).data.order.paymentStatus, "Pending");
  await find(orderId(), 404);
  await find("123456ABCDEF", 400);
  assert.equal((await api("/api/orders", { cookie: customer.cookie })).data.orders.length, 1);
  assert.equal((await api("/api/orders", { cookie: other.cookie })).data.orders.length, 0);
  const change = (reference, status, previousStatus, cookie, expected = 200) =>
    api("/api/orders", { method: "PATCH", body: { reference, status, previousStatus }, cookie, status: expected });
  await change(guest.reference, "Delivered", "Processing", admin.cookie, 409);
  await change(guest.reference, "Delivered", "Processing", customer.cookie, 403);
  const paymentId = guest.orderId.replace("order_", "pay_");
  const proof = { reference: guest.reference, razorpay_payment_id: paymentId, razorpay_order_id: guest.orderId };
  await api("/api/checkout/verify", { method: "POST", body: { ...proof, razorpay_signature: "invalid" }, status: 400 });
  const verify = { ...proof, razorpay_signature: sign(paymentSecret, guest.orderId + "|" + paymentId) };
  assert.equal((await api("/api/checkout/verify", { method: "POST", body: verify })).data.paid, true);
  assert.equal((await api("/api/checkout/verify", { method: "POST", body: verify })).data.paid, true);
  await change(guest.reference, "Out for delivery", "Processing", admin.cookie);
  await change(guest.reference, "Delivered", "Processing", admin.cookie, 409);
  await change(guest.reference, "Delivered", "Out for delivery", admin.cookie);
  const tracked = (await find(guest.reference)).data.order;
  assert.equal(tracked.fulfillmentStatus, "Delivered");
  assert.equal(tracked.paymentStatus, "Paid");
  assert.equal(tracked.email, undefined);
  assert.equal(tracked.trackingHash, undefined);
  assert.equal(tracked.instructions, undefined);
  const webhookBody = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: {
    id: buyer.orderId.replace("order_", "pay_"), order_id: buyer.orderId, currency: "INR", amount: 20000, status: "captured",
  } } } });
  await api("/api/razorpay/webhook", { method: "POST", body: webhookBody, status: 400 });
  const wrongAmount = webhookBody.replace("20000", "1");
  await api("/api/razorpay/webhook", { method: "POST", body: wrongAmount, headers: { "x-razorpay-signature": sign(webhookSecret, wrongAmount) } });
  assert.equal((await find(buyer.reference)).data.order.paymentStatus, "Pending");
  for (let index = 0; index < 2; index++) await api("/api/razorpay/webhook", { method: "POST", body: webhookBody, headers: { "x-razorpay-signature": sign(webhookSecret, webhookBody) } });
  assert.equal((await find(buyer.reference)).data.order.paymentStatus, "Paid");
  for (let index = 0; index < 10; index++) {
    await api("/api/checkout", { method: "POST", body: place(orderId(), true) });
  }
  const adminFirst = (await api("/api/orders?page=1", { cookie: admin.cookie })).data;
  const adminSecond = (await api("/api/orders?page=2", { cookie: admin.cookie })).data;
  assert.equal(adminFirst.orders.length, 10);
  assert.equal(adminSecond.orders.length, 2);
  assert.equal(adminSecond.pages, 2);
  assert.equal(adminSecond.orders.find(order => order.reference === guest.reference).instructions, guestBody.instructions);
  assert.equal(new Set([...adminFirst.orders, ...adminSecond.orders].map(o => o.reference)).size, 12);
  assert.equal((await api("/api/orders", { cookie: customer.cookie })).data.orders[0].reference, buyer.reference);
  const dashboard = (await api("/admin", { cookie: admin.cookie })).data;
  assert.match(dashboard, /Orders collection/);
  assert.doesNotMatch(dashboard, /class="site-(header|footer)"/);
  console.log("Integration checks passed: " + checks + " HTTP responses plus payload and persistence assertions.");
}
run().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
  await stop();
  await client?.close();
  await mongo?.stop();
});
