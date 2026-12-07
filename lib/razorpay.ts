import { createHmac } from "node:crypto";
import { matches } from "@/lib/auth";
import { Order } from "@/lib/models/Order";

export function paymentConfigured() {
  return Boolean(process.env.MONGODB_URI && process.env.RAZORPAY_KEY_ID &&
    process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_WEBHOOK_SECRET);
}

export async function razorpay(path: string, body?: Record<string, unknown>) {
  const credentials = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const result = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!result.ok) throw new Error(`Razorpay responded with ${result.status}`);
  return result.json();
}

export function validSignature(body: string, signature: unknown, secret?: string) {
  return Boolean(secret && typeof signature === "string" &&
    matches(createHmac("sha256", secret).update(body).digest("hex"), signature));
}

export async function recordCapture(payment: { id: string; order_id: string; amount: number; currency: string; status: string }) {
  if (payment.status !== "captured" || payment.currency !== "INR" || !payment.id || !payment.order_id) return false;
  const match = await Order.findOneAndUpdate({
    razorpayOrderId: payment.order_id,
    amount: payment.amount,
    $or: [{ paymentStatus: "Pending" }, { razorpayPaymentId: payment.id }],
  }, { $set: { paymentStatus: "Paid", razorpayPaymentId: payment.id } });
  return Boolean(match);
}
