import * as React from "react";
import {
  Building2,
  Cpu,
  Shirt,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { getDivisionById, type DivisionConfig, type DivisionId } from "@/lib/config/brand";
import { cn } from "@/lib/utils/cn";

export function DivisionIcon({
  name,
  className,
}: {
  name: DivisionConfig["iconName"];
  className?: string;
}) {
  switch (name) {
    case "cpu":
      return <Cpu className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "utensils-crossed":
      return <UtensilsCrossed className={className} aria-hidden="true" />;
    case "building-2":
      return <Building2 className={className} aria-hidden="true" />;
    case "shirt":
      return <Shirt className={className} aria-hidden="true" />;
  }
}

export interface DivisionBrandProps {
  divisionId: DivisionId;
  showCategory?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Displays a division's unified secondary brand lockup while preserving
 * the dominant PKM parent typography and card geometry.
 */
export function DivisionBrand({
  divisionId,
  showCategory = false,
  compact = false,
  className,
}: DivisionBrandProps) {
  const division = getDivisionById(divisionId);

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-[var(--radius-md)] border",
          compact ? "h-9 w-9" : "h-11 w-11"
        )}
        style={{
          backgroundColor: division.accentSoftToken,
          borderColor: `color-mix(in srgb, ${division.accentToken} 35%, transparent)`,
          color: division.accentTextToken,
        }}
      >
        <DivisionIcon
          name={division.iconName}
          className={compact ? "h-4 w-4" : "h-5 w-5"}
        />
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block font-display font-semibold tracking-tight text-foreground",
            compact ? "text-sm" : "text-base"
          )}
        >
          {division.name}
        </span>
        {showCategory && (
          <span className="block truncate text-xs text-muted-foreground">
            {division.category}
          </span>
        )}
      </span>
    </div>
  );
}
