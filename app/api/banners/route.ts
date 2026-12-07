import { readSession } from "@/lib/auth";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Setting } from "@/lib/models/Setting";
import { DEFAULT_BANNERS, type Banner } from "@/lib/banners";

export const dynamic = "force-dynamic";

const HAS_DB = Boolean(process.env.MONGODB_URI);

// GET /api/banners — homepage promo banners
export async function GET() {
  if (!HAS_DB) return NextResponse.json({ banners: DEFAULT_BANNERS, demo: true });
  try {
    await connectToDatabase();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const doc = (await Setting.findOne({ key: "store" }).lean()) as any;
    const banners = doc && Array.isArray(doc.banners) ? doc.banners : DEFAULT_BANNERS;
    return NextResponse.json({ banners });
  } catch (err) {
    console.error("[GET /api/banners]", err);
    return NextResponse.json({ banners: DEFAULT_BANNERS });
  }
}

// PUT /api/banners — replace the banner list (admin)
export async function PUT(req: Request) {
  if ((await readSession())?.role !== "admin") {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 403 });
  }
  if (!HAS_DB) {
    return NextResponse.json(
      { error: "Demo mode — connect MONGODB_URI to save banners." },
      { status: 503 }
    );
  }
  try {
    await connectToDatabase();
    const body = await req.json();
    const banners: Banner[] = Array.isArray(body.banners)
      ? body.banners
          .map((b: Banner) => ({
            image: String(b?.image || "").trim(),
            link: String(b?.link || "").trim(),
          }))
          .filter((b: Banner) => b.image)
      : [];
    await Setting.findOneAndUpdate(
      { key: "store" },
      { key: "store", banners },
      { upsert: true, new: true }
    );
    return NextResponse.json({ ok: true, banners });
  } catch (err) {
    console.error("[PUT /api/banners]", err);
    return NextResponse.json({ error: "Failed to save." }, { status: 500 });
  }
}
