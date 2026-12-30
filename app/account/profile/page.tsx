import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth/session";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { AccountProfileClient } from "@/components/auth";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "My Profile & Settings",
  robots: { index: false, follow: false },
};

export default async function AccountProfilePage() {
  const session = await requireAuth("/account/profile");

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container size="narrow" className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Customer Portal</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Profile &amp; Settings
              </h1>
            </div>
            <WorkspaceNav mode="customer" />
            <AccountProfileClient initialProfile={session.profile} />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
