import type { ProductJSON } from "@/lib/models/Product";

// Built-in demo catalogue used when MONGODB_URI is not set (local preview).
// Once a real database is connected, these are ignored automatically.
export const SAMPLE_PRODUCTS: ProductJSON[] = [
  {
    _id: "sample-1",
    name: "Linen Wrap Dress",
    slug: "linen-wrap-dress",
    description: "Breathable handwoven linen, made to move.",
    price: 3200,
    compareAtPrice: 3800,
    category: "clothes",
    subcategory: "Dresses",
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80",
    ],
    inStock: true,
    featured: true,
    rating: 4.8,
  },
  {
    _id: "sample-2",
    name: "Oversized Cotton Shirt",
    slug: "oversized-cotton-shirt",
    description: "Relaxed everyday shirt in organic cotton.",
    price: 1800,
    compareAtPrice: null,
    category: "clothes",
    subcategory: "Tops",
    images: [
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80",
    ],
    inStock: true,
    featured: true,
    rating: 4.6,
  },
  {
    _id: "sample-3",
    name: "Handwoven Tote Bag",
    slug: "handwoven-tote-bag",
    description: "Roomy jute tote for everyday carry.",
    price: 1500,
    compareAtPrice: null,
    category: "accessories",
    subcategory: "Bags",
    images: [
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80",
    ],
    inStock: true,
    featured: true,
    rating: 4.7,
  },
  {
    _id: "sample-4",
    name: "Leather Loafers",
    slug: "leather-loafers",
    description: "Hand-finished leather loafers.",
    price: 4200,
    compareAtPrice: null,
    category: "accessories",
    subcategory: "Footwear",
    images: [
      "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=600&q=80",
    ],
    inStock: true,
    featured: false,
    rating: 4.4,
  },
  {
    _id: "sample-5",
    name: "Gold Hoop Earrings",
    slug: "gold-hoop-earrings",
    description: "Lightweight gold-plated hoops.",
    price: 2400,
    compareAtPrice: null,
    category: "jewellery",
    subcategory: "Earrings",
    images: [
      "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=600&q=80",
    ],
    inStock: true,
    featured: true,
    rating: 4.9,
  },
  {
    _id: "sample-6",
    name: "Layered Chain Necklace",
    slug: "layered-chain-necklace",
    description: "Delicate layered chains in gold tone.",
    price: 2900,
    compareAtPrice: 3400,
    category: "jewellery",
    subcategory: "Necklaces",
    images: [
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80",
    ],
    inStock: true,
    featured: false,
    rating: 4.5,
  },
  {
    _id: "sample-7",
    name: "Silk Scarf",
    slug: "silk-scarf",
    description: "Printed mulberry silk scarf.",
    price: 1200,
    compareAtPrice: null,
    category: "accessories",
    subcategory: "Scarves",
    images: [
      "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=600&q=80",
    ],
    inStock: false,
    featured: false,
    rating: 4.3,
  },
  {
    _id: "sample-8",
    name: "Minimal Band Ring",
    slug: "minimal-band-ring",
    description: "Simple everyday band, hypoallergenic.",
    price: 1600,
    compareAtPrice: null,
    category: "jewellery",
    subcategory: "Rings",
    images: [
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80",
    ],
    inStock: true,
    featured: true,
    rating: 4.6,
  },
];

// Apply the same filter/search/sort as the API, in-memory.
export function filterSampleProducts(params: URLSearchParams): ProductJSON[] {
  let list = [...SAMPLE_PRODUCTS];

  const category = params.get("category");
  if (category) list = list.filter((p) => p.category === category);

  const subcategory = params.get("subcategory");
  if (subcategory) list = list.filter((p) => p.subcategory === subcategory);

  if (params.get("inStock") === "true") list = list.filter((p) => p.inStock);
  if (params.get("featured") === "true") list = list.filter((p) => p.featured);

  const min = Number(params.get("minPrice"));
  if (params.get("minPrice") && !Number.isNaN(min))
    list = list.filter((p) => p.price >= min);
  const max = Number(params.get("maxPrice"));
  if (params.get("maxPrice") && !Number.isNaN(max))
    list = list.filter((p) => p.price <= max);

  const q = params.get("q")?.trim().toLowerCase();
  if (q)
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );

  const sort = params.get("sort");
  if (sort === "price_asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price_desc") list.sort((a, b) => b.price - a.price);
  else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

  return list;
}
