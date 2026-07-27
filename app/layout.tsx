import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import SiteHeader from "@/components/SiteHeader";
import AnnouncementBar from "@/components/AnnouncementBar";
import { getAnnouncements } from "@/lib/getAnnouncements";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Imora by Sini — Sustainably Stylish",
  description:
    "Curated clothes, accessories and jewellery. Enquire and order over WhatsApp.",
};

// Render per-request so admin-edited campaign bar & products are always fresh.
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const announcements = await getAnnouncements();
  return (
    <html lang="en" className={jakarta.variable}>
      <body>
        <CartProvider>
          <AnnouncementBar items={announcements} />
          <SiteHeader />
          {children}
          <footer className="site-footer">
            <div className="site-footer__brand">
              <span className="site-footer__logo">Imora by Sini</span>
              <p>
                Sustainably stylish. Naturally you. A curated edit of clothes,
                accessories & jewellery.
              </p>
            </div>
            <div className="site-footer__col">
              <h4>Shop</h4>
              <a href="/store">All Products</a>
              <a href="/store?category=clothes">Clothes</a>
              <a href="/store?category=accessories">Accessories</a>
              <a href="/store?category=jewellery">Jewellery</a>
            </div>
            <div className="site-footer__col">
              <h4>Help</h4>
              <a href="/cart">Your Cart</a>
              <a href="/store">Track an enquiry</a>
              <a href="/store">Returns</a>
            </div>
            <div className="site-footer__col">
              <h4>Get in touch</h4>
              <p className="site-footer__note">
                Questions? Message us on WhatsApp — we reply fast.
              </p>
            </div>
          </footer>
          <div className="site-footer__bar">
            <small>© {new Date().getFullYear()} Imora by Sini. All rights reserved.</small>
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
