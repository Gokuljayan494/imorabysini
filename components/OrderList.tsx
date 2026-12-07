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
  const [result, setResult] = useState<{ orders: Order[]; page: number; pages: number; total: number }>();
  const [selectedReference, setSelectedReference] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/orders?page=${page}${admin ? "&admin=1" : ""}`, { signal: controller.signal }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (!controller.signal.aborted) setResult(data);
    }).catch((error) => {
      if (!controller.signal.aborted) setError(error.message);
    });
    return () => controller.abort();
  }, [admin, page, revision]);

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

  const refresh = () => { setError(""); setRevision(revision + 1); };
  const pagination = result && <Pagination page={result.page} pages={result.pages} label="Order pages"
    change={(next) => { setResult(undefined); setError(""); setSelectedReference(""); setPage(next); }} />;
  const selected = result?.orders.find((order) => order.reference === selectedReference);

  if (admin) return <section className="crm-orders" aria-label="Orders collection">
    <div className="crm-orders__summary">
      <div className="crm-orders__title">
        <h2>All orders</h2>
        {result && <span className="crm-orders__count" aria-label={`${result.total} total orders`}>{result.total}</span>}
      </div>
      <button type="button" className="btn btn--light" onClick={refresh}>Refresh<span aria-hidden="true">↻</span></button>
    </div>
    {error && !result && <div className="crm-orders__state" role="alert">
      <strong>Couldn’t load orders</strong><p>{error}</p>
      <button type="button" className="btn btn--light" onClick={refresh}>Try again</button>
    </div>}
    {error && result && <p className="crm-orders__error" role="alert">{error}</p>}
    {!result && !error && <div className="crm-orders__state" role="status">Loading orders…</div>}
    {result?.orders.length === 0 && <div className="crm-orders__state">
      <strong>No orders yet</strong><p>Orders will appear here when customers check out.</p>
    </div>}
    {!!result?.orders.length && <div className="crm-orders__scroll" tabIndex={0} aria-label="Order table">
      <table className="crm-orders__table">
        <thead><tr>{["Order", "Customer", "Date", "Total", "Payment", "Fulfillment"].map((label) =>
          <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{result.orders.map((order) => <tr key={order.reference} data-selected={selectedReference === order.reference}>
          <td><button type="button" className="crm-orders__reference" aria-expanded={selectedReference === order.reference}
            aria-label={`View order ${order.reference}`}
            onClick={() => setSelectedReference(selectedReference === order.reference ? "" : order.reference)}>
            {order.reference.length > 12 ? `#${order.reference.slice(-8)}` : order.reference}
          </button></td>
          <td>{order.name || "—"}</td>
          <td>{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
          <td>{formatINR(order.amount / 100)}</td>
          <td><span className="crm-status" data-paid={order.paymentStatus === "Paid"}>{order.paymentStatus}</span></td>
          <td>{order.fulfillmentStatus}</td>
        </tr>)}</tbody>
      </table>
    </div>}
    {pagination}
    {selected && <section className="crm-order-detail" aria-label="Order details">
      <header>
        <div><h2>Order details</h2><p>{selected.reference}</p></div>
        <button type="button" className="btn btn--light" onClick={() => setSelectedReference("")}>Close</button>
      </header>
      <div className="crm-order-detail__grid">
        <div>
          <h3>Customer &amp; delivery</h3>
          <p>{selected.name}<br />{selected.email}<br />{selected.phone}</p>
          <p className="checkout-address">{selected.address}</p>
          {selected.instructions && <p className="checkout-address"><strong>Special instructions</strong><br />{selected.instructions}</p>}
        </div>
        <div>
          <h3>Items &amp; payment</h3>
          <ul>{selected.items.map((item) => <li key={item.productId}>
            {item.name} × {item.quantity} · {formatINR(item.unitAmount * item.quantity / 100)}
          </li>)}</ul>
          <p><strong>{formatINR(selected.amount / 100)}</strong> · {selected.paymentStatus}</p>
          {selected.razorpayPaymentId && <p>Payment ID {selected.razorpayPaymentId}</p>}
        </div>
      </div>
      {selected.paymentStatus === "Paid" && <form onSubmit={(event) => update(event, selected)} className="order-status-form">
        <label>Order status <select name="status" key={`${selected.reference}:${selected.fulfillmentStatus}`} defaultValue={selected.fulfillmentStatus} disabled={Boolean(saving)}>
          {fulfillmentStatuses.map((status) => <option key={status}>{status}</option>)}
        </select></label>
        <button className="btn btn--dark" disabled={Boolean(saving)}>{saving === selected.reference ? "Saving…" : "Save status"}</button>
      </form>}
    </section>}
  </section>;

  return <section className="order-list">
    <h2>Your orders</h2>
    {error && <p role="alert">{error} <button type="button" onClick={refresh}>Refresh orders</button></p>}
    {!error && !result && <p role="status">Loading orders…</p>}
    {result?.orders.length === 0 && <p>No orders yet.</p>}
    {result?.orders.map((order) => <article className="order-card" key={order.reference}>
      <OrderSummary order={order} />
    </article>)}
    {pagination}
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
