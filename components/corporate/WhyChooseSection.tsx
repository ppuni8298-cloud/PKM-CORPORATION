"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  CheckCircle2,
  Layers,
  Users,
  Workflow,
} from "lucide-react";
import {
  WHY_CHOOSE_PKM,
  type WhyChooseItem,
} from "@/lib/config/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

function PillarIcon({
  name,
  className,
}: {
  name: WhyChooseItem["iconName"];
  className?: string;
}) {
  switch (name) {
    case "layers":
      return <Layers className={className} aria-hidden="true" />;
    case "users":
      return <Users className={className} aria-hidden="true" />;
    case "briefcase":
      return <Briefcase className={className} aria-hidden="true" />;
    case "check-circle":
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case "workflow":
      return <Workflow className={className} aria-hidden="true" />;
  }
}

/**
 * Why Choose PKM Section — Locked Midnight Navy Executive Band.
 *
 * Uses an asymmetric 2 + 3 architectural grid to present the five pillars
 * cleanly with no fabricated statistics or testimonials.
 */
export function WhyChooseSection() {
  const featured = WHY_CHOOSE_PKM.filter((item) => item.featured);
  const standard = WHY_CHOOSE_PKM.filter((item) => !item.featured);

  return (
    <Section id="why-pkm" tone="navy" spacing="lg" className="overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(36,107,253,0.16),transparent_45%),radial-gradient(circle_at_85%_80%,rgba(215,173,99,0.14),transparent_42%)]"
      />
      <div
        aria-hidden="true"
        className="pkm-gold-rule pointer-events-none absolute inset-x-0 top-0 h-[1px] opacity-60"
      />

      <Container className="relative z-10 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="font-display text-[0.72rem] font-semibold tracking-[0.2em] text-gold-bright uppercase">
            Why Choose PKM
          </p>
          <h2
            className="font-display font-bold tracking-tight text-white"
            style={{ fontSize: "var(--text-h1)" }}
          >
            Built for Dependable Multi-Division Execution
          </h2>
          <p className="text-base leading-relaxed text-silver">
            Customers choose PKM CORPORATIONS for the simplicity of one
            accountable parent brand backed by focused domain teams.
          </p>
        </div>

        {/* Top featured row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {featured.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.48,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-[var(--radius-xl)] border border-gold/30 bg-navy-midnight/85 p-7 shadow-[var(--shadow-card)] sm:p-8"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] border border-gold/40 bg-gold/15 text-gold-bright">
                <PillarIcon name={item.iconName} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-silver sm:text-[0.95rem]">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Bottom 3-column supporting row */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {standard.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.45,
                delay: 0.08 + idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-[var(--radius-xl)] border border-white/12 bg-slate-deep/75 p-6 transition-colors hover:border-gold/35"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-primary/40 bg-primary/15 text-blue-300">
                <PillarIcon name={item.iconName} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-silver">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
