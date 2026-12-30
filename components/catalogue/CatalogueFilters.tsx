"use client";

import * as React from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export interface CatalogueFiltersProps {
  resultCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  onReset: () => void;
  searchSlot: React.ReactNode;
  children?: React.ReactNode;
  unitLabel?: string;
}

export function CatalogueFilters({
  resultCount,
  totalCount,
  hasActiveFilters,
  onReset,
  searchSlot,
  children,
  unitLabel = "items",
}: CatalogueFiltersProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  return (
    <div className="space-y-4 rounded-[var(--radius-xl)] border border-border bg-card p-4 shadow-[var(--shadow-subtle)] sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 sm:max-w-md">{searchSlot}</div>

        <div className="flex flex-wrap items-center gap-2.5">
          {children && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMobileFiltersOpen((open) => !open)}
              aria-expanded={mobileFiltersOpen}
              className="md:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              {mobileFiltersOpen ? "Hide Filters" : "Filters"}
            </Button>
          )}

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </Button>
          )}

          <p
            aria-live="polite"
            className="text-xs font-medium text-muted-foreground"
          >
            Showing <strong className="text-foreground">{resultCount}</strong> of{" "}
            {totalCount} {unitLabel}
          </p>
        </div>
      </div>

      {children && (
        <div
          className={cn(
            "border-t border-border pt-4",
            mobileFiltersOpen ? "block" : "hidden md:block"
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}
