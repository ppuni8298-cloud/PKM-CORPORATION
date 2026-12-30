import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { AdminDivisionsClient } from "@/components/phase9/AdminDivisionsClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Division Management",
  robots: { index: false, follow: false },
};

export default async function AdminDivisionsPage() {
  const session = await requireRole(
    ["super_admin", "operations_admin", "security_auditor", "analytics_viewer"],
    "/admin"
  );
  const canEdit = hasAnyAppRole(session.profile.role, ["super_admin", "operations_admin"]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Central Administration</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Division Management
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Configure details, activation status, assigned managers, and compliance notices for all five PKM divisions.
              </p>
            </div>
            <WorkspaceNav mode="staff" />
            <AdminDivisionsClient canEdit={canEdit} />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
