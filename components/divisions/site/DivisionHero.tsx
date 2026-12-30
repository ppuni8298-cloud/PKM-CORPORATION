"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import type { DivisionPageContent } from "@/lib/config/division-pages";
import { BackgroundVideo } from "@/components/media/BackgroundVideo";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { DivisionIcon } from "@/components/brand/DivisionBrand";
import { DivisionBreadcrumbs } from "./DivisionBreadcrumbs";

export interface DivisionHeroProps {
  division: DivisionConfig;
  content: DivisionPageContent;
}

export function DivisionHero({ division, content }: DivisionHeroProps) {
  return (
    <section
      aria-label={`${division.name} hero`}
      className="relative w-full overflow-x-clip bg-navy-deep"
    >
      <BackgroundVideo
        poster={division.posterPath}
        posterAlt={`${division.name} visual backdrop`}
        overlay="none"
        lazy={false}
        className="min-h-[480px] sm:min-h-[540px] lg:min-h-[580px]"
      >
        {/* Parent navy scrim + division-specific ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `${content.heroGlowCss}, linear-gradient(108deg, rgba(7,20,38,0.95) 0%, rgba(7,20,38,0.82) 55%, rgba(7,20,38,0.52) 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${division.accentToken} 35%, #F4C76B 65%, transparent 100%)`,
          }}
        />

        <Container className="relative z-10 flex min-h-[480px] flex-col justify-between py-12 sm:min-h-[540px] sm:py-16 lg:min-h-[580px] lg:py-20">
          <DivisionBreadcrumbs
            items={[
              { label: "PKM CORPORATIONS", href: "/" },
              { label: "Divisions", href: "/#divisions" },
              { label: division.name },
            ]}
          />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="my-10 max-w-3xl space-y-5"
          >
            <span
              className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-display text-[0.7rem] font-semibold tracking-[0.16em] uppercase backdrop-blur-xs"
              style={{
                backgroundColor: "rgba(7, 20, 38, 0.72)",
                borderColor: `color-mix(in srgb, ${division.accentToken} 55%, transparent)`,
                color: division.accentToken,
              }}
            >
              <DivisionIcon name={division.iconName} className="h-3.5 w-3.5" />
              {content.heroEyebrow}
            </span>

            <h1
              className="font-display font-bold leading-[1.09] tracking-tight text-white"
              style={{ fontSize: "var(--text-hero)" }}
            >
              {content.heroHeadline}{" "}
              <span style={{ color: division.accentToken }}>
                {content.heroHighlight}
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-silver sm:text-lg">
              {content.heroDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Button asChild size="lg" variant="primary">
                <a href={content.primaryCtaHref}>
                  {content.primaryCtaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-gold/50 bg-gold/10 text-gold-bright hover:border-gold-bright hover:bg-gold/20 hover:text-white"
              >
                <a href={content.secondaryCtaHref}>{content.secondaryCtaLabel}</a>
              </Button>
            </div>
          </motion.div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-5 text-xs text-silver/85">
            <span>A division of PKM CORPORATIONS &bull; ONE BRAND. MULTIPLE SOLUTIONS.</span>
            <span>Bengaluru, Karnataka, India</span>
          </div>
        </Container>
      </BackgroundVideo>
    </section>
  );
}
