import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/lib/models/Product";

export const dynamic = "force-dynamic";

// DELETE /api/products/:id
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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
