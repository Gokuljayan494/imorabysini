// Seed the database with a few sample products so the store isn't empty.
// Usage:  node scripts/seed.mjs         (reads MONGODB_URI from .env.local)
import mongoose from "mongoose";
import { readFileSync } from "node:fs";

// Minimal .env.local loader (no dotenv dependency needed).
try {
  const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  for (const line of env.split("\n")) {
    const m = line.match(/^\s*([\w.]+)\s*=\s*"?([^"\n]*)"?\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch {
  /* no .env.local — rely on already-set env */
}

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Set MONGODB_URI in .env.local first.");
  process.exit(1);
}

const ProductSchema = new mongoose.Schema(
  {
    name: String,
    slug: String,
    description: String,
    price: Number,
    compareAtPrice: Number,
    category: String,
    subcategory: String,
    images: [String],
    inStock: Boolean,
    featured: Boolean,
    rating: Number,
  },
  { timestamps: true }
);
const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const p = (name, price, category, subcategory, img, extra = {}) => ({
  name,
  slug: slug(name),
  price,
  category,
  subcategory,
  images: [img],
  inStock: true,
  featured: false,
  rating: 4.5,
  description: `${name} — sustainably made.`,
  ...extra,
});

const SAMPLE = [
  p("Linen Wrap Dress", 3200, "clothes", "Dresses",
    "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80",
    { featured: true, compareAtPrice: 3800 }),
  p("Oversized Cotton Shirt", 1800, "clothes", "Tops",
    "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80",
    { featured: true }),
  p("Handwoven Tote Bag", 1500, "accessories", "Bags",
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80",
    { featured: true }),
  p("Leather Loafers", 4200, "accessories", "Footwear",
    "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=600&q=80"),
  p("Gold Hoop Earrings", 2400, "jewellery", "Earrings",
    "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=600&q=80",
    { featured: true }),
  p("Layered Chain Necklace", 2900, "jewellery", "Necklaces",
    "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80",
    { compareAtPrice: 3400 }),
  p("Silk Scarf", 1200, "accessories", "Scarves",
    "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=600&q=80"),
  p("Minimal Band Ring", 1600, "jewellery", "Rings",
    "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80",
    { featured: true }),
];

await mongoose.connect(MONGODB_URI);
await Product.deleteMany({});
await Product.insertMany(SAMPLE);
console.log(`Seeded ${SAMPLE.length} products.`);
await mongoose.disconnect();
