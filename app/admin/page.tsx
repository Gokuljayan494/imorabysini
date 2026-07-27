"use client";

import { useCallback, useEffect, useState } from "react";
import { CATEGORIES, subcategoriesFor } from "@/lib/categories";
import { formatINR } from "@/lib/format";
import type { ProductJSON } from "@/lib/models/Product";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  compareAtPrice: "",
  category: "clothes",
  subcategory: "",
  images: "",
  rating: "",
  inStock: true,
  featured: false,
};

export default function AdminPage() {
  const [form, setForm] = useState<typeof EMPTY>({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [products, setProducts] = useState<ProductJSON[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const load = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetch("/api/products?limit=200");
      const data = await res.json();
      setProducts(data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function set<K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMessage({ type: "ok", text: `Added “${data.product.name}”.` });
      setForm({ ...EMPTY, category: form.category });
      load();
    } catch (err) {
      setMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to save.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function del(id: string) {
    if (!confirm("Delete this product?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) setProducts((p) => p.filter((x) => x._id !== id));
  }

  const previewImages = form.images
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <main className="admin">
      <header className="admin__top">
        <h1>Imora by Sini · Admin</h1>
        <a href="/store" className="admin__link">
          View store →
        </a>
      </header>

      <div className="admin__layout">
        {/* ---- Add product ---- */}
        <form className="admin__form" onSubmit={submit}>
          <h2>Add product</h2>

          <label>
            Name*
            <input
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Linen Wrap Dress"
            />
          </label>

          <label>
            Description
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </label>

          <div className="admin__row">
            <label>
              Price (₹)*
              <input
                required
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
              />
            </label>
            <label>
              Compare-at (₹)
              <input
                type="number"
                min={0}
                value={form.compareAtPrice}
                onChange={(e) => set("compareAtPrice", e.target.value)}
              />
            </label>
          </div>

          <div className="admin__row">
            <label>
              Category*
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Type
              <input
                list="subcats"
                value={form.subcategory}
                onChange={(e) => set("subcategory", e.target.value)}
                placeholder="e.g. Dresses"
              />
              <datalist id="subcats">
                {subcategoriesFor(form.category).map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </label>
          </div>

          <label>
            Image URLs* (one per line, or comma-separated)
            <textarea
              rows={3}
              value={form.images}
              onChange={(e) => set("images", e.target.value)}
              placeholder="https://images.unsplash.com/photo-...&#10;https://res.cloudinary.com/..."
            />
          </label>

          {previewImages.length > 0 && (
            <div className="admin__preview">
              {previewImages.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={src} alt={`preview ${i + 1}`} />
              ))}
            </div>
          )}

          <div className="admin__row">
            <label>
              Rating (0–5)
              <input
                type="number"
                min={0}
                max={5}
                step={0.1}
                value={form.rating}
                onChange={(e) => set("rating", e.target.value)}
              />
            </label>
            <div className="admin__checks">
              <label className="admin__check">
                <input
                  type="checkbox"
                  checked={form.inStock}
                  onChange={(e) => set("inStock", e.target.checked)}
                />
                In stock
              </label>
              <label className="admin__check">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => set("featured", e.target.checked)}
                />
                Featured
              </label>
            </div>
          </div>

          <button className="btn btn--dark btn--full" disabled={saving}>
            {saving ? "Saving…" : "Add product"}
          </button>

          {message && (
            <p className={`admin__msg admin__msg--${message.type}`}>{message.text}</p>
          )}
        </form>

        {/* ---- Existing products ---- */}
        <section className="admin__list">
          <h2>Products ({products.length})</h2>
          {loadingList ? (
            <p>Loading…</p>
          ) : products.length === 0 ? (
            <p>No products yet. Add your first one on the left.</p>
          ) : (
            <ul>
              {products.map((p) => (
                <li key={p._id} className="admin-item">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images[0]} alt={p.name} />
                  <div className="admin-item__info">
                    <strong>{p.name}</strong>
                    <span>
                      {formatINR(p.price)} · {p.category}
                      {p.subcategory ? ` / ${p.subcategory}` : ""}
                      {!p.inStock && " · sold out"}
                      {p.featured && " · ★featured"}
                    </span>
                  </div>
                  <button className="admin-item__del" onClick={() => del(p._id)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
