"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { APPROACH_STEPS } from "@/lib/config/corporate";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

/**
 * Our Approach / How We Work — 4-step structured corporate process.
 */
export function ApproachSection() {
  return (
    <Section id="approach" spacing="lg">
      <Container className="space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="pkm-eyebrow">Our Approach</p>
          <h2
            className="font-display font-bold tracking-tight text-foreground"
            style={{ fontSize: "var(--text-h1)" }}
          >
            How We Work With Clients
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            A clear, disciplined four-stage process designed to keep
            communication transparent from your first enquiry through ongoing
            support.
          </p>
        </div>

        <div className="relative">
          {/* Desktop horizontal connector rail */}
          <div
            aria-hidden="true"
            className="pkm-gold-rule pointer-events-none absolute inset-x-6 top-6 hidden h-[2px] opacity-45 lg:block"
          />

          <ol className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {APPROACH_STEPS.map((item, idx) => (
              <motion.li
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative flex flex-col gap-4 rounded-[var(--radius-xl)] border border-border bg-card p-6 shadow-[var(--shadow-subtle)]"
              >
                <span className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/45 bg-navy-midnight font-display text-sm font-bold tracking-wider text-gold-bright shadow-xs">
                  {item.step}
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-card-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
