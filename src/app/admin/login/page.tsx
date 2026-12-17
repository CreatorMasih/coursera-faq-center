import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, isDevAdminLoginEnabled, isGoogleOAuthConfigured } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  if ((session?.user as { role?: string } | undefined)?.role) {
    redirect("/admin");
  }

  const { callbackUrl } = await searchParams;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <AdminLoginForm
        googleEnabled={isGoogleOAuthConfigured}
        devEnabled={isDevAdminLoginEnabled}
        callbackUrl={callbackUrl || "/admin"}
      />
      <Link
        href="/"
        className="mt-6 text-xs font-medium text-slate-500 hover:text-slate-900"
      >
        ← Return to Student Help Center
      </Link>
    </div>
  );
}
