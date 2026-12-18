import Link from "next/link";
import type { CSSProperties } from "react";
import ProductCard from "@/components/ProductCard";
import PromoBanner from "@/components/PromoBanner";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type ProductJSON } from "@/lib/models/Product";
import { CATEGORIES } from "@/lib/categories";
import { SAMPLE_PRODUCTS } from "@/lib/sampleProducts";
import { getBanners } from "@/lib/getBanners";

export const dynamic = "force-dynamic";

const HERO_IMAGE = "https://res.cloudinary.com/dbjgynhm/image/upload";
const LANDSCAPE_HERO_ASSET = "v1797592993/kvahnz36t24hxnh3gkbv.png";
const MOBILE_HERO_IMAGE = `${HERO_IMAGE}/c_crop,g_north_west,x_970,y_0,w_660,h_941/f_auto,q_auto:good/${LANDSCAPE_HERO_ASSET}`;

const CATEGORY_ART: Record<string, { img: string; position: string }> = {
  clothes: {
    img: `${HERO_IMAGE}/f_auto,q_auto,w_800/v1797590188/obewywgqna722e0yxnqj.png`,
    position: "center 25%",
  },
  accessories: {
    img: "https://res.cloudinary.com/ddvontprj/image/upload/f_auto,q_auto,w_800/v1785658489/imora/ot1n1n7x8mhqzaoysibr.jpg",
    position: "center",
  },
  jewellery: {
    img: `${HERO_IMAGE}/f_auto,q_auto,w_800/v1797590193/btknvvdoqn7yaci0ssrp.png`,
    position: "center 63%",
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
  const [featured, banners] = await Promise.all([getFeatured(), getBanners()]);

  return (
    <main className="home">
      {/* Hero */}
      <section
        className="hero"
        style={{ "--hero-landscape": `url("${HERO_IMAGE}/c_crop,g_north_west,w_725,h_941/f_auto,q_auto/${LANDSCAPE_HERO_ASSET}")` } as CSSProperties}
      >
        <picture className="hero__media">
          <source
            media="(min-width: 701px)"
            srcSet={`${HERO_IMAGE}/f_auto,q_auto:good,w_1000/${LANDSCAPE_HERO_ASSET} 1000w, ${HERO_IMAGE}/${LANDSCAPE_HERO_ASSET} 1672w`}
            sizes="100vw"
            width={1672}
            height={941}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="hero__image"
            src={MOBILE_HERO_IMAGE}
            width={660}
            height={941}
            alt="Woman in a dusty rose Anarkali looking back over her shoulder by the sea"
            fetchPriority="high"
          />
        </picture>
        <div className="hero__copy">
          <h1>Celebrate the woman you are.</h1>
          <p>Indian occasionwear, jewellery and accessories for the moments that matter.</p>
          <Link href="/store" className="hero__shop">Shop the collection</Link>
        </div>
      </section>

      {/* Promo banner (admin-managed images) — below the hero */}
      <PromoBanner banners={banners} />

      {/* Category cards */}
      <section className="cat-cards" aria-label="Shop by category">
        {CATEGORIES.map((c) => {
          const art = CATEGORY_ART[c.slug];
          return (
            <Link
              key={c.slug}
              href={`/store?category=${c.slug}`}
              className="cat-card"
            >
              <div className="cat-card__media">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {art && <img src={art.img} alt="" loading="lazy" style={{ objectPosition: art.position }} />}
              </div>
              <span className="cat-card__label">Shop {c.label}<span aria-hidden="true">→</span></span>
            </Link>
          );
        })}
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
