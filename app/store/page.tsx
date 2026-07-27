import { Suspense } from "react";
import StoreBrowser from "@/components/StoreBrowser";

export const metadata = {
  title: "Shop — Imora by Sini",
  description: "Browse clothes, accessories and jewellery.",
};

export default function StorePage() {
  return (
    <main className="page-wrap">
      <Suspense fallback={<div className="store"><p className="empty">Loading…</p></div>}>
        <StoreBrowser />
      </Suspense>
    </main>
  );
}
