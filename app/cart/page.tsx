"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatINR } from "@/lib/format";

export default function CartPage() {
  const { items, total, setQty, remove, clear } = useCart();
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
              <Link className="btn btn--dark btn--full" href="/checkout">Proceed to checkout</Link>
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
