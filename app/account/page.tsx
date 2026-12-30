import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { requireAuth } from "@/lib/auth/session";
import { isStaffRole } from "@/lib/auth/roles";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import { WorkspaceNav } from "@/components/phase7/WorkspaceNav";
import { CustomerDashboardClient } from "@/components/phase8/CustomerDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Dashboard",
  description: "Your unified PKM CORPORATIONS customer dashboard.",
  robots: { index: false, follow: false },
};

export default async function AccountDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const session = await requireAuth("/account");
  const { notice } = await searchParams;
  const staff = isStaffRole(session.profile.role);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Home
              </Link>
              {staff && (
                <Button asChild size="sm" variant="outline">
                  <Link href="/admin">Open Staff Workspace</Link>
                </Button>
              )}
            </div>

            <div>
              <p className="pkm-eyebrow">Customer Portal</p>
              <h1
                className="font-display font-bold text-foreground"
                style={{ fontSize: "var(--text-h1)" }}
              >
                Customer Dashboard
              </h1>
            </div>

            {notice === "unauthorized" && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-4 text-xs text-warning-foreground"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  You do not have permission to access that restricted staff route.
                </span>
              </div>
            )}

            <WorkspaceNav mode="customer" />
            <CustomerDashboardClient profile={session.profile} />
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
