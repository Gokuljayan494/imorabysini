"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatINR, whatsappProductLink } from "@/lib/format";
import type { ProductJSON } from "@/lib/models/Product";

export default function ProductCard({ product }: { product: ProductJSON }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const [liked, setLiked] = useState(false);

  const image = product.images[0] || "";
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : 0;

  function handleAdd() {
    add(
      { id: product._id, name: product.name, price: product.price, image },
      1
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  return (
    <article className="product-card">
      <div className="product-card__media">
        {/* Plain img: admin pastes arbitrary external URLs, so we skip next/image
            optimization (no host allow-list needed, no Vercel image cost). */}
        <Link href={`/product/${product._id}`} className="product-card__imglink" aria-label={product.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={product.name} loading="lazy" />
        </Link>

        <div className="product-card__top">
          <div className="product-card__tags">
            {product.featured && product.inStock && (
              <span className="badge badge--feat">Bestseller</span>
            )}
            {discount > 0 && <span className="badge badge--sale">{discount}% Off</span>}
            {!product.inStock && <span className="badge badge--out">Sold out</span>}
          </div>
          <button
            className={`wish ${liked ? "wish--on" : ""}`}
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            onClick={() => setLiked((v) => !v)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} aria-hidden="true">
              <path
                d="M12 20s-7-4.3-9.3-8.5C1.2 8.7 2.5 5.5 5.6 5.1 7.6 4.8 9.2 6 12 8.7 14.8 6 16.4 4.8 18.4 5.1c3.1.4 4.4 3.6 2.9 6.4C19 15.7 12 20 12 20Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="product-card__cat">{product.subcategory || product.category}</span>
          {product.rating > 0 && (
            <span className="stars">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3Z" />
              </svg>
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>
        <h3 className="product-card__name">
          <Link href={`/product/${product._id}`}>{product.name}</Link>
        </h3>
        <div className="product-card__price">
          <strong>{formatINR(product.price)}</strong>
          {discount > 0 && (
            <span className="product-card__was">
              {formatINR(product.compareAtPrice as number)}
            </span>
          )}
        </div>

        <div className="product-card__actions">
          <button
            className={`btn btn--dark ${added ? "btn--added" : ""}`}
            onClick={handleAdd}
            disabled={!product.inStock}
          >
            {!product.inStock ? "Sold out" : added ? "Added ✓" : "Add to Cart"}
          </button>
          <a
            className="wa-btn"
            href={whatsappProductLink(product.name, product.price)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Enquire on WhatsApp"
            title="Enquire on WhatsApp"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.8 14.3c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.8-.6-3-1.3-5-4.4-5.2-4.6-.1-.2-1.2-1.6-1.2-3s.7-2.1 1-2.4c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.3 1.2 2.4 1.5 2.7 1.7.3.1.5.1.6-.1l.7-.9c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.4 0 .1 0 .8-.3 1.4Z" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  );
}
