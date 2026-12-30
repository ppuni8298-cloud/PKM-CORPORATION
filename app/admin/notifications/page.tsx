import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { STAFF_ROLES } from "@/lib/auth/roles";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { NotificationsClient } from "@/components/phase7/NotificationsClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Admin Notifications",
  robots: { index: false, follow: false },
};

export default async function AdminNotificationsPage() {
  await requireRole(STAFF_ROLES, "/account?notice=unauthorized");

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Internal Workspace</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                System &amp; Operations Notifications
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Real-time in-app alerts for incoming enquiries, lead assignments, and quotation workflows.
              </p>
            </div>
            <WorkspaceNav mode="staff" />
            <NotificationsClient />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
