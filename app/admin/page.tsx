import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { ROLE_LABELS, STAFF_ROLES } from "@/lib/auth/roles";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { AdminOverviewClient } from "@/components/phase9/AdminOverviewClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Central Admin Control Centre",
  robots: { index: false, follow: false },
};

export default async function AdminHomePage() {
  const session = await requireRole(STAFF_ROLES, "/account?notice=unauthorized");

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">
                Central Business Control Centre &bull; {ROLE_LABELS[session.profile.role]}
              </p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                PKM CORPORATIONS Overview
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Signed in as {session.profile.fullName}. Live operational metrics across divisions, enquiries, leads, quotations, and governance.
              </p>
            </div>

            <WorkspaceNav mode="staff" />
            <AdminOverviewClient role={session.profile.role} />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
