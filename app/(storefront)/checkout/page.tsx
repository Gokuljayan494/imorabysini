import { readSession } from "@/lib/auth";
import { paymentConfigured } from "@/lib/razorpay";
import CheckoutForm from "@/components/CheckoutForm";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ guest?: string }> }) {
  const session = await readSession();
  const guest = (await searchParams).guest === "1";
  return <main className="page-wrap purchase-page">
    <h1>Checkout</h1>
    <CheckoutForm email={!guest && session?.role === "customer" ? session.email : undefined} available={paymentConfigured()} />
  </main>;
}
