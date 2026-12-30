import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { AdminSettingsClient } from "@/components/phase9/AdminSettingsClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Company Settings",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  const session = await requireRole(
    ["super_admin", "operations_admin", "security_auditor"],
    "/admin"
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Central Administration</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Company Settings
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage official corporate display information, tagline, headquarters, and public enquiry preferences.
              </p>
            </div>
            <WorkspaceNav mode="staff" />
            <AdminSettingsClient isSuperAdmin={session.profile.role === "super_admin"} />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
