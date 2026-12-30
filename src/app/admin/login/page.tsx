import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Card } from "@/components/ui/misc";
import { adminReady, isAdmin } from "@/lib/admin-auth";
import { site } from "@/lib/site";
export default function Page() {
  if (isAdmin()) redirect("/admin");
  return (
    <main className="mx-auto max-w-sm px-4 pt-16"><h1 className="mb-1 text-2xl">Admin</h1><p className="mb-4 text-ink-muted">{site.name}</p>
      <Card>{adminReady() ? <LoginForm /> : <p>The admin password isn&apos;t set yet. Run the setup command on your server again and choose one with at least 12 characters.</p>}</Card>
    </main>
  );
}
