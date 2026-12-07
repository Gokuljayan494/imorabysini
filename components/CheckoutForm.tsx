"use client";

import Link from "next/link";
import Script from "next/script";
import { useRef, useState, type FormEvent } from "react";
import { useCart } from "@/components/CartProvider";
import { formatINR } from "@/lib/format";

type Receipt = { reference: string };
type RazorpayOptions = {
  key: string; order_id: string; amount: number; currency: "INR"; name: string;
  prefill: { name: string; email: string; contact: string };
  handler: (payment: Record<string, string>) => void;
  modal: { ondismiss: () => void };
};
type RazorpayConstructor = new (options: RazorpayOptions) => {
  open: () => void;
  on: (event: string, callback: () => void) => void;
};
const receiptKey = "anora_latest_checkout";

function randomHex(bytes: number) {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export default function CheckoutForm({ email, available }: { email?: string; available: boolean }) {
  const { items, clear } = useCart();
  const amount = items.reduce((sum, line) => sum + Math.round(line.price * 100) * line.qty, 0);
  const [scriptReady, setScriptReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState(false);
  const [receipt, setReceipt] = useState<Receipt>();
  const attempt = useRef<{ details: string; receipt: Receipt }>(null);

  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const Razorpay = (window as Window & { Razorpay?: RazorpayConstructor }).Razorpay;
    if (busy || !Razorpay || !items.length || !available) return;
    const form = new FormData(event.currentTarget);
    const customer = {
      email: email ?? String(form.get("email")), name: String(form.get("name")),
      phone: String(form.get("phone")), address: String(form.get("address")),
    };
    const orderDetails = { ...customer, guest: !email, expectedAmount: amount, items: items.map(({ id, qty }) => ({ id, qty })) };
    const details = JSON.stringify(orderDetails);
    if (attempt.current?.details !== details) {
      attempt.current = { details, receipt: { reference: randomHex(16).toUpperCase() } };
    }
    const current = attempt.current.receipt;
    setBusy(true);
    setNotice("");
    const post = (url: string, body: object) => fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });

    function finish(paid: boolean) {
      setDone(true);
      setBusy(false);
      setNotice(paid ? "Payment confirmed. Your order has been placed." : "Payment confirmation is pending. Track your order before trying again.");
      if (paid) clear();
    }

    try {
      const response = await post("/api/checkout", { ...orderDetails, ...current });
      const order = await response.json();
      if (!response.ok) throw new Error(order.error);
      setReceipt(current);
      try { sessionStorage.setItem(receiptKey, JSON.stringify(current)); } catch { /* Receipt is still visible on this page. */ }
      if (order.paid) return finish(true);
      const checkout = new Razorpay({
        key: order.key, order_id: order.orderId, amount: order.amount, currency: "INR", name: "Imora by Sini",
        prefill: { name: customer.name, email: customer.email, contact: customer.phone },
        handler: async (payment) => {
          try {
            const result = await post("/api/checkout/verify", { ...payment, ...current });
            const data = await result.json();
            finish(result.ok && data.paid === true);
          } catch {
            finish(false);
          }
        },
        modal: { ondismiss: () => { setBusy(false); setNotice("Payment window closed. You can retry this order."); } },
      });
      checkout.on("payment.failed", () => setNotice("Payment failed. You can retry in Razorpay or close the window."));
      checkout.open();
    } catch (error) {
      setBusy(false);
      setNotice(error instanceof Error ? error.message : "Unable to open checkout.");
    }
  }

  return <>
    {available && <Script src="https://checkout.razorpay.com/v1/checkout.js" onReady={() => setScriptReady(true)} onError={() => setNotice("Razorpay could not load. Reload the page and try again.")} />}
    {notice && <p role="status">{notice}</p>}
    {receipt && <section className="order-card" aria-label="Order tracking details">
      <p>Order ID <strong className="tracking-code">{receipt.reference}</strong></p>
      <p>Save your order ID to track this order later.</p>
      <Link href="/track-order">Track order</Link>
      {email && <> · <Link href="/account">View my orders</Link></>}
    </section>}
    {done ? <Link href="/store">Continue shopping</Link> : items.length ? <>
      {email ? <p>Checking out as {email}. <Link href="/checkout?guest=1">Continue as guest</Link></p> :
        <p>Checking out as a guest. <Link href="/account?next=checkout">Sign in or create an account</Link></p>}
      {!available && <p role="status">Online payments are currently unavailable.</p>}
      <form className="purchase-form" onSubmit={pay}>
        <fieldset disabled={busy}>
          <legend>Delivery details</legend>
          {!email && <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>}
          <label>Full name<input name="name" autoComplete="name" maxLength={100} required /></label>
          <label>Phone<input name="phone" type="tel" autoComplete="tel" minLength={7} maxLength={25} required /></label>
          <label>Delivery address<textarea name="address" autoComplete="street-address" placeholder="Street, city, state and PIN code" rows={4} minLength={10} maxLength={500} required /></label>
        </fieldset>
        <p>Total <strong>{formatINR(amount / 100)}</strong></p>
        <button className="btn btn--dark" disabled={!available || !scriptReady || busy}>
          {busy ? "Waiting for payment…" : "Pay with Razorpay"}
        </button>
        <Link href="/cart">Back to cart</Link>
      </form>
    </> : <p>Your cart is empty. <Link href="/store">Continue shopping</Link></p>}
  </>;
}
