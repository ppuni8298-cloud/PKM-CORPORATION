"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowRight, MapPin } from "lucide-react";
import { BRAND_CONFIG, DIVISIONS } from "@/lib/config/brand";
import { BackgroundVideo } from "@/components/media/BackgroundVideo";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { BrandBadge } from "@/components/brand/BrandBadge";
import { DivisionIcon } from "@/components/brand/DivisionBrand";

/**
 * Full-bleed Corporate Hero Section.
 *
 * Built on Phase 1's `BackgroundVideo` component (`lazy={false}` for LCP)
 * with poster-first rendering, ready for approved WebM/MP4 skyline loops
 * dropped into `/public/videos/`.
 */
export function HeroSection() {
  return (
    <section
      id="home"
      aria-label="PKM CORPORATIONS overview"
      className="relative w-full overflow-x-clip bg-navy-deep"
    >
      <BackgroundVideo
        poster="/images/hero-skyline-poster.svg"
        posterAlt="PKM CORPORATIONS modern corporate skyline backdrop"
        overlay="none"
        lazy={false}
        className="min-h-[600px] sm:min-h-[650px] lg:min-h-[700px]"
      >
        {/* Calibrated multi-layer corporate navy / royal blue / gold scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_28%,rgba(36,107,253,0.28),transparent_48%),linear-gradient(105deg,rgba(7,20,38,0.95)_0%,rgba(7,20,38,0.82)_52%,rgba(7,20,38,0.48)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pkm-gold-rule pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
        />

        <Container className="relative z-10 flex min-h-[600px] flex-col justify-between py-14 sm:min-h-[650px] sm:py-20 lg:min-h-[700px] lg:py-24">
          {/* Top eyebrow bar */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-3"
          >
            <BrandBadge tone="navy">{BRAND_CONFIG.tagline}</BrandBadge>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-navy-midnight/60 px-3 py-1 text-xs font-medium text-silver backdrop-blur-xs">
              <MapPin className="h-3.5 w-3.5 text-gold-bright" aria-hidden="true" />
              {BRAND_CONFIG.location}
            </span>
          </motion.div>

          {/* Main hero statement */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="my-12 max-w-3xl space-y-6"
          >
            <h1
              className="font-display font-bold leading-[1.08] tracking-tight text-white"
              style={{ fontSize: "var(--text-hero)" }}
            >
              One Corporate Brand.{" "}
              <span className="text-gold-bright">Five Specialized</span>{" "}
              Business Divisions.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-silver sm:text-lg">
              {BRAND_CONFIG.companyName} delivers structured, accountable
              solutions across technology, events, catering, real estate, and
              fashion &amp; wholesale—built for both individual customers and
              enterprise clients.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Button asChild size="lg" variant="primary">
                <Link href="#divisions">
                  Explore Our Divisions
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-gold/50 bg-gold/10 text-gold-bright hover:border-gold-bright hover:bg-gold/20 hover:text-white"
              >
                <Link href="#contact">Contact Us</Link>
              </Button>
            </div>
          </motion.div>

          {/* Bottom 5-division quick navigation strip */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-white/12 pt-6"
          >
            <p className="mb-3 text-[0.68rem] font-semibold tracking-[0.2em] text-silver/80 uppercase">
              Our Five Official Divisions
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {DIVISIONS.map((division) => (
                <Link
                  key={division.id}
                  href={`#division-${division.id}`}
                  className="group flex items-center justify-between gap-2.5 rounded-[var(--radius-md)] border border-white/10 bg-navy-midnight/60 px-3.5 py-2.5 backdrop-blur-xs transition-all hover:border-gold/45 hover:bg-navy-midnight/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)]"
                      style={{
                        backgroundColor: division.accentSoftToken,
                        color: division.accentToken,
                      }}
                    >
                      <DivisionIcon name={division.iconName} className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate text-xs font-medium text-white">
                      {division.shortName}
                    </span>
                  </span>
                  <ArrowDownRight
                    className="h-3.5 w-3.5 shrink-0 text-silver/60 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-gold-bright"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </motion.div>
        </Container>
      </BackgroundVideo>
    </section>
  );
}
