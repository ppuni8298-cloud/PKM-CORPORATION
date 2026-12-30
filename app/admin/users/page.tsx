import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { AdminUsersClient } from "@/components/phase9/AdminUsersClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Users & Staff Directory",
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  await requireRole(["super_admin", "operations_admin", "security_auditor"], "/admin");
  const { role } = await searchParams;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Central Administration</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Users &amp; Staff Directory
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Search customer and staff accounts, inspect profiles, and oversee role and division assignments.
              </p>
            </div>
            <WorkspaceNav mode="staff" />
            <AdminUsersClient initialRole={role ?? "all"} />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
