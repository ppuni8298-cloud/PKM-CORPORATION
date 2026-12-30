import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { CorporateFooter, CorporateHeader } from "@/components/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy overview for the ${BRAND_CONFIG.companyName} corporate website.`,
};

export default function PrivacyPage() {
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
                Privacy Policy
              </h1>
              <p className="text-sm text-muted-foreground">
                Current Status: Pre-launch Corporate Website (Phase 2)
              </p>
            </div>

            <Card className="space-y-6 p-6 sm:p-8 text-sm leading-relaxed text-muted-foreground">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  1. Enquiry Form Preview Behaviour
                </h2>
                <p>
                  During the current pre-launch build, the enquiry form on the{" "}
                  {BRAND_CONFIG.companyName} website validates input solely in
                  your browser and displays a local preview confirmation. No
                  submitted form entries are transmitted to a live backend
                  database or third-party mail service.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  2. Local Theme Preference
                </h2>
                <p>
                  Selecting Light, Dark, or System appearance stores a single
                  non-personal preference key (
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                    pkm-theme
                  </code>
                  ) in your browser&apos;s local storage so your chosen theme
                  persists across visits.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  3. No Payment Data Collection
                </h2>
                <p>
                  {BRAND_CONFIG.companyName} does not collect card details, UPI
                  credentials, bank account numbers, or online payments anywhere
                  on this website.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  4. Future Policy Updates
                </h2>
                <p>
                  This notice will be updated with finalized legal contact
                  details and data-handling terms prior to live backend
                  integration and public launch.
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
