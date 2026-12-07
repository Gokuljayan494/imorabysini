"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { CATEGORIES } from "@/lib/categories";

export default function SiteHeader() {
  const { count, drawerOpen, openDrawer } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <button
          className="menu-toggle"
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <nav className={`main-nav main-nav--left ${open ? "main-nav--open" : ""}`}>
          <Link href="/store" onClick={() => setOpen(false)}>
            Shop All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/store?category=${c.slug}`}
              onClick={() => setOpen(false)}
            >
              {c.label}
            </Link>
          ))}
        </nav>

        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          Imora
          <span>by sini</span>
        </Link>

        <div className="header-actions">
          <Link href="/account" aria-label="My account" className="icon-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="12" cy="8" r="3" /><path d="M5 20a7 7 0 0 1 14 0" />
            </svg>
          </Link>
          <Link href="/store" aria-label="Search products" className="icon-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.7" />
              <path d="m20 20-3-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </Link>
          <button type="button" aria-label="Cart" aria-haspopup="dialog" aria-controls="cart-drawer" aria-expanded={drawerOpen} className="icon-btn cart-link" onClick={() => { setOpen(false); openDrawer(); }}>
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="4.5" y="7.5" width="15" height="13.5" rx="2.5" />
              <path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4" />
            </svg>
            {count > 0 && <span className="cart-badge">{count}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
