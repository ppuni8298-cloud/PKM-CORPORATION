import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import type { DivisionFeatureCard } from "@/lib/config/division-pages";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Card } from "@/components/ui/card";

export interface DivisionFeatureSectionProps {
  id?: string;
  tone?: "default" | "secondary";
  division: DivisionConfig;
  eyebrow: string;
  heading: string;
  description: string;
  items: readonly DivisionFeatureCard[];
}

export function DivisionFeatureSection({
  id,
  tone = "default",
  division,
  eyebrow,
  heading,
  description,
  items,
}: DivisionFeatureSectionProps) {
  const gridCols =
    items.length === 2
      ? "md:grid-cols-2"
      : items.length === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "md:grid-cols-3";

  return (
    <Section id={id} tone={tone} spacing="md">
      <Container className="space-y-10">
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

        <div className={`grid grid-cols-1 gap-6 ${gridCols}`}>
          {items.map((item) => (
            <Card key={item.title} className="relative overflow-hidden p-6 sm:p-7">
              <div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-[3px]"
                style={{ backgroundColor: division.accentToken }}
              />
              {item.eyebrow && (
                <p
                  className="text-[0.68rem] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: division.accentTextToken }}
                >
                  {item.eyebrow}
                </p>
              )}
              <h3 className="mt-1.5 font-display text-lg font-semibold text-card-foreground">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
              {item.points && item.points.length > 0 && (
                <ul className="mt-4 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        style={{ color: division.accentTextToken }}
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </div>
      </Container>
    </Section>
  );
}
