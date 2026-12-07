import Link from "next/link";
import { readSession } from "@/lib/auth";
import SignIn from "@/components/SignIn";
import { OrderList, SignOut } from "@/components/OrderList";

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const session = await readSession();
  const checkout = (await searchParams).next === "checkout";
  return <main className="page-wrap purchase-page">
    <h1>My account</h1>
    {session ? <>
      <SignOut />
      {session.role === "customer" && <OrderList />}
      {session.role === "admin" && <Link href="/admin">Open admin</Link>}
      {checkout && <Link href="/checkout">Return to checkout</Link>}
    </> : <SignIn checkout={checkout} />}
    <Link href={checkout ? "/checkout?guest=1" : "/track-order"}>{checkout ? "Continue as guest" : "Track a guest order"}</Link>
  </main>;
}
