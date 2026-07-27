import { connectToDatabase } from "@/lib/mongodb";
import { Setting } from "@/lib/models/Setting";
import { DEFAULT_ANNOUNCEMENTS } from "@/lib/announcements";

// Server-side fetch of campaign-bar messages (with demo fallback).
export async function getAnnouncements(): Promise<string[]> {
  if (!process.env.MONGODB_URI) return DEFAULT_ANNOUNCEMENTS;
  try {
    await connectToDatabase();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const doc = (await Setting.findOne({ key: "store" }).lean()) as any;
    // Defaults only when no doc exists; a saved (even empty) list is respected.
    if (!doc) return DEFAULT_ANNOUNCEMENTS;
    return (doc.announcements as string[] | undefined) ?? [];
  } catch {
    return DEFAULT_ANNOUNCEMENTS;
  }
}
