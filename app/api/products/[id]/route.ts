import { readSession } from "@/lib/auth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type ProductJSON } from "@/lib/models/Product";
import { SAMPLE_PRODUCTS } from "@/lib/sampleProducts";

export const dynamic = "force-dynamic";

const HAS_DB = Boolean(process.env.MONGODB_URI);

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
    createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : undefined,
  };
}

// GET /api/products/:id  — single product (for the detail page)
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!HAS_DB) {
    const found = SAMPLE_PRODUCTS.find((p) => p._id === id);
    if (!found) return NextResponse.json({ error: "Not found." }, { status: 404 });
    return NextResponse.json({ product: found });
  }

  try {
    if (!mongoose.isValidObjectId(id))
      return NextResponse.json({ error: "Invalid id." }, { status: 400 });
    await connectToDatabase();
    const doc = await Product.findById(id).lean();
    if (!doc) return NextResponse.json({ error: "Not found." }, { status: 404 });
    return NextResponse.json({ product: serialize(doc) });
  } catch (err) {
    console.error("[GET /api/products/:id]", err);
    return NextResponse.json({ error: "Failed to load." }, { status: 500 });
  }
}

// DELETE /api/products/:id
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if ((await readSession())?.role !== "admin") {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 403 });
  }
  if (!HAS_DB)
    return NextResponse.json(
      { error: "Demo mode — connect MONGODB_URI to manage products." },
      { status: 503 }
    );
  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id))
      return NextResponse.json({ error: "Invalid id." }, { status: 400 });

    await connectToDatabase();
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted)
      return NextResponse.json({ error: "Not found." }, { status: 404 });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/products/:id]", err);
    return NextResponse.json({ error: "Failed to delete." }, { status: 500 });
  }
}

// PATCH /api/products/:id  — quick edits (e.g. toggle stock/featured, price)
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if ((await readSession())?.role !== "admin") {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 403 });
  }
  if (!HAS_DB)
    return NextResponse.json(
      { error: "Demo mode — connect MONGODB_URI to manage products." },
      { status: 503 }
    );
  try {
    const { id } = await params;
    if (!mongoose.isValidObjectId(id))
      return NextResponse.json({ error: "Invalid id." }, { status: 400 });

    await connectToDatabase();
    const body = await req.json();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const update: Record<string, any> = {};
    for (const key of [
      "name",
      "description",
      "price",
      "compareAtPrice",
      "category",
      "subcategory",
      "inStock",
      "featured",
      "rating",
      "images",
    ]) {
      if (key in body) update[key] = body[key];
    }

    const updated = await Product.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });
    if (!updated)
      return NextResponse.json({ error: "Not found." }, { status: 404 });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[PATCH /api/products/:id]", err);
    return NextResponse.json({ error: "Failed to update." }, { status: 500 });
  }
}
