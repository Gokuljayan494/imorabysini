import { notFound } from "next/navigation";
import Link from "next/link";
import mongoose from "mongoose";
import ProductDetail from "@/components/ProductDetail";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type ProductJSON } from "@/lib/models/Product";
import { SAMPLE_PRODUCTS } from "@/lib/sampleProducts";
import { categoryLabel } from "@/lib/categories";

export const dynamic = "force-dynamic";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serialize(d: any): ProductJSON {
  return {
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
  };
}

async function getProduct(id: string): Promise<ProductJSON | null> {
  if (!process.env.MONGODB_URI) {
    return SAMPLE_PRODUCTS.find((p) => p._id === id) ?? null;
  }
  try {
    if (!mongoose.isValidObjectId(id)) return null;
    await connectToDatabase();
    const doc = await Product.findById(id).lean();
    return doc ? serialize(doc) : null;
  } catch {
    return null;
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  return (
    <main className="page-wrap">
      <nav className="breadcrumb">
        <Link href="/store">Shop</Link>
        <span>/</span>
        <Link href={`/store?category=${product.category}`}>
          {categoryLabel(product.category)}
        </Link>
        <span>/</span>
        <strong>{product.name}</strong>
      </nav>
      <ProductDetail product={product} />
    </main>
  );
}
