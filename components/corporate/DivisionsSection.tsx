"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { DIVISIONS, type DivisionId } from "@/lib/config/brand";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { DivisionIcon } from "@/components/brand/DivisionBrand";
import { Button } from "@/components/ui/button";

export interface DivisionsSectionProps {
  onSelectEnquiryDivision: (divisionId: DivisionId) => void;
}

/**
 * Five Business Divisions Section.
 *
 * Presents each official PKM division with distinct poster imagery,
 * description, core capabilities, and an interactive "Explore Division"
 * overview modal leading seamlessly to the enquiry section.
 */
export function DivisionsSection({
  onSelectEnquiryDivision,
}: DivisionsSectionProps) {
  const handleEnquire = (divisionId: DivisionId) => {
    onSelectEnquiryDivision(divisionId);
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <Section id="divisions" tone="secondary" spacing="lg">
      <Container className="space-y-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="pkm-eyebrow">Our Business Divisions</p>
            <h2
              className="font-display font-bold tracking-tight text-foreground"
              style={{ fontSize: "var(--text-h1)" }}
            >
              Five Specialized Divisions, One Corporate Standard
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              Explore each division below to understand its core capabilities
              and initiate a direct requirement discussion or formal quotation.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="w-fit">
            <a href="#services">View Full Service Matrix</a>
          </Button>
        </div>

        {/* 5-card architectural layout: 3 on first row, 2 wide balanced cards on second row at lg+ */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
          {DIVISIONS.map((division, index) => {
            const isBottomPair = index >= 3;
            return (
              <motion.article
                key={division.id}
                id={`division-${division.id}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.48,
                  delay: (index % 3) * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-[var(--radius-xl)] border border-border bg-card shadow-[var(--shadow-subtle)] transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-card)] ${
                  isBottomPair ? "lg:col-span-3" : "lg:col-span-2"
                }`}
              >
                <div
                  className="h-[3px] w-full shrink-0"
                  style={{ backgroundColor: division.accentToken }}
                  aria-hidden="true"
                />

                <div
                  className={`relative w-full overflow-hidden bg-navy-deep ${
                    isBottomPair ? "aspect-[16/8]" : "aspect-[16/10]"
                  }`}
                >
                  <Image
                    src={division.posterPath}
                    alt={`${division.name} corporate visual backdrop`}
                    width={1200}
                    height={675}
                    loading="lazy"
                    unoptimized
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/25 to-transparent"
                  />
                  <span
                    className="absolute bottom-3.5 left-4 inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border backdrop-blur-xs"
                    style={{
                      backgroundColor: "rgba(7, 20, 38, 0.78)",
                      borderColor: `color-mix(in srgb, ${division.accentToken} 55%, transparent)`,
                      color: division.accentToken,
                    }}
                  >
                    <DivisionIcon name={division.iconName} className="h-5 w-5" />
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <p
                    className="text-[0.68rem] font-semibold tracking-[0.16em] uppercase"
                    style={{ color: division.accentTextToken }}
                  >
                    {division.category}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-card-foreground">
                    {division.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {division.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
                    {division.capabilities.map((capability) => (
                      <li key={capability} className="flex items-start gap-2.5">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: division.accentToken }}
                          aria-hidden="true"
                        />
                        <span>{capability}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="group/btn"
                    >
                      <Link href={division.futureHref}>
                        Explore Division
                        <ArrowUpRight
                          className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </Button>
                    <button
                      type="button"
                      onClick={() => handleEnquire(division.id)}
                      className="text-xs font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Request quotation
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
