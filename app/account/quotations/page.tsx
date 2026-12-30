import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth/session";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { CustomerQuotationsClient } from "@/components/phase7/CustomerPortalClients";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My Quotations", robots: { index: false, follow: false } };

export default async function AccountQuotationsPage() {
  await requireAuth("/account/quotations");
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Customer Account</p>
              <h1 className="font-display text-3xl font-bold text-foreground">My Quotations</h1>
            </div>
            <WorkspaceNav mode="customer" />
            <CustomerQuotationsClient />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
