import * as React from "react";
import { AlertCircle, Info } from "lucide-react";
import { getDivisionById } from "@/lib/config/brand";
import type { DivisionPageContent } from "@/lib/config/division-pages";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { DivisionHeader } from "./DivisionHeader";
import { DivisionHero } from "./DivisionHero";
import { DivisionServicesGrid } from "./DivisionServicesGrid";
import { DivisionFeatureSection } from "./DivisionFeatureSection";
import { DivisionGallery } from "./DivisionGallery";
import { DivisionProcessTimeline } from "./DivisionProcessTimeline";
import { DivisionWhySection } from "./DivisionWhySection";
import { DivisionEnquirySection } from "./DivisionEnquirySection";
import { DivisionFooter } from "./DivisionFooter";

export interface DivisionPageViewProps {
  content: DivisionPageContent;
}

/**
 * Reusable Full Division Website Shell.
 *
 * Keeps all five official PKM division sites cohesive, DRY, theme-aware,
 * responsive, and governed by the parent navy-and-gold identity.
 */
export function DivisionPageView({ content }: DivisionPageViewProps) {
  const division = getDivisionById(content.id);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <DivisionHeader division={division} />

      <main className="flex-1">
        <DivisionHero division={division} content={content} />

        {/* Introduction */}
        <Section id="overview" spacing="md">
          <Container className="space-y-6">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="space-y-2.5 lg:col-span-5">
                <p
                  className="font-display text-[0.72rem] font-semibold tracking-[0.2em] uppercase"
                  style={{ color: division.accentTextToken }}
                >
                  {content.introEyebrow}
                </p>
                <h2
                  className="font-display font-bold tracking-tight text-foreground"
                  style={{ fontSize: "var(--text-h2)" }}
                >
                  {content.introHeading}
                </h2>
              </div>
              <div className="space-y-4 text-base leading-relaxed text-muted-foreground lg:col-span-7">
                {content.introBody.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </div>

            {content.notice && (
              <div
                className={
                  content.notice.tone === "warning"
                    ? "rounded-[var(--radius-lg)] border border-warning/35 bg-warning-soft p-5 text-sm leading-relaxed text-warning-foreground"
                    : "rounded-[var(--radius-lg)] border border-info/30 bg-info-soft p-5 text-sm leading-relaxed text-info-foreground"
                }
              >
                <div className="flex items-start gap-3">
                  {content.notice.tone === "warning" ? (
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  )}
                  <div>
                    <p className="font-display font-semibold">{content.notice.title}</p>
                    <p className="mt-1 text-xs leading-relaxed sm:text-sm">
                      {content.notice.body}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </Container>
        </Section>

        <DivisionServicesGrid
          division={division}
          eyebrow={content.servicesEyebrow}
          heading={content.servicesHeading}
          description={content.servicesDescription}
          services={content.services}
        />

        <DivisionFeatureSection
          id="collections"
          division={division}
          eyebrow={content.featureSectionEyebrow}
          heading={content.featureSectionHeading}
          description={content.featureSectionDescription}
          items={content.features}
        />

        {content.secondaryFeatureBand && (
          <DivisionFeatureSection
            tone="secondary"
            division={division}
            eyebrow={content.secondaryFeatureBand.eyebrow}
            heading={content.secondaryFeatureBand.heading}
            description={content.secondaryFeatureBand.description}
            items={content.secondaryFeatureBand.items}
          />
        )}

        <DivisionGallery
          division={division}
          eyebrow={content.galleryEyebrow}
          heading={content.galleryHeading}
          description={content.galleryDescription}
          items={content.gallery}
        />

        <DivisionProcessTimeline
          division={division}
          eyebrow={content.processEyebrow}
          heading={content.processHeading}
          description={content.processDescription}
          steps={content.process}
        />

        <DivisionWhySection
          division={division}
          heading={content.whyHeading}
          description={content.whyDescription}
          points={content.whyPoints}
        />

        <DivisionEnquirySection
          division={division}
          heading={content.enquiryHeading}
          description={content.enquiryDescription}
          placeholder={content.enquiryMessagePlaceholder}
          relatedDivisions={content.relatedDivisions}
        />
      </main>

      <DivisionFooter division={division} />
    </div>
  );
}
