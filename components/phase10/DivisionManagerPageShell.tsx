import { Suspense } from "react";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { LoadingState } from "@/components/ui/states";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { requireDivisionManagerPage } from "@/lib/phase10/auth";
import type { OfficialDivisionSlug } from "@/lib/phase10/divisions";
import { DivisionManagerWorkspace } from "./DivisionManagerWorkspace";

export async function DivisionManagerPageShell({
  slug,
}: {
  slug: OfficialDivisionSlug;
}) {
  const ctx = await requireDivisionManagerPage(slug);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container>
            <Suspense fallback={<LoadingState title="Loading division workspace..." />}>
              <DivisionManagerWorkspace
                config={ctx.config}
                userName={ctx.session.profile.fullName}
                roleLabel={ROLE_LABELS[ctx.session.profile.role]}
                isCentralAdmin={ctx.isCentralAdmin}
                canMutateDivisionData={ctx.canMutateDivisionData}
              />
            </Suspense>
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
