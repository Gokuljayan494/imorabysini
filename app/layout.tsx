import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Imora by Sini",
  description: "Fine, minimal jewelry by Imora by Sini."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
