import { readSession } from "@/lib/auth";
import SignIn from "@/components/SignIn";
import AdminDashboard from "./AdminDashboard";

export default async function AdminPage() {
  return (await readSession())?.role === "admin" ?
    <AdminDashboard /> : <main className="page-wrap purchase-page"><h1>Admin</h1><SignIn admin /></main>;
}
