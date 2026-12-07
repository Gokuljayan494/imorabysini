"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Pagination from "@/components/Pagination";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, subcategoriesFor } from "@/lib/categories";
import type { ProductJSON } from "@/lib/models/Product";

const SORTS = [
  { value: "new", label: "Newest" },
  { value: "price_asc", label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
  { value: "rating", label: "Top rated" },
];

export default function StoreBrowser() {
  const router = useRouter();
  const params = useSearchParams();

  const [category, setCategory] = useState(params.get("category") || "");
  const [subcategory, setSubcategory] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);

  const [products, setProducts] = useState<ProductJSON[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });

  // Keep local category in sync when the URL changes (e.g. header nav click).
  useEffect(() => {
    setPage(1);
    setCategory(params.get("category") || "");
    setSubcategory("");
  }, [params]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const timer = setTimeout(async () => {
      const sp = new URLSearchParams({ page: String(page), limit: "12" });
      if (category) sp.set("category", category);
      if (subcategory) sp.set("subcategory", subcategory);
      if (q.trim()) sp.set("q", q.trim());
      if (maxPrice) sp.set("maxPrice", maxPrice);
      if (inStockOnly) sp.set("inStock", "true");
      if (sort !== "new") sp.set("sort", sort);
      try {
        const res = await fetch("/api/products?" + sp, { signal: controller.signal });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load products.");
        if (controller.signal.aborted) return;
        setProducts(data.products);
        setPagination({ page: data.page, pages: data.pages });
      } catch (error) {
        if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "Failed to load products.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [category, subcategory, q, maxPrice, inStockOnly, sort, page]);

  const subOptions = useMemo(
    () => (category ? subcategoriesFor(category) : []),
    [category]
  );

  function selectCategory(slug: string) {
    setPage(1);
    setCategory(slug);
    setSubcategory("");
    // Reflect in URL without a full navigation (shareable, back-button friendly).
    const url = slug ? `/store?category=${slug}` : "/store";
    router.replace(url, { scroll: false });
  }

  return (
    <div className="store">
      <div className="store__head">
        <h1>Shop {category ? CATEGORIES.find((c) => c.slug === category)?.label : "All"}</h1>
        <p>A curated edit of clothes, accessories & jewellery.</p>
      </div>

      {/* Category tabs */}
      <div className="tabs">
        <button
          className={`tab ${!category ? "tab--active" : ""}`}
          onClick={() => selectCategory("")}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.slug}
            className={`tab ${category === c.slug ? "tab--active" : ""}`}
            onClick={() => selectCategory(c.slug)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="controls">
        <input
          className="control control--search"
          type="search"
          placeholder="Search products…"
          value={q}
          onChange={(e) => { setPage(1); setQ(e.target.value); }}
        />
        {subOptions.length > 0 && (
          <select
            className="control"
            value={subcategory}
            onChange={(e) => { setPage(1); setSubcategory(e.target.value); }}
          >
            <option value="">All types</option>
            {subOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
        <select
          className="control"
          value={sort}
          onChange={(e) => { setPage(1); setSort(e.target.value); }}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <input
          className="control control--price"
          type="number"
          min={0}
          placeholder="Max ₹"
          value={maxPrice}
          onChange={(e) => { setPage(1); setMaxPrice(e.target.value); }}
        />
        <label className="control control--check">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => { setPage(1); setInStockOnly(e.target.checked); }}
          />
          In stock
        </label>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="product-card product-card--skeleton" />
          ))}
        </div>
      ) : error ? (
        <p className="empty">{error}</p>
      ) : products.length === 0 ? (
        <p className="empty">No products found. Try clearing filters.</p>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
      {!loading && !error && <Pagination {...pagination} change={setPage} label="Product pages" />}
    </div>
  );
}
