import { redirect } from "next/navigation";
import { getCurrentUser } from "../../lib/auth/server.js";
import AppNav from "../components/AppNav";
import Footer from "../components/Footer";

export const metadata = {
  title: "DocZip — Workspace",
  description: "Privacy-first PDF workspace.",
};

export default async function ProductLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin?next=/app/dashboard");

  return (
    <div className="min-h-screen">
      <AppNav user={{ email: user.email, plan: user.plan }} />
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        {children}
      </main>
      <Footer />
    </div>
  );
}
