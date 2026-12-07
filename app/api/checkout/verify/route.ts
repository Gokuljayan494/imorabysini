import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/lib/models/Order";
import { referencePattern } from "@/lib/order-tracking";
import { paymentConfigured, razorpay, recordCapture, validSignature } from "@/lib/razorpay";

export async function POST(req: Request) {
  if (!paymentConfigured()) return NextResponse.json({ error: "Payments are unavailable." }, { status: 503 });
  const body = await req.json().catch(() => null);
  if (typeof body?.reference !== "string" || !referencePattern.test(body.reference) ||
      typeof body.razorpay_payment_id !== "string" || !/^pay_[a-zA-Z0-9]+$/.test(body.razorpay_payment_id)) {
    return NextResponse.json({ error: "Invalid payment details." }, { status: 400 });
  }
  try {
    await connectToDatabase();
    const order = await Order.findOne({ reference: body.reference });
    const paymentId = body.razorpay_payment_id;
    if (!order?.razorpayOrderId || body.razorpay_order_id !== order.razorpayOrderId ||
        !validSignature(`${order.razorpayOrderId}|${paymentId}`, body.razorpay_signature, process.env.RAZORPAY_KEY_SECRET)) {
      return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
    }
    const payment = await razorpay(`payments/${paymentId}`);
    const paid = payment.order_id === order.razorpayOrderId && await recordCapture(payment);
    return NextResponse.json({ paid });
  } catch {
    return NextResponse.json({ error: "Payment confirmation is pending. Check your order status." }, { status: 502 });
  }
}
