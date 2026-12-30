import * as React from "react";
import Link from "next/link";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { PKMLogo } from "@/components/brand/PKMLogo";
import { NavigationFoundation } from "@/components/navigation/NavigationFoundation";
import { Container } from "./Container";
import { cn } from "@/lib/utils/cn";

export interface HeaderFoundationProps {
  className?: string;
}

/**
 * Sticky Corporate Header Foundation.
 *
 * Keeps the PKM logo lockup crisp, accessible, and properly scaled across
 * desktop, tablet, and small mobile viewports with zero horizontal overflow.
 */
export function HeaderFoundation({ className }: HeaderFoundationProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md transition-colors duration-300",
        className
      )}
    >
      <Container className="flex h-[var(--header-height)] items-center justify-between gap-4">
        <Link
          href="#top"
          aria-label={`${BRAND_CONFIG.companyName} — ${BRAND_CONFIG.tagline}`}
          className="flex min-w-0 shrink-0 items-center gap-3 rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PKMLogo variant="compact" priority className="h-9 w-auto sm:h-10" />
          <span className="hidden border-l border-border pl-3 text-[0.68rem] font-medium tracking-[0.16em] text-muted-foreground uppercase xl:inline-block">
            Phase 1 System
          </span>
        </Link>

        <NavigationFoundation />
      </Container>
    </header>
  );
}
