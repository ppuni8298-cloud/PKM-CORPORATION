import * as React from "react";
import { ArrowRight } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import { Button } from "@/components/ui/button";

export interface EnquiryCTAProps {
  division: DivisionConfig;
  title: string;
  description: string;
  buttonLabel: string;
  href?: string;
}

export function EnquiryCTA({
  division,
  title,
  description,
  buttonLabel,
  href = "#quotation",
}: EnquiryCTAProps) {
  return (
    <div className="dark relative overflow-hidden rounded-[var(--radius-xl)] border border-gold/25 bg-navy-deep p-6 text-white shadow-[var(--shadow-card)] sm:p-8 [color-scheme:dark]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(circle at 88% 25%, color-mix(in srgb, ${division.accentToken} 24%, transparent), transparent 48%)`,
        }}
      />
      <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl space-y-1.5">
          <p className="font-display text-[0.7rem] font-semibold tracking-[0.18em] text-gold-bright uppercase">
            Direct Quotation &bull; No Online Payment
          </p>
          <h3 className="font-display text-xl font-semibold text-white">
            {title}
          </h3>
          <p className="text-sm leading-relaxed text-silver">{description}</p>
        </div>
        <Button asChild size="lg" variant="primary" className="shrink-0">
          <a href={href}>
            {buttonLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </Button>
      </div>
    </div>
  );
}
