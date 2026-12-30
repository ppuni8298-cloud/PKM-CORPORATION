import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { AdminUserDetailClient } from "@/components/phase9/AdminUserDetailClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "User Account Details",
  robots: { index: false, follow: false },
};

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole(
    ["super_admin", "operations_admin", "security_auditor"],
    "/admin"
  );
  const { id } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">User &amp; Access Governance</p>
              <h1 className="font-display text-3xl font-bold text-foreground">
                Account Profile &amp; Permissions
              </h1>
            </div>
            <WorkspaceNav mode="staff" />
            <AdminUserDetailClient
              userId={id}
              currentAdminId={session.user.id}
              isSuperAdmin={session.profile.role === "super_admin"}
            />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
