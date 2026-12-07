import { readSession } from "@/lib/auth";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type ProductJSON } from "@/lib/models/Product";
import { CATEGORY_SLUGS } from "@/lib/categories";
import { filterSampleProducts } from "@/lib/sampleProducts";

export const dynamic = "force-dynamic"; // always reflect latest DB state

// When MONGODB_URI isn't set we run in demo mode with built-in sample data.
const HAS_DB = Boolean(process.env.MONGODB_URI);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serialize(doc: any): ProductJSON {
  return {
    _id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    description: doc.description ?? "",
    price: doc.price,
    compareAtPrice: doc.compareAtPrice ?? null,
    category: doc.category,
    subcategory: doc.subcategory ?? "",
    images: doc.images ?? [],
    inStock: doc.inStock,
    featured: doc.featured,
    rating: doc.rating ?? 0,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
  };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// GET /api/products?category=&subcategory=&q=&minPrice=&maxPrice=&inStock=&featured=&sort=&limit=
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const requestedPage = Number(searchParams.get("page"));
  const requestedLimit = Number(searchParams.get("limit"));
  const limit = requestedLimit > 0 && Number.isSafeInteger(requestedLimit) ? Math.min(requestedLimit, 200) : 100;
  const paginate = (total: number) => {
    const pages = Math.max(1, Math.ceil(total / limit));
    const page = Number.isSafeInteger(requestedPage) ? Math.max(1, Math.min(pages, requestedPage)) : 1;
    return { total, pages, page, offset: (page - 1) * limit };
  };

  if (!HAS_DB) {
    const matches = filterSampleProducts(searchParams);
    const { offset, ...pagination } = paginate(matches.length);
    return NextResponse.json({ products: matches.slice(offset, offset + limit), ...pagination, demo: true });
  }

  try {
    await connectToDatabase();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};

    const category = searchParams.get("category");
    if (category && CATEGORY_SLUGS.includes(category as never)) {
      filter.category = category;
    }

    const subcategory = searchParams.get("subcategory");
    if (subcategory) filter.subcategory = subcategory;

    if (searchParams.get("inStock") === "true") filter.inStock = true;
    if (searchParams.get("featured") === "true") filter.featured = true;

    const minPrice = Number(searchParams.get("minPrice"));
    const maxPrice = Number(searchParams.get("maxPrice"));
    if (!Number.isNaN(minPrice) && searchParams.get("minPrice")) {
      filter.price = { ...(filter.price || {}), $gte: minPrice };
    }
    if (!Number.isNaN(maxPrice) && searchParams.get("maxPrice")) {
      filter.price = { ...(filter.price || {}), $lte: maxPrice };
    }

    const q = searchParams.get("q")?.trim();
    if (q) {
      // Case-insensitive partial match across name/subcategory (regex is more
      // forgiving than $text for short/partial queries typed in a search box).
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: rx }, { subcategory: rx }, { description: rx }];
    }

    const sort = searchParams.get("sort");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let sortSpec: Record<string, any> = { createdAt: -1 };
    if (sort === "price_asc") sortSpec = { price: 1 };
    else if (sort === "price_desc") sortSpec = { price: -1 };
    else if (sort === "rating") sortSpec = { rating: -1 };

    const { offset, ...pagination } = paginate(await Product.countDocuments(filter));
    const docs = await Product.find(filter).sort({ ...sortSpec, _id: -1 }).skip(offset).limit(limit).lean();
    return NextResponse.json({ products: docs.map(serialize), ...pagination });
  } catch (err) {
    console.error("[GET /api/products]", err);
    return NextResponse.json(
      { error: "Failed to load products.", products: [] },
      { status: 500 }
    );
  }
}

// POST /api/products  — create a product (admin form)
export async function POST(req: Request) {
  if ((await readSession())?.role !== "admin") {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 403 });
  }
  if (!HAS_DB) {
    return NextResponse.json(
      {
        error:
          "Demo mode — connect MONGODB_URI to save products. Sample catalogue is read-only.",
      },
      { status: 503 }
    );
  }
  try {
    await connectToDatabase();
    const body = await req.json();

    const name = String(body.name || "").trim();
    const price = Number(body.price);
    const category = String(body.category || "").trim();
    const images: string[] = Array.isArray(body.images)
      ? body.images.map((s: string) => String(s).trim()).filter(Boolean)
      : String(body.images || "")
          .split(/[\n,]/)
          .map((s: string) => s.trim())
          .filter(Boolean);

    if (!name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
    if (Number.isNaN(price) || price < 0)
      return NextResponse.json({ error: "Valid price is required." }, { status: 400 });
    if (!CATEGORY_SLUGS.includes(category as never))
      return NextResponse.json({ error: "Invalid category." }, { status: 400 });
    if (images.length === 0)
      return NextResponse.json(
        { error: "At least one image URL is required." },
        { status: 400 }
      );

    const compareAtPrice =
      body.compareAtPrice !== "" && body.compareAtPrice != null
        ? Number(body.compareAtPrice)
        : null;

    const created = await Product.create({
      name,
      slug: body.slug ? slugify(String(body.slug)) : slugify(name),
      description: String(body.description || "").trim(),
      price,
      compareAtPrice: Number.isNaN(compareAtPrice as number) ? null : compareAtPrice,
      category,
      subcategory: String(body.subcategory || "").trim(),
      images,
      inStock: body.inStock !== false,
      featured: Boolean(body.featured),
      rating: Number(body.rating) || 0,
    });

    return NextResponse.json({ product: serialize(created) }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/products]", err);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
