import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";

export interface DivisionWhySectionProps {
  division: DivisionConfig;
  heading: string;
  description: string;
  points: readonly { title: string; description: string }[];
}

export function DivisionWhySection({
  division,
  heading,
  description,
  points,
}: DivisionWhySectionProps) {
  return (
    <Section tone="navy" spacing="md" className="overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 85% 20%, color-mix(in srgb, ${division.accentToken} 18%, transparent), transparent 46%)`,
        }}
      />
      <Container className="relative z-10 space-y-10">
        <div className="max-w-2xl space-y-2.5">
          <p className="font-display text-[0.72rem] font-semibold tracking-[0.2em] text-gold-bright uppercase">
            Key Advantages
          </p>
          <h2
            className="font-display font-bold tracking-tight text-white"
            style={{ fontSize: "var(--text-h2)" }}
          >
            {heading}
          </h2>
          <p className="text-base leading-relaxed text-silver">{description}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((point) => (
            <div
              key={point.title}
              className="rounded-[var(--radius-xl)] border border-white/12 bg-navy-midnight/80 p-6"
            >
              <CheckCircle2
                className="h-5 w-5"
                style={{ color: division.accentToken }}
                aria-hidden="true"
              />
              <h3 className="mt-4 font-display text-base font-semibold text-white">
                {point.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-silver">
                {point.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
