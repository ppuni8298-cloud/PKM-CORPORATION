import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth/session";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { CustomerDocumentsClient } from "@/components/phase8/CustomerDocumentsClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "My Documents",
  robots: { index: false, follow: false },
};

export default async function AccountDocumentsPage() {
  await requireAuth("/account/documents");

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Customer Portal</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Private Documents
              </h1>
            </div>
            <WorkspaceNav mode="customer" />
            <CustomerDocumentsClient />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
