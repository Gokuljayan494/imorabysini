"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORIES, subcategoriesFor } from "@/lib/categories";
import { formatINR } from "@/lib/format";
import {
  cloudinaryConfigured,
  uploadToCloudinary,
} from "@/lib/cloudinary";
import { OrderList, SignOut } from "@/components/OrderList";
import AnnouncementsAdmin from "@/components/AnnouncementsAdmin";
import BannersAdmin from "@/components/BannersAdmin";
import type { ProductJSON } from "@/lib/models/Product";

interface FormState {
  name: string;
  description: string;
  price: string;
  compareAtPrice: string;
  category: string;
  subcategory: string;
  rating: string;
  inStock: boolean;
  featured: boolean;
  images: string[];
}

const EMPTY: FormState = {
  name: "",
  description: "",
  price: "",
  compareAtPrice: "",
  category: "clothes",
  subcategory: "",
  rating: "",
  inStock: true,
  featured: false,
  images: [],
};

const sections = ["Orders", "Products", "Store content"] as const;
const sectionDetails = {
  Orders: "Review payments, delivery details, and fulfillment.",
  Products: "Manage your catalog, pricing, and stock.",
  "Store content": "Manage homepage banners and announcements.",
};
const sectionIcons = {
  Orders: "M5 6h14v14H5z M9 3v5m6-5v5M8 12h8m-8 4h5",
  Products: "m12 3 8 4.5v9L12 21l-8-4.5v-9z M4 7.5l8 4.5 8-4.5M12 12v9",
  "Store content": "M3 5h18v14H3z M3 9h18m-14 4h4m-4 3h8",
};

