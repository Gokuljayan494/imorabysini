"use client";

import { useEffect, useState, type FormEvent } from "react";
import { formatINR } from "@/lib/format";
import { fulfillmentStatuses } from "@/lib/order-status";
import Pagination from "@/components/Pagination";

type Order = {
  reference: string; amount: number; createdAt: string; paymentStatus: "Pending" | "Paid";
  fulfillmentStatus: typeof fulfillmentStatuses[number];
  items: { productId: string; name: string; quantity: number; unitAmount: number }[];
  name?: string; email?: string; phone?: string; address?: string; instructions?: string; razorpayPaymentId?: string;
};

function OrderSummary({ order }: { order: Order }) {
  return <>
    <h3>{order.reference}</h3>
    <p>{new Date(order.createdAt).toLocaleDateString()} · {formatINR(order.amount / 100)}</p>
    <p>{order.paymentStatus === "Paid" ? `Paid · ${order.fulfillmentStatus}` : "Awaiting payment"}</p>
    <ul>{order.items.map((item) => <li key={item.productId}>{item.name} × {item.quantity}</li>)}</ul>
  </>;
}

export function OrderList({ admin = false }: { admin?: boolean }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<{ orders: Order[]; page: number; pages: number }>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/orders?page=${page}`, { signal: controller.signal }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (!controller.signal.aborted) setResult(data);
    }).catch((error) => {
      if (!controller.signal.aborted) setError(error.message);
    });
    return () => controller.abort();
  }, [page, revision]);

  async function update(event: FormEvent<HTMLFormElement>, order: Order) {
    event.preventDefault();
    const status = new FormData(event.currentTarget).get("status");
    setSaving(order.reference);
    setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: order.reference, previousStatus: order.fulfillmentStatus, status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setResult((current) => current && ({ ...current, orders: current.orders.map((row) =>
        row.reference === order.reference ? { ...row, fulfillmentStatus: data.order.fulfillmentStatus } : row) }));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to update status.");
    } finally {
      setSaving("");
    }
  }

  return <section className="order-list">
    <h2>{admin ? "Orders" : "Your orders"}</h2>
    {error && <p role="alert">{error} <button type="button" onClick={() => { setError(""); setRevision(revision + 1); }}>Refresh orders</button></p>}
    {!error && !result && <p role="status">Loading orders…</p>}
    {result?.orders.length === 0 && <p>No orders yet.</p>}
    {result?.orders.map((order) => <article className="order-card" key={order.reference}>
      <OrderSummary order={order} />
      {admin && <>
        <p>{order.name} · {order.email} · {order.phone}</p>
        <p className="checkout-address">{order.address}</p>
        {order.instructions && <p className="checkout-address"><strong>Special instructions</strong><br />{order.instructions}</p>}
        {order.razorpayPaymentId && <p>Payment ID {order.razorpayPaymentId}</p>}
        {order.paymentStatus === "Paid" && <form onSubmit={(event) => update(event, order)} className="order-status-form">
          <label>Order status <select name="status" key={order.fulfillmentStatus} defaultValue={order.fulfillmentStatus} disabled={Boolean(saving)}>
            {fulfillmentStatuses.map((status) => <option key={status}>{status}</option>)}
          </select></label>
          <button className="btn btn--dark" disabled={Boolean(saving)}>{saving === order.reference ? "Saving…" : "Save status"}</button>
        </form>}
      </>}
    </article>)}
    {result && <Pagination page={result.page} pages={result.pages} label="Order pages" change={(next) => { setResult(undefined); setError(""); setPage(next); }} />}
  </section>;
}

export function TrackOrder() {
  const [order, setOrder] = useState<Order>();
  const [saved, setSaved] = useState<{ reference: string }>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("anora_latest_checkout");
      if (stored) setSaved(JSON.parse(stored));
    } catch {
      // Tracking details can still be entered manually.
    }
  }, []);

  async function track(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setOrder(undefined);
    setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(details),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setOrder(data.order);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to find the order.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <form className="purchase-form" onSubmit={track}>
      <label>Order ID<input name="reference" defaultValue={saved?.reference?.length === 32 ? saved.reference : undefined} required maxLength={32} autoCapitalize="characters" /></label>
      <button className="btn btn--dark" disabled={busy}>{busy ? "Looking up…" : "Track order"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
    {order && <article className="order-card"><OrderSummary order={order} /></article>}
  </>;
}

export function SignOut() {
  const [error, setError] = useState("");
  async function signOut() {
    try {
      const response = await fetch("/api/session", { method: "DELETE" });
      if (!response.ok) throw new Error();
      window.location.reload();
    } catch {
      setError("Unable to sign out. Try again.");
    }
  }
  return <><button type="button" className="btn" onClick={signOut}>Sign out</button>{error && <p role="alert">{error}</p>}</>;
}
