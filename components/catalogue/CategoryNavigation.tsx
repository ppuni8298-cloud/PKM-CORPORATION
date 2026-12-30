"use client";

import * as React from "react";
import type { CatalogueCategory } from "@/lib/catalogue/types";
import { cn } from "@/lib/utils/cn";

export interface CategoryNavigationProps {
  categories: readonly CatalogueCategory[];
  activeCategory: string;
  onSelect: (categoryId: string) => void;
  counts?: Record<string, number>;
  label?: string;
}

export function CategoryNavigation({
  categories,
  activeCategory,
  onSelect,
  counts,
  label = "Browse by category",
}: CategoryNavigationProps) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]"
    >
      {categories.map((cat) => {
        const active = activeCategory === cat.id;
        const count = counts?.[cat.id];
        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(cat.id)}
            className={cn(
              "inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
              active
                ? "border-primary bg-primary text-primary-foreground shadow-xs"
                : "border-border bg-card text-muted-foreground hover:border-border-strong hover:text-foreground"
            )}
          >
            <span>{cat.label}</span>
            {typeof count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[0.65rem] font-semibold",
                  active
                    ? "bg-white/20 text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