export default function AdminDashboard({ localAccess }: { localAccess: boolean }) {
  const [section, setSection] = useState<(typeof sections)[number]>("Orders");
  const [form, setForm] = useState<FormState>({ ...EMPTY });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [products, setProducts] = useState<ProductJSON[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const formTop = useRef<HTMLFormElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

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

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function addUrl() {
    const u = urlInput.trim();
    if (!u) return;
    setForm((f) => ({ ...f, images: [...f.images, u] }));
    setUrlInput("");
  }

  function removeImage(i: number) {
    setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));
  }

  function moveImage(i: number, dir: -1 | 1) {
    setForm((f) => {
      const arr = [...f.images];
      const j = i + dir;
      if (j < 0 || j >= arr.length) return f;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...f, images: arr };
    });
  }

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setMessage(null);
    try {
      const urls: string[] = [];
      for (const file of files) {
        urls.push(await uploadToCloudinary(file));
      }
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
    } catch (err) {
      setMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function resetForm() {
    setForm({ ...EMPTY });
    setEditingId(null);
    setUrlInput("");
  }

  function startEdit(p: ProductJSON) {
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      compareAtPrice: p.compareAtPrice != null ? String(p.compareAtPrice) : "",
      category: p.category,
      subcategory: p.subcategory,
      rating: p.rating ? String(p.rating) : "",
      inStock: p.inStock,
      featured: p.featured,
      images: [...p.images],
    });
    setEditingId(p._id);
    setMessage(null);
    formTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.images.length === 0) {
      setMessage({ type: "err", text: "Add at least one image." });
      return;
    }
    setSaving(true);
    setMessage(null);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice === "" ? null : Number(form.compareAtPrice),
      category: form.category,
      subcategory: form.subcategory.trim(),
      rating: form.rating === "" ? 0 : Number(form.rating),
      inStock: form.inStock,
      featured: form.featured,
      images: form.images,
    };

    try {
      const res = editingId
        ? await fetch(`/api/products/${editingId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMessage({
        type: "ok",
        text: editingId ? `Updated “${payload.name}”.` : `Added “${payload.name}”.`,
      });
      const keepCategory = form.category;
      resetForm();
      setForm((f) => ({ ...f, category: keepCategory }));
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
    if (res.ok) {
      setProducts((p) => p.filter((x) => x._id !== id));
      if (editingId === id) resetForm();
    } else {
      const d = await res.json();
      setMessage({ type: "err", text: d.error || "Delete failed." });
    }
  }

  return (
    <main className="crm">
      <aside className="crm__sidebar">
        <div className="crm__brand">
          <span className="crm__mark" aria-hidden="true">I</span>
          <div><strong>Imora by Sini</strong><small>Store admin</small></div>
        </div>
        <nav aria-label="Admin sections">
          {sections.map((item) => <button key={item} type="button"
            aria-pressed={section === item} onClick={() => setSection(item)}>
            <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
              <path d={sectionIcons[item]} />
            </svg>
            {item}
          </button>)}
        </nav>
        {!localAccess && <div className="crm__session"><SignOut /></div>}
      </aside>
      <div className="crm__content">
        <header className="crm__header"><h1>{section}</h1><p>{sectionDetails[section]}</p></header>
        <div hidden={section !== "Orders"}><OrderList admin /></div>
        <div hidden={section !== "Store content"}><BannersAdmin /><AnnouncementsAdmin /></div>
        <div hidden={section !== "Products"}>
          <div className="admin__layout">
            {/* ---- Add / edit product ---- */}
            <form className="admin__form" onSubmit={submit} ref={formTop}>
              <div className="admin__form-head">
                <h2>{editingId ? "Edit product" : "Add product"}</h2>
                {editingId && (
                  <button type="button" className="admin__cancel" onClick={resetForm}>
                    Cancel edit
                  </button>
                )}
              </div>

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

              {/* ---- Images ---- */}
              <div className="admin__images">
                <span className="admin__label">Images* ({form.images.length})</span>

                {form.images.length > 0 && (
                  <div className="admin__thumbs">
                    {form.images.map((src, i) => (
                      <div key={i} className="admin__thumb">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt={`image ${i + 1}`} />
                        {i === 0 && <span className="admin__thumb-main">Main</span>}
                        <div className="admin__thumb-ctrl">
                          <button type="button" onClick={() => moveImage(i, -1)} title="Move left" disabled={i === 0}>
                            ‹
                          </button>
                          <button type="button" onClick={() => removeImage(i)} title="Remove" className="admin__thumb-del">
                            ✕
                          </button>
                          <button type="button" onClick={() => moveImage(i, 1)} title="Move right" disabled={i === form.images.length - 1}>
                            ›
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="admin__url-add">
                  <input
                    type="url"
                    placeholder="Paste image URL…"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addUrl();
                      }
                    }}
                  />
                  <button type="button" className="btn btn--light" onClick={addUrl}>
                    Add
                  </button>
                </div>

                <div className="admin__upload">
                  <input
                    ref={fileInput}
                    id="cloud-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={onFiles}
                    disabled={!cloudinaryConfigured || uploading}
                    hidden
                  />
                  <label htmlFor="cloud-upload" className={`btn btn--dark ${!cloudinaryConfigured ? "btn--disabled" : ""}`}>
                    {uploading ? "Uploading…" : "⬆ Upload from device"}
                  </label>
                  {!cloudinaryConfigured && (
                    <span className="admin__upload-hint">
                      Set Cloudinary env vars to enable device uploads. URL paste works now.
                    </span>
                  )}
                </div>
              </div>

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

              <button className="btn btn--dark btn--full" disabled={saving || uploading}>
                {saving
                  ? "Saving…"
                  : editingId
                    ? "Save changes"
                    : "Add product"}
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
                    <li key={p._id} className={`admin-item ${editingId === p._id ? "admin-item--editing" : ""}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.images[0]} alt={p.name} />
                      <div className="admin-item__info">
                        <strong>{p.name}</strong>
                        <span>
                          {formatINR(p.price)} · {p.category}
                          {p.subcategory ? ` / ${p.subcategory}` : ""}
                          {` · ${p.images.length} img`}
                          {!p.inStock && " · sold out"}
                          {p.featured && " · ★featured"}
                        </span>
                      </div>
                      <div className="admin-item__actions">
                        <button className="admin-item__edit" onClick={() => startEdit(p)}>
                          Edit
                        </button>
                        <button className="admin-item__del" onClick={() => del(p._id)}>
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
