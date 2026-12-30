import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { AdminAuditLogsClient } from "@/components/phase9/AdminAuditLogsClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Immutable Audit Logs",
  robots: { index: false, follow: false },
};

export default async function AdminAuditLogsPage() {
  await requireRole(["super_admin", "security_auditor"], "/admin");

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Security &amp; Governance</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Administrative Audit Logs
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Read-only chronological trail of privileged changes across PKM CORPORATIONS. Records cannot be edited or deleted.
              </p>
            </div>
            <WorkspaceNav mode="staff" />
            <AdminAuditLogsClient />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
