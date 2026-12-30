import * as React from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Info } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import type { AnyCatalogueRecord } from "@/lib/catalogue/types";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Badge } from "@/components/ui/badge";
import { CatalogueBreadcrumbs } from "./CatalogueBreadcrumbs";
import { CatalogueCard } from "./CatalogueCard";
import { ImageGallery } from "./ImageGallery";
import { QuotationRequestForm } from "./QuotationRequestForm";

export interface CatalogueDetailLayoutProps {
  division: DivisionConfig;
  catalogueHref: string;
  catalogueLabel: string;
  item: AnyCatalogueRecord;
  relatedItems: readonly AnyCatalogueRecord[];
  notice?: {
    title: string;
    body: string;
    tone: "info" | "warning";
  };
  children: React.ReactNode;
}

export function CatalogueDetailLayout({
  division,
  catalogueHref,
  catalogueLabel,
  item,
  relatedItems,
  notice,
  children,
}: CatalogueDetailLayoutProps) {
  return (
    <main className="flex-1">
      <Section spacing="md">
        <Container className="space-y-8">
          <div className="space-y-4">
            <CatalogueBreadcrumbs
              tone="default"
              items={[
                { label: "PKM CORPORATIONS", href: "/" },
                { label: division.name, href: division.futureHref },
                { label: catalogueLabel, href: catalogueHref },
                { label: item.title },
              ]}
            />
            <Link
              href={catalogueHref}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to {catalogueLabel}
            </Link>
          </div>

          {notice && (
            <div
              className={
                notice.tone === "warning"
                  ? "rounded-[var(--radius-lg)] border border-warning/35 bg-warning-soft p-4 text-sm leading-relaxed text-warning-foreground"
                  : "rounded-[var(--radius-lg)] border border-info/30 bg-info-soft p-4 text-sm leading-relaxed text-info-foreground"
              }
            >
              <div className="flex items-start gap-2.5">
                {notice.tone === "warning" ? (
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                ) : (
                  <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                )}
                <div>
                  <p className="font-display font-semibold">{notice.title}</p>
                  <p className="mt-0.5 text-xs sm:text-sm">{notice.body}</p>
                </div>
              </div>
            </div>
          )}

          {/* Top 2-column hero */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <ImageGallery images={item.images} />
            </div>

            <div className="space-y-5 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full border px-3 py-1 font-display text-[0.7rem] font-semibold tracking-wider uppercase"
                  style={{
                    backgroundColor: division.accentSoftToken,
                    borderColor: `color-mix(in srgb, ${division.accentToken} 40%, transparent)`,
                    color: division.accentTextToken,
                  }}
                >
                  {item.category}
                </span>
                {item.isIllustrative && (
                  <Badge variant="warning">Illustrative Example</Badge>
                )}
                {item.kind === "property" && (
                  <Badge variant="warning">
                    {item.verificationStatus === "verified"
                      ? "Verified"
                      : "Unverified / Demo Schema"}
                  </Badge>
                )}
              </div>

              <h1
                className="font-display font-bold tracking-tight text-foreground"
                style={{ fontSize: "var(--text-h1)" }}
              >
                {item.title}
              </h1>

              <p className="text-base leading-relaxed text-muted-foreground">
                {item.description}
              </p>

              <div className="pt-1">
                <a
                  href="#quotation"
                  className="inline-flex h-11 items-center justify-center rounded-[var(--radius-md)] bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Request Quotation / Enquire
                </a>
              </div>
            </div>
          </div>

          {/* Division-specific details slot */}
          {children}

          {/* Embedded pre-filled quotation request */}
          <QuotationRequestForm
            defaultDivision={division.id}
            defaultItemName={item.title}
            defaultItemSlug={item.slug}
            defaultIntent={item.defaultEnquiryIntent}
          />

          {/* Related items */}
          {relatedItems.length > 0 && (
            <div className="space-y-5 border-t border-border pt-10">
              <h2 className="font-display text-xl font-semibold text-foreground">
                Related in {division.name}
              </h2>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {relatedItems.map((rel) => (
                  <CatalogueCard
                    key={rel.slug}
                    item={rel}
                    division={division}
                    href={`${catalogueHref}/${rel.slug}`}
                  />
                ))}
              </div>
            </div>
          )}
        </Container>
      </Section>
    </main>
  );
}
