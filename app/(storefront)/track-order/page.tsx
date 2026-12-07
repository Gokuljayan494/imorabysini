import { TrackOrder } from "@/components/OrderList";

export default function TrackOrderPage() {
  return <main className="page-wrap purchase-page">
    <h1>Track your order</h1>
    <p>Enter the order ID shown at checkout.</p>
    <TrackOrder />
  </main>;
}
