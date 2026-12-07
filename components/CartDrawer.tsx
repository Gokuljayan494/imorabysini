"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart } from "@/components/CartProvider";
import { formatINR } from "@/lib/format";

export default function CartDrawer({ announcement }: { announcement?: string }) {
  const { items, total, drawerOpen, addedItem, closeDrawer, setQty, remove } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const panel = dialog.current;
    if (!panel || !drawerOpen) return;
    panel.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      panel.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [drawerOpen]);

  return (
    <dialog
      id="cart-drawer"
      ref={dialog}
      className="cart-drawer"
      aria-labelledby="cart-drawer-title"
      onCancel={(event) => { event.preventDefault(); closeDrawer(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) closeDrawer();
      }}
    >
      <header className="cart-drawer__header">
        <div>
          <h2 id="cart-drawer-title">Your bag</h2>
          {announcement && <p>{announcement}</p>}
        </div>
        <button type="button" className="cart-drawer__close" aria-label="Close cart" onClick={closeDrawer} autoFocus>×</button>
      </header>
      <div className="cart-drawer__body">
        {addedItem && <p className="cart-drawer__confirmation" role="status">{addedItem} was added to your bag.</p>}
        {items.length === 0 ? <p className="cart-drawer__empty">Your bag is empty.</p> : <>
          <ul className="cart-drawer__items">
            {items.map((item) => (
              <li key={item.id} className="cart-drawer__item">
                {item.image ? <img src={item.image} alt="" className="cart-drawer__image" /> : <span className="cart-drawer__image" aria-hidden="true" />}
                <div className="cart-drawer__item-info">
                  <Link href={`/product/${item.id}`} onClick={closeDrawer}>{item.name}</Link>
                  <div className="cart-drawer__item-actions">
                    <div className="cart-drawer__stepper">
                      <button type="button" onClick={() => setQty(item.id, item.qty - 1)} disabled={item.qty <= 1} aria-label={`Decrease quantity for ${item.name}`}>−</button>
                      <span aria-label="Quantity">{item.qty}</span>
                      <button type="button" onClick={() => setQty(item.id, item.qty + 1)} disabled={item.qty >= 99} aria-label={`Increase quantity for ${item.name}`}>+</button>
                    </div>
                    <button type="button" className="cart-drawer__remove" onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                        <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </div>
                <strong className="cart-drawer__price">{formatINR(item.price * item.qty)}</strong>
              </li>
            ))}
          </ul>
        </>}
      </div>
      <footer className="cart-drawer__footer">
        {items.length > 0 && <p className="cart-drawer__subtotal"><span>Subtotal</span><strong>{formatINR(total)}</strong></p>}
        {items.length > 0 && <div className="cart-drawer__primary">
          <Link className="btn cart-drawer__solid" href="/cart" onClick={closeDrawer}>Go to cart</Link>
          <Link className="btn cart-drawer__outline" href="/checkout" onClick={closeDrawer}>Checkout</Link>
        </div>}
        <button type="button" className="btn cart-drawer__continue" onClick={closeDrawer}>Continue shopping</button>
      </footer>
    </dialog>
  );
}
