"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import { DIVISION_CATALOGUE_ROUTES } from "@/lib/catalogue/types";
import type { DivisionServiceItem } from "@/lib/config/division-pages";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export interface DivisionServicesGridProps {
  division: DivisionConfig;
  eyebrow: string;
  heading: string;
  description: string;
  services: readonly DivisionServiceItem[];
}

export function DivisionServicesGrid({
  division,
  eyebrow,
  heading,
  description,
  services,
}: DivisionServicesGridProps) {
  return (
    <Section id="services" tone="secondary" spacing="lg">
      <Container className="space-y-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <p
              className="font-display text-[0.72rem] font-semibold tracking-[0.2em] uppercase"
              style={{ color: division.accentTextToken }}
            >
              {eyebrow}
            </p>
            <h2
              className="font-display font-bold tracking-tight text-foreground"
              style={{ fontSize: "var(--text-h1)" }}
            >
              {heading}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={DIVISION_CATALOGUE_ROUTES[division.id]}
              className="inline-flex w-fit items-center gap-1.5 rounded-[var(--radius-md)] border border-border-strong bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>
                {division.id === "realty"
                  ? "Browse Properties"
                  : "Browse Full Catalogue"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#enquiry"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Request quotation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, idx) => (
            <motion.article
              key={service.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.42,
                delay: (idx % 3) * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-card p-6 shadow-[var(--shadow-subtle)] transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-card)]"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px] opacity-80"
                style={{ backgroundColor: division.accentToken }}
              />
              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-xs text-muted-foreground">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                {service.tag && (
                  <span
                    className="rounded-full border px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-wider uppercase"
                    style={{
                      backgroundColor: division.accentSoftToken,
                      borderColor: `color-mix(in srgb, ${division.accentToken} 35%, transparent)`,
                      color: division.accentTextToken,
                    }}
                  >
                    {service.tag}
                  </span>
                )}
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-card-foreground">
                {service.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {service.description}
              </p>
            </motion.article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
