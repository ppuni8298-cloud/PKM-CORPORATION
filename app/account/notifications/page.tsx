import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth/session";
import { isStaffRole } from "@/lib/auth/roles";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { NotificationsClient } from "@/components/phase7/NotificationsClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Notifications", robots: { index: false, follow: false } };

export default async function AccountNotificationsPage() {
  const session = await requireAuth("/account/notifications");
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container size="narrow" className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Updates</p>
              <h1 className="font-display text-3xl font-bold text-foreground">Notifications</h1>
            </div>
            <WorkspaceNav mode={isStaffRole(session.profile.role) ? "staff" : "customer"} />
            <NotificationsClient />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
