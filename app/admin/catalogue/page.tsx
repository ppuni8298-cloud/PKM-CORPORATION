import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { AdminCatalogueClient } from "@/components/phase9/AdminCatalogueClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Catalogue & Property Management",
  robots: { index: false, follow: false },
};

export default async function AdminCataloguePage() {
  const session = await requireRole(
    ["super_admin", "operations_admin", "verification_admin", "security_auditor"],
    "/admin"
  );
  const canCreateAndPublish = hasAnyAppRole(session.profile.role, [
    "super_admin",
    "operations_admin",
  ]);
  const canVerifyProperties = hasAnyAppRole(session.profile.role, [
    "super_admin",
    "verification_admin",
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Central Administration</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Catalogue &amp; Property Management
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage services, products, fashion collections, and real-estate listings with Karnataka RERA verification gates.
              </p>
            </div>
            <WorkspaceNav mode="staff" />
            <AdminCatalogueClient
              canCreateAndPublish={canCreateAndPublish}
              canVerifyProperties={canVerifyProperties}
            />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
