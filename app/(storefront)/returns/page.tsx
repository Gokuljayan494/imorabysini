import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "7-Day Return Policy | Imora by Sini",
};

export default function ReturnsPage() {
  return (
    <main className="page-wrap purchase-page">
      <h1>7-Day Return Policy</h1>
      <p>
        Returns are accepted within 7 days of delivery only for products that
        arrive damaged, defective, or with faded colour.
      </p>
      <p>Change of mind and personal preference are ineligible for returns.</p>
      <h2>Unboxing video required</h2>
      <p>
        Every return claim must include a clear, uninterrupted, unedited video
        showing the package being opened and the condition of the product.
      </p>
    </main>
  );
}
