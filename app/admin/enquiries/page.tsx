import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/session";
import { hasAnyAppRole, STAFF_ROLES } from "@/lib/auth/roles";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { StaffEnquiriesClient } from "@/components/phase7/StaffEnquiriesClient";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage Enquiries", robots: { index: false, follow: false } };

export default async function AdminEnquiriesPage() {
  const session = await requireRole(STAFF_ROLES, "/account?notice=unauthorized");
  const isCentral = hasAnyAppRole(session.profile.role, ["super_admin", "operations_admin", "security_auditor"]);

  let defaultSlug = "general";
  if (session.profile.assignedDivisionId) {
    const admin = createSupabaseAdminClient();
    const { data } = admin
      ? await admin.from("divisions").select("slug").eq("id", session.profile.assignedDivisionId).maybeSingle()
      : { data: null };
    if (data?.slug) defaultSlug = data.slug;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div>
              <p className="pkm-eyebrow">Internal Workspace</p>
              <h1 className="font-display text-3xl font-bold text-foreground">Enquiry Management</h1>
            </div>
            <WorkspaceNav mode="staff" />
            <StaffEnquiriesClient isCentralAdmin={isCentral} defaultDivisionSlug={defaultSlug} />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
