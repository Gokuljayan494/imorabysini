import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type ProductJSON } from "@/lib/models/Product";
import { CATEGORIES } from "@/lib/categories";
import { SAMPLE_PRODUCTS } from "@/lib/sampleProducts";

export const dynamic = "force-dynamic";

// Hero collage tiles: [0] large left (lady), [1] top right, [2] bottom right.
// Served via Cloudinary f_auto,q_auto for optimized delivery.
const CLD = "https://res.cloudinary.com/ddvontprj/image/upload";
const HERO_IMAGES = [
  `${CLD}/f_auto,q_auto,w_1100/imora/g5rawxtd3qrhfxvxotvf`,
  `${CLD}/f_auto,q_auto,w_700/imora/lod7guextqef5rqczfne`,
  `${CLD}/f_auto,q_auto,w_700/imora/pxxdbhcc38cftghjwdkb`,
];

const CATEGORY_ART: Record<string, { tint: string; img: string; blurb: string }> = {
  clothes: {
    tint: "#fbe4ec",
    img: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80",
    blurb: "Everyday essentials & occasion wear",
  },
  accessories: {
    tint: "#eef0d8",
    img: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
    blurb: "Bags, footwear & finishing touches",
  },
  jewellery: {
    tint: "#e7e4f7",
    img: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80",
    blurb: "Rings, necklaces, earrings & more",
  },
};

async function getFeatured(): Promise<ProductJSON[]> {
  // Demo mode: no database → show sample featured picks.
  if (!process.env.MONGODB_URI) {
    return SAMPLE_PRODUCTS.filter((p) => p.featured).slice(0, 8);
  }
  try {
    await connectToDatabase();
    const docs = await Product.find({ inStock: true })
      .sort({ featured: -1, createdAt: -1 })
      .limit(8)
      .lean();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return docs.map((d: any) => ({
      _id: String(d._id),
      name: d.name,
      slug: d.slug,
      description: d.description ?? "",
      price: d.price,
      compareAtPrice: d.compareAtPrice ?? null,
      category: d.category,
      subcategory: d.subcategory ?? "",
      images: d.images ?? [],
      inStock: d.inStock,
      featured: d.featured,
      rating: d.rating ?? 0,
    }));
  } catch {
    return [];
  }
}

export default async function Home() {
  const featured = await getFeatured();

  return (
    <main className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero__copy">
          <h1 className="hero__headline">
            Celebrate the
            <br />
            <strong>Woman</strong> you are.
          </h1>
          <p>
            Beautifully curated clothing, accessories & jewellery — designed to
            reflect your story with timeless elegance and modern style.
          </p>
          <div className="hero__actions">
            <Link href="/store" className="btn btn--dark btn--lg">
              Explore Products
            </Link>
            <Link href="/store?category=jewellery" className="btn btn--light btn--lg">
              Shop Jewellery
            </Link>
          </div>
        </div>

        <div className="hero__gallery" aria-hidden="true">
          {HERO_IMAGES.map((src, i) => (
            <div key={src} className={`hero__tile hero__tile--${i + 1}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="eager" />
            </div>
          ))}
        </div>
      </section>

      {/* Category cards */}
      <section className="cat-cards">
        {CATEGORIES.map((c) => {
          const art = CATEGORY_ART[c.slug];
          return (
            <Link
              key={c.slug}
              href={`/store?category=${c.slug}`}
              className="cat-card"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={art?.img} alt={c.label} loading="lazy" />
              <div className="cat-card__overlay">
                <span className="cat-card__pill" style={{ background: art?.tint }}>
                  {c.label}
                </span>
                <div className="cat-card__foot">
                  <span className="cat-card__blurb">{art?.blurb}</span>
                  <span className="cat-card__cta">Shop {c.label} →</span>
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Service strip */}
      <section className="services">
        <div>
          <span className="services__icon">💬</span>
          <strong>WhatsApp Enquiry</strong>
          <span>Order & ask questions directly on WhatsApp.</span>
        </div>
        <div>
          <span className="services__icon">↩️</span>
          <strong>Easy Returns</strong>
          <span>Simple return process within 7 days.</span>
        </div>
        <div>
          <span className="services__icon">🎧</span>
          <strong>Customer Support</strong>
          <span>We&apos;re here to help, every step.</span>
        </div>
      </section>

      {/* Favorite Picks */}
      <section className="picks">
        <div className="picks__head">
          <span className="picks__eyebrow">Our Edit</span>
          <h2>Bestsellers</h2>
          <p>Handpicked pieces our community keeps coming back to.</p>
        </div>

        {featured.length === 0 ? (
          <div className="picks__empty">
            <p>No products yet.</p>
            <Link href="/admin" className="btn btn--dark">
              Add products in Admin
            </Link>
          </div>
        ) : (
          <div className="grid">
            {featured.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}

        <div className="picks__all">
          <Link href="/store" className="btn btn--light">
            View all products
          </Link>
        </div>
      </section>
    </main>
  );
}
