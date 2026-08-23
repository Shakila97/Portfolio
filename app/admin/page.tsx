import { cookies } from "next/headers";
import { verifySessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { AdminLoginForm, AdminDashboard } from "@/components/admin";

export default async function AdminPage() {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const isAuthenticated = token ? await verifySessionToken(token) : false;

    if (!isAuthenticated) {
        return <AdminLoginForm />;
    }

    return <AdminDashboard />;
}
