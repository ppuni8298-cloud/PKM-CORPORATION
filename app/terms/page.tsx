import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms of use for the ${BRAND_CONFIG.companyName} corporate website.`,
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader basePath="/" />
      <main className="flex-1">
        <Section spacing="md">
          <Container size="narrow" className="space-y-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>

            <div className="space-y-2">
              <p className="pkm-eyebrow">Legal Notice</p>
              <h1
                className="font-display font-bold text-foreground"
                style={{ fontSize: "var(--text-h1)" }}
              >
                Terms of Use
              </h1>
              <p className="text-sm text-muted-foreground">
                Current Status: Pre-launch Corporate Website (Phase 2)
              </p>
            </div>

            <Card className="space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-muted-foreground">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  1. Informational Scope
                </h2>
                <p>
                  This website presents general corporate information regarding{" "}
                  {BRAND_CONFIG.companyName} and its five divisions: PKM
                  Technologies, PKM Events, PKM Catering, PKM Realty, and PKM
                  Fashion &amp; Wholesale. Specific service availability,
                  timelines, and quotations are confirmed directly during client
                  consultation.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  2. Direct Quotation Model
                </h2>
                <p>
                  All business engagements operate through direct contact,
                  enquiry review, and formal quotation. This website does not
                  offer online checkout, shopping carts, or electronic payment
                  processing.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  3. Brand &amp; Content Notice
                </h2>
                <p>
                  The {BRAND_CONFIG.companyName} name, branding, division
                  identities, and site content belong to{" "}
                  {BRAND_CONFIG.copyrightHolder}. Some architectural visuals in
                  this pre-launch build serve as temporary placeholders awaiting
                  final approved corporate media.
                </p>
              </section>
            </Card>
          </Container>
        </Section>
      </main>
      <CorporateFooter basePath="/" />
    </div>
  );
}
