import * as React from "react";
import { AlertCircle, Info } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import { BackgroundVideo } from "@/components/media/BackgroundVideo";
import { Container } from "@/components/layout/Container";
import { CatalogueBreadcrumbs } from "./CatalogueBreadcrumbs";

export interface CatalogueHeroProps {
  division: DivisionConfig;
  breadcrumbLabel: string;
  eyebrow: string;
  headline: string;
  description: string;
  notice?: {
    title: string;
    body: string;
    tone: "info" | "warning";
  };
}

export function CatalogueHero({
  division,
  breadcrumbLabel,
  eyebrow,
  headline,
  description,
  notice,
}: CatalogueHeroProps) {
  return (
    <section className="relative w-full overflow-x-clip bg-navy-deep">
      <BackgroundVideo
        poster={division.posterPath}
        posterAlt={`${division.name} catalogue backdrop`}
        overlay="none"
        lazy={false}
        className="min-h-[300px] sm:min-h-[340px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 80% 25%, color-mix(in srgb, ${division.accentToken} 22%, transparent), transparent 48%), linear-gradient(108deg, rgba(7,20,38,0.96) 0%, rgba(7,20,38,0.86) 60%, rgba(7,20,38,0.6) 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${division.accentToken} 35%, #F4C76B 65%, transparent 100%)`,
          }}
        />
        <Container className="relative z-10 flex min-h-[300px] flex-col justify-between gap-6 py-10 sm:min-h-[340px] sm:py-12">
          <CatalogueBreadcrumbs
            items={[
              { label: "PKM CORPORATIONS", href: "/" },
              { label: division.name, href: division.futureHref },
              { label: breadcrumbLabel },
            ]}
          />
          <div className="max-w-3xl space-y-3">
            <p
              className="font-display text-[0.72rem] font-semibold tracking-[0.2em] uppercase"
              style={{ color: division.accentToken }}
            >
              {eyebrow}
            </p>
            <h1
              className="font-display font-bold tracking-tight text-white"
              style={{ fontSize: "var(--text-h1)" }}
            >
              {headline}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-silver sm:text-base">
              {description}
            </p>
          </div>
          {notice && (
            <div className="max-w-3xl rounded-[var(--radius-md)] border border-white/15 bg-navy-midnight/80 px-4 py-3 text-xs leading-relaxed text-silver backdrop-blur-xs">
              <div className="flex items-start gap-2.5">
                {notice.tone === "warning" ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold-bright" aria-hidden="true" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-bright" aria-hidden="true" />
                )}
                <p>
                  <strong className="text-white">{notice.title}:</strong>{" "}
                  {notice.body}
                </p>
              </div>
            </div>
          )}
        </Container>
      </BackgroundVideo>
    </section>
  );
}
