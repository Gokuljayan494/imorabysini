const fetchUpstream = globalThis.fetch;
const orders = new Map();
let next = 1;
globalThis.fetch = async function (input, options) {
  const url = typeof input === "string" ? input : String(input.url ?? input);
  if (!url.startsWith("https://api.razorpay.com/")) return fetchUpstream(input, options);
  if (url.endsWith("/orders") && options.method === "POST") {
    const order = { ...JSON.parse(options.body), id: "order_fixture" + next++ };
    orders.set(order.id, order);
    return Response.json(order);
  }
  const payment = url.match(/\/payments\/pay_fixture(\d+)$/);
  const order = payment && orders.get("order_fixture" + payment[1]);
  return order ? Response.json({ id: "pay_fixture" + payment[1], order_id: order.id, amount: order.amount, currency: "INR", status: "captured" }) :
    Response.json({}, { status: 404 });
};
