import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth/session";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { CustomerSavedItemsClient } from "@/components/phase8/CustomerSavedItemsClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Saved Items",
  robots: { index: false, follow: false },
};

export default async function AccountSavedItemsPage() {
  await requireAuth("/account/saved");

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Customer Portal</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Saved Items
              </h1>
            </div>
            <WorkspaceNav mode="customer" />
            <CustomerSavedItemsClient />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
