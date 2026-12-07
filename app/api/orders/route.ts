import { NextResponse } from "next/server";
import { acceptsBrowserRequest, readSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/lib/models/Order";
import { customerOrderFields, legacyReferencePattern, referencePattern } from "@/lib/order-tracking";
import { fulfillmentStatuses } from "@/lib/order-status";

const limit = 10;

export async function GET(req: Request) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "Sign in to see your orders." }, { status: 401 });
  try {
    await connectToDatabase();
    const query = session.role === "admin" ? {} : { customerId: session.id };
    const total = await Order.countDocuments(query);
    const pages = Math.max(1, Math.ceil(total / limit));
    const requested = Number(new URL(req.url).searchParams.get("page"));
    const page = Number.isSafeInteger(requested) ? Math.min(pages, Math.max(1, requested)) : 1;
    const orders = await Order.find(query)
      .select(session.role === "admin" ? customerOrderFields + " name email phone address instructions razorpayPaymentId" : customerOrderFields)
      .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean();
    return NextResponse.json({ orders, page, pages });
  } catch {
    return NextResponse.json({ error: "Orders are currently unavailable." }, { status: 503 });
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const reference = typeof body?.reference === "string" ? body.reference.trim().toUpperCase() : "";
  if (!referencePattern.test(reference)) {
    return NextResponse.json({ error: "Enter the order ID shown at checkout." }, { status: 400 });
  }
  try {
    await connectToDatabase();
    const order = await Order.findOne({ reference }).select(customerOrderFields).lean();
    if (!order) return NextResponse.json({ error: "No order matches those tracking details." }, { status: 404 });
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Tracking is currently unavailable." }, { status: 503 });
  }
}

export async function PATCH(req: Request) {
  if (!acceptsBrowserRequest(req) || (await readSession())?.role !== "admin") {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  if (typeof body?.reference !== "string" || (!referencePattern.test(body.reference) && !legacyReferencePattern.test(body.reference)) ||
      !fulfillmentStatuses.includes(body.status) || !fulfillmentStatuses.includes(body.previousStatus)) {
    return NextResponse.json({ error: "Invalid order or status." }, { status: 400 });
  }
  try {
    await connectToDatabase();
    const order = await Order.findOneAndUpdate({
      reference: body.reference,
      fulfillmentStatus: body.previousStatus,
      paymentStatus: "Paid",
    }, { $set: { fulfillmentStatus: body.status } }, { new: true }).select(customerOrderFields).lean();
    if (!order) return NextResponse.json({ error: "The order changed or is awaiting payment. Refresh and try again." }, { status: 409 });
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Unable to update the order." }, { status: 503 });
  }
}
