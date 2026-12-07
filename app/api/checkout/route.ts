import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { acceptsBrowserRequest, emailPattern, readSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/lib/models/Order";
import { Product } from "@/lib/models/Product";
import { referencePattern } from "@/lib/order-tracking";
import { paymentConfigured, razorpay } from "@/lib/razorpay";

export async function GET() {
  return NextResponse.json({ available: paymentConfigured() });
}

export async function POST(req: Request) {
  if (!acceptsBrowserRequest(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  if (!paymentConfigured()) return NextResponse.json({ error: "Online payments are currently unavailable." }, { status: 503 });
  const body = await req.json().catch(() => null);
  const field = (key: string, max: number) => typeof body?.[key] === "string" && body[key].trim().length <= max ? body[key].trim() as string : "";
  const session = await readSession();
  const customer = session?.role === "customer" && body?.guest !== true ? session : null;
  const email = customer?.email ?? field("email", 254).toLowerCase();
  const reference = field("reference", 32);
  const name = field("name", 100);
  const phone = field("phone", 25);
  const address = field("address", 500);
  const instructions = field("instructions", 500);
  if (!referencePattern.test(reference) || !emailPattern.test(email) ||
      !name || !/^[+0-9 ()-]{7,25}$/.test(phone) || phone.replace(/\D/g, "").length < 7 || address.length < 10 ||
      !Array.isArray(body?.items) || body.items.length === 0 || body.items.length > 50) {
    return NextResponse.json({ error: "Check your delivery details and cart." }, { status: 400 });
  }

  const quantities = new Map<string, number>();
  for (const line of body.items) {
    if (typeof line?.id !== "string" || !/^[a-f\d]{24}$/i.test(line.id) ||
        !Number.isInteger(line.qty) || line.qty < 1 || line.qty > 99 || quantities.has(line.id.toLowerCase())) {
      return NextResponse.json({ error: "Your cart contains an invalid item or quantity." }, { status: 400 });
    }
    quantities.set(line.id.toLowerCase(), line.qty);
  }

  try {
    await connectToDatabase();
    await Order.init();
    const ownership = { reference, email, customerId: customer?.id ?? null };
    let order = await Order.findOne(ownership);
    if (!order) {
      const products = await Product.find({ _id: { $in: [...quantities.keys()] }, inStock: true }).lean();
      if (products.length !== quantities.size) {
        return NextResponse.json({ error: "Some items are no longer available. Update your cart and try again." }, { status: 409 });
      }
      const items = products.map((product) => ({
        productId: String(product._id), name: product.name, quantity: quantities.get(String(product._id))!,
        unitAmount: Math.round(product.price * 100),
      }));
      const amount = items.reduce((sum, line) => sum + line.quantity * line.unitAmount, 0);
      if (!Number.isSafeInteger(amount) || amount < 100) {
        return NextResponse.json({ error: "The cart total cannot be paid online." }, { status: 400 });
      }
      if (body.expectedAmount !== amount) {
        return NextResponse.json({ error: "The cart price has changed. Remove and re-add your items before checking out." }, { status: 409 });
      }
      order = await Order.create({ ...ownership, name, phone, address, instructions, items, amount });
    }
    if (order.paymentStatus === "Paid") return NextResponse.json({ reference, paid: true });
    if (order.fulfillmentStatus === "Cancelled") {
      return NextResponse.json({ error: "This order was cancelled." }, { status: 409 });
    }
    if (!order.razorpayOrderId) {
      const gatewayOrder = await razorpay("orders", {
        amount: order.amount, currency: "INR",
        receipt: randomBytes(16).toString("hex"),
        notes: { reference },
      });
      if (typeof gatewayOrder.id !== "string" || !/^order_[a-zA-Z0-9]+$/.test(gatewayOrder.id) ||
          gatewayOrder.amount !== order.amount || gatewayOrder.currency !== "INR") {
        throw new Error("Unexpected gateway order");
      }
      // Concurrent retries may create unused gateway orders. Only expose the one stored on the local order.
      await Order.updateOne({ _id: order._id, razorpayOrderId: { $exists: false } }, { $set: { razorpayOrderId: gatewayOrder.id } });
      order = await Order.findById(order._id);
    }
    if (!order?.razorpayOrderId) throw new Error("Unable to record gateway order");
    return NextResponse.json({ reference, key: process.env.RAZORPAY_KEY_ID, orderId: order.razorpayOrderId, amount: order.amount });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json({ error: "Checkout is already being prepared. Try again." }, { status: 409 });
    }
    console.error("[checkout]", error);
    return NextResponse.json({ error: "Unable to prepare payment. Please try again." }, { status: 502 });
  }
}
