"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { formatINR, whatsappEnquiryLink } from "@/lib/format";

export default function CartPage() {
  const { items, total, setQty, remove, clear } = useCart();
  const [note, setNote] = useState("");

  const numberConfigured = Boolean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);

  function enquire() {
    if (items.length === 0) return;
    const link = whatsappEnquiryLink(
      items.map((i) => ({ name: i.name, price: i.price, qty: i.qty })),
      { note }
    );
    window.open(link, "_blank", "noopener");
  }

  return (
    <main className="page-wrap">
      <div className="cart">
        <h1>Your Cart</h1>

        {items.length === 0 ? (
          <div className="cart__empty">
            <p>Your cart is empty.</p>
            <Link href="/store" className="btn btn--dark">
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="cart__grid">
            <ul className="cart__items">
              {items.map((i) => (
                <li key={i.id} className="cart-row">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.image} alt={i.name} className="cart-row__img" />
                  <div className="cart-row__info">
                    <h3>{i.name}</h3>
                    <span>{formatINR(i.price)}</span>
                  </div>
                  <div className="cart-row__qty">
                    <button onClick={() => setQty(i.id, i.qty - 1)} aria-label="Decrease">
                      −
                    </button>
                    <span>{i.qty}</span>
                    <button onClick={() => setQty(i.id, i.qty + 1)} aria-label="Increase">
                      +
                    </button>
                  </div>
                  <strong className="cart-row__line">{formatINR(i.price * i.qty)}</strong>
                  <button
                    className="cart-row__remove"
                    onClick={() => remove(i.id)}
                    aria-label="Remove"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>

            <aside className="cart__summary">
              <h2>Summary</h2>
              <div className="cart__total">
                <span>Total</span>
                <strong>{formatINR(total)}</strong>
              </div>
              <textarea
                className="cart__note"
                placeholder="Add a note (size, colour, address…)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
              />
              <button className="btn btn--whatsapp btn--full" onClick={enquire}>
                Enquire on WhatsApp
              </button>
              {!numberConfigured && (
                <p className="cart__warn">
                  ⚠ Set <code>NEXT_PUBLIC_WHATSAPP_NUMBER</code> to receive enquiries.
                </p>
              )}
              <p className="cart__hint">
                No online payment yet — we&apos;ll confirm availability & delivery
                over WhatsApp.
              </p>
              <button className="cart__clear" onClick={clear}>
                Clear cart
              </button>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
