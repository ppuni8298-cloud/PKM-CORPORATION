import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { STAFF_ROLES } from "@/lib/auth/roles";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { StaffQuotationDetailClient } from "@/components/phase7/StaffQuotationDetailClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Quotation Detail", robots: { index: false, follow: false } };

export default async function AdminQuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(STAFF_ROLES, "/account?notice=unauthorized");
  const { id } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container size="narrow" className="space-y-6">
            <Link href="/admin/quotations" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Quotations
            </Link>
            <WorkspaceNav mode="staff" />
            <StaffQuotationDetailClient quotationId={id} />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
