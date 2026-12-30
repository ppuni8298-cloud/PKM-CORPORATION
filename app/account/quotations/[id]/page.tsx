import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAuth } from "@/lib/auth/session";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { CustomerQuotationDetailClient } from "@/components/phase7/CustomerPortalClients";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Quotation Preview", robots: { index: false, follow: false } };

export default async function AccountQuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAuth("/account/quotations");
  const { id } = await params;
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container size="narrow" className="space-y-6">
            <Link href="/account/quotations" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to My Quotations
            </Link>
            <WorkspaceNav mode="customer" />
            <CustomerQuotationDetailClient quotationId={id} />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
