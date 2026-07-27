"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { formatINR, whatsappEnquiryLink } from "@/lib/format";
import type { ProductJSON } from "@/lib/models/Product";

export default function ProductDetail({ product }: { product: ProductJSON }) {
  const { add } = useCart();
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const images = product.images.length ? product.images : [""];
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : 0;

  function handleAdd() {
    add(
      {
        id: product._id,
        name: product.name,
        price: product.price,
        image: images[0],
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  const waLink = whatsappEnquiryLink(
    [{ name: product.name, price: product.price, qty }],
    { note: `Product enquiry (qty ${qty})` }
  );

  return (
    <div className="pdp">
      {/* Gallery */}
      <div className="pdp__gallery">
        <div className="pdp__main">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[active]} alt={product.name} />
          {discount > 0 && <span className="badge badge--sale">{discount}% Off</span>}
        </div>
        {images.length > 1 && (
          <div className="pdp__thumbs">
            {images.map((src, i) => (
              <button
                key={i}
                className={`pdp__thumb ${i === active ? "pdp__thumb--on" : ""}`}
                onClick={() => setActive(i)}
                aria-label={`View image ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="pdp__info">
        <span className="pdp__cat">{product.subcategory || product.category}</span>
        <h1 className="pdp__name">{product.name}</h1>

        <div className="pdp__meta">
          {product.rating > 0 && (
            <span className="stars">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.2l1-5.8L3.5 9.2l5.9-.9L12 3Z" />
              </svg>
              {product.rating.toFixed(1)}
            </span>
          )}
          <span
            className={`pdp__stock ${product.inStock ? "pdp__stock--in" : "pdp__stock--out"}`}
          >
            {product.inStock ? "In stock" : "Sold out"}
          </span>
        </div>

        <div className="pdp__price">
          <strong>{formatINR(product.price)}</strong>
          {discount > 0 && (
            <span className="pdp__was">
              {formatINR(product.compareAtPrice as number)}
            </span>
          )}
        </div>

        {product.description && <p className="pdp__desc">{product.description}</p>}

        {/* Quantity selector */}
        <div className="pdp__qty-row">
          <span className="pdp__qty-label">Quantity</span>
          <div className="qty-stepper">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
              −
            </button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
              +
            </button>
          </div>
        </div>

        <div className="pdp__actions">
          <button
            className={`btn btn--dark btn--lg ${added ? "btn--added" : ""}`}
            onClick={handleAdd}
            disabled={!product.inStock}
          >
            {!product.inStock ? "Sold out" : added ? "Added to cart ✓" : "Add to Cart"}
          </button>
          <a
            className="btn btn--whatsapp btn--lg"
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Enquire on WhatsApp
          </a>
        </div>

        <Link href="/store" className="pdp__back">
          ← Continue shopping
        </Link>
      </div>
    </div>
  );
}
