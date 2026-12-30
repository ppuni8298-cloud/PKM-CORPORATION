import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { AdminReportsClient } from "@/components/phase9/AdminReportsClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Reports & Analytics",
  robots: { index: false, follow: false },
};

export default async function AdminReportsPage() {
  const session = await requireRole(
    ["super_admin", "operations_admin", "analytics_viewer", "security_auditor"],
    "/admin"
  );
  const canExport = hasAnyAppRole(session.profile.role, [
    "super_admin",
    "operations_admin",
    "analytics_viewer",
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Business Intelligence</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Reports &amp; Analytics
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Live operational metrics across enquiries, lead conversions, quotations, customer growth, and catalogue records.
              </p>
            </div>
            <WorkspaceNav mode="staff" />
            <AdminReportsClient canExport={canExport} />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
