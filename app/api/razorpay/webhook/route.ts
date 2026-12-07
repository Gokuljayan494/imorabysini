import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { recordCapture, validSignature } from "@/lib/razorpay";

export async function POST(req: Request) {
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-razorpay-signature"), process.env.RAZORPAY_WEBHOOK_SECRET)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }
  try {
    const event = JSON.parse(raw);
    if (event.event === "payment.captured") {
      await connectToDatabase();
      await recordCapture(event.payload.payment.entity);
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to process webhook." }, { status: 500 });
  }
}
