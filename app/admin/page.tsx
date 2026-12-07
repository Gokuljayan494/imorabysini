import { localAdminEnabled, readSession } from "@/lib/auth";
import SignIn from "@/components/SignIn";
import AdminDashboard from "./AdminDashboard";

export default async function AdminPage() {
  const localAccess = await localAdminEnabled();
  if (localAccess || (await readSession())?.role === "admin") {
    return <AdminDashboard localAccess={localAccess} />;
  }
  return <main className="crm-login">
    <div className="crm-login__card">
      <p>Imora by Sini</p>
      <h1>Admin workspace</h1>
      <SignIn admin />
    </div>
  </main>;
}
