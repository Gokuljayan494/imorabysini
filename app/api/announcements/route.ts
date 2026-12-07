import { readSession } from "@/lib/auth";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Setting } from "@/lib/models/Setting";
import { DEFAULT_ANNOUNCEMENTS } from "@/lib/announcements";

export const dynamic = "force-dynamic";

const HAS_DB = Boolean(process.env.MONGODB_URI);

// GET /api/announcements — the campaign-bar messages
export async function GET() {
  if (!HAS_DB) {
    return NextResponse.json({ announcements: DEFAULT_ANNOUNCEMENTS, demo: true });
  }
  try {
    await connectToDatabase();
    const doc = await Setting.findOne({ key: "store" }).lean();
    // Fall back to defaults ONLY when no settings doc exists yet. If the admin
    // has saved a list (even an empty one), respect it exactly so clearing works.
    const announcements = doc
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (((doc as any).announcements as string[] | undefined) ?? [])
      : DEFAULT_ANNOUNCEMENTS;
    return NextResponse.json({ announcements });
  } catch (err) {
    console.error("[GET /api/announcements]", err);
    return NextResponse.json({ announcements: DEFAULT_ANNOUNCEMENTS });
  }
}

// PUT /api/announcements — replace the list (admin)
export async function PUT(req: Request) {
  if ((await readSession())?.role !== "admin") {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 403 });
  }
  if (!HAS_DB) {
    return NextResponse.json(
      { error: "Demo mode — connect MONGODB_URI to save announcements." },
      { status: 503 }
    );
  }
  try {
    await connectToDatabase();
    const body = await req.json();
    const announcements: string[] = Array.isArray(body.announcements)
      ? body.announcements.map((s: string) => String(s).trim()).filter(Boolean)
      : [];
    await Setting.findOneAndUpdate(
      { key: "store" },
      { key: "store", announcements },
      { upsert: true, new: true }
    );
    return NextResponse.json({ ok: true, announcements });
  } catch (err) {
    console.error("[PUT /api/announcements]", err);
    return NextResponse.json({ error: "Failed to save." }, { status: 500 });
  }
}
