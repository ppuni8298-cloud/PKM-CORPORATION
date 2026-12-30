"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Award, Compass, Eye, Handshake, Shield, Target } from "lucide-react";
import { BRAND_CONFIG } from "@/lib/config/brand";
import {
  COMPANY_OVERVIEW,
  CORE_VALUES,
  type CoreValue,
} from "@/lib/config/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Card } from "@/components/ui/card";
import { Divider } from "@/components/ui/divider";

function ValueIcon({
  name,
  className,
}: {
  name: CoreValue["iconName"];
  className?: string;
}) {
  switch (name) {
    case "shield":
      return <Shield className={className} aria-hidden="true" />;
    case "award":
      return <Award className={className} aria-hidden="true" />;
    case "compass":
      return <Compass className={className} aria-hidden="true" />;
    case "handshake":
      return <Handshake className={className} aria-hidden="true" />;
  }
}

export function AboutSection() {
  return (
    <Section id="about" spacing="lg">
      <Container className="space-y-14">
        {/* Top split: intro + visual reference identity */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5 lg:col-span-7"
          >
            <p className="pkm-eyebrow">{COMPANY_OVERVIEW.eyebrow}</p>
            <h2
              className="font-display font-bold tracking-tight text-foreground"
              style={{ fontSize: "var(--text-h1)" }}
            >
              {COMPANY_OVERVIEW.headline}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-[1.03rem]">
              {COMPANY_OVERVIEW.intro}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {COMPANY_OVERVIEW.summaryNote}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              {BRAND_CONFIG.audiences.map((audience) => (
                <span
                  key={audience}
                  className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-background-secondary px-3.5 py-1.5 text-xs font-medium text-foreground"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-gold"
                    aria-hidden="true"
                  />
                  {audience}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-border-strong bg-navy-deep shadow-[var(--shadow-card)]">
              <Image
                src={BRAND_CONFIG.referenceImagePath}
                alt="PKM CORPORATIONS official brand visual identity"
                width={1672}
                height={941}
                className="aspect-[16/9] w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="font-display text-xs font-semibold tracking-[0.18em] text-gold-bright uppercase">
                  Parent Corporate Identity
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  {BRAND_CONFIG.companyName} &bull; {BRAND_CONFIG.location}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="pkm-gold-rule absolute inset-x-0 bottom-0 h-[2px]"
              />
            </div>
          </motion.div>
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="relative overflow-hidden p-7 sm:p-8">
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[3px] bg-primary"
            />
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-primary/25 bg-primary/10 text-primary">
                <Eye className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-xl font-semibold text-card-foreground">
                Our Vision
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
              {COMPANY_OVERVIEW.vision}
            </p>
          </Card>

          <Card className="relative overflow-hidden p-7 sm:p-8">
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[3px] bg-gold"
            />
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-gold/35 bg-gold-soft text-gold-foreground">
                <Target className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-xl font-semibold text-card-foreground">
                Our Mission
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
              {COMPANY_OVERVIEW.mission}
            </p>
          </Card>
        </div>

        <Divider variant="gold" label="Core Values" />

        {/* Core Values */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CORE_VALUES.map((value, idx) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.45,
                delay: idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-[var(--radius-lg)] border border-border bg-background-secondary p-6 transition-colors hover:border-border-strong"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-gold/30 bg-gold-soft text-gold-foreground">
                <ValueIcon name={value.iconName} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-semibold text-foreground">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {value.description}
              </p>
            </motion.div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
