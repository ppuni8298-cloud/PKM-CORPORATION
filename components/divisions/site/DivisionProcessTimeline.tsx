import * as React from "react";
import type { DivisionConfig } from "@/lib/config/brand";
import type { DivisionProcessStep } from "@/lib/config/division-pages";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export interface DivisionProcessTimelineProps {
  division: DivisionConfig;
  eyebrow: string;
  heading: string;
  description: string;
  steps: readonly DivisionProcessStep[];
}

export function DivisionProcessTimeline({
  division,
  eyebrow,
  heading,
  description,
  steps,
}: DivisionProcessTimelineProps) {
  const colsClass =
    steps.length >= 5
      ? "md:grid-cols-2 lg:grid-cols-5"
      : "md:grid-cols-2 lg:grid-cols-4";

  return (
    <Section id="process" spacing="lg">
      <Container className="space-y-12">
        <div className="max-w-2xl space-y-2.5">
          <p
            className="font-display text-[0.72rem] font-semibold tracking-[0.2em] uppercase"
            style={{ color: division.accentTextToken }}
          >
            {eyebrow}
          </p>
          <h2
            className="font-display font-bold tracking-tight text-foreground"
            style={{ fontSize: "var(--text-h2)" }}
          >
            {heading}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="pkm-gold-rule pointer-events-none absolute inset-x-6 top-6 hidden h-[2px] opacity-40 lg:block"
          />
          <ol className={`grid grid-cols-1 gap-5 ${colsClass}`}>
            {steps.map((step) => (
              <li
                key={step.step}
                className="relative flex flex-col gap-4 rounded-[var(--radius-xl)] border border-border bg-card p-6 shadow-[var(--shadow-subtle)]"
              >
                <span
                  className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-full border bg-navy-midnight font-display text-sm font-bold tracking-wider text-white"
                  style={{ borderColor: division.accentToken }}
                >
                  {step.step}
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-card-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
