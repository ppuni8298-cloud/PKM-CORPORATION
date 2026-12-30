import * as React from "react";
import { CheckCircle2 } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import { Card } from "@/components/ui/card";

export interface FeatureListProps {
  title: string;
  items: readonly string[];
  division: DivisionConfig;
  columns?: 1 | 2;
}

export function FeatureList({
  title,
  items,
  division,
  columns = 1,
}: FeatureListProps) {
  return (
    <Card className="p-6">
      <h2 className="font-display text-base font-semibold text-card-foreground">
        {title}
      </h2>
      <ul
        className={`mt-4 grid gap-2.5 text-sm text-muted-foreground ${
          columns === 2 ? "sm:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: division.accentTextToken }}
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
