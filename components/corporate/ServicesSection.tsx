"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getDivisionById, type DivisionId } from "@/lib/config/brand";
import { DIVISION_SERVICES } from "@/lib/config/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { DivisionIcon } from "@/components/brand/DivisionBrand";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

export interface ServicesSectionProps {
  onSelectEnquiryDivision: (divisionId: DivisionId) => void;
}

/**
 * Our Services Section — Organized cleanly by PKM business division.
 */
export function ServicesSection({
  onSelectEnquiryDivision,
}: ServicesSectionProps) {
  const [selectedFilter, setSelectedFilter] = React.useState<"all" | DivisionId>(
    "all"
  );

  const visibleGroups =
    selectedFilter === "all"
      ? DIVISION_SERVICES
      : DIVISION_SERVICES.filter((g) => g.divisionId === selectedFilter);

  const handleEnquire = (divisionId: DivisionId) => {
    onSelectEnquiryDivision(divisionId);
    document
      .getElementById("contact")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <Section id="services" spacing="lg">
      <Container className="space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="pkm-eyebrow">Our Services</p>
          <h2
            className="font-display font-bold tracking-tight text-foreground"
            style={{ fontSize: "var(--text-h1)" }}
          >
            Capabilities Organized by Division
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            Filter by division or browse the complete portfolio below. Every
            service begins with a direct requirement review and a tailored
            quotation—with no online payment barriers.
          </p>
        </div>

        {/* Accessible division filter bar */}
        <div
          role="tablist"
          aria-label="Filter services by division"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedFilter === "all"}
            onClick={() => setSelectedFilter("all")}
            className={cn(
              "inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selectedFilter === "all"
                ? "border-primary bg-primary text-primary-foreground shadow-xs"
                : "border-border bg-card text-muted-foreground hover:border-border-strong hover:text-foreground"
            )}
          >
            All Divisions
          </button>

          {DIVISION_SERVICES.map((group) => {
            const division = getDivisionById(group.divisionId);
            const active = selectedFilter === group.divisionId;
            return (
              <button
                key={group.divisionId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedFilter(group.divisionId)}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-border-strong bg-navy-midnight text-white dark:bg-card-elevated"
                    : "border-border bg-card text-muted-foreground hover:border-border-strong hover:text-foreground"
                )}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: division.accentToken }}
                  aria-hidden="true"
                />
                {division.shortName}
              </button>
            );
          })}
        </div>

        {/* Services list */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedFilter}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {visibleGroups.map((group) => {
              const division = getDivisionById(group.divisionId);
              return (
                <Card
                  key={group.divisionId}
                  className="overflow-hidden border-border"
                >
                  <div className="flex flex-col gap-4 border-b border-border bg-background-secondary p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3.5">
                      <span
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border"
                        style={{
                          backgroundColor: division.accentSoftToken,
                          borderColor: `color-mix(in srgb, ${division.accentToken} 35%, transparent)`,
                          color: division.accentTextToken,
                        }}
                      >
                        <DivisionIcon
                          name={division.iconName}
                          className="h-5 w-5"
                        />
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-semibold text-foreground">
                          {division.name}
                        </h3>
                        <p className="mt-0.5 max-w-2xl text-sm text-muted-foreground">
                          {group.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 shrink-0">
                      <Link
                        href={division.futureHref}
                        className="inline-flex items-center gap-1 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>Visit division</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleEnquire(division.id)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>Enquire now</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
                    {group.services.map((service) => (
                      <div key={service.title} className="p-6">
                        <h4 className="font-display text-base font-semibold text-card-foreground">
                          {service.title}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {service.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </Container>
    </Section>
  );
}
