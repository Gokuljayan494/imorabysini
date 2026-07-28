import { connectToDatabase } from "@/lib/mongodb";
import { Setting } from "@/lib/models/Setting";
import { DEFAULT_BANNERS, type Banner } from "@/lib/banners";

// Server-side fetch of homepage banners. Defaults show only when banners were
// never configured; once the admin saves (even an empty list), it's respected.
export async function getBanners(): Promise<Banner[]> {
  if (!process.env.MONGODB_URI) return DEFAULT_BANNERS;
  try {
    await connectToDatabase();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const doc = (await Setting.findOne({ key: "store" }).lean()) as any;
    if (!doc || !Array.isArray(doc.banners)) return DEFAULT_BANNERS;
    return doc.banners
      .filter((b: Banner) => b && b.image)
      .map((b: Banner) => ({ image: b.image, link: b.link || "" }));
  } catch {
    return DEFAULT_BANNERS;
  }
}
