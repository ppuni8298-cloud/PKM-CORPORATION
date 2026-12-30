"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { PKMLogo } from "@/components/brand/PKMLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { cn } from "@/lib/utils/cn";

export interface NavItem {
  label: string;
  href: string;
}

export const FOUNDATION_NAV_ITEMS: readonly NavItem[] = [
  { label: "Brand", href: "#brand" },
  { label: "Tokens", href: "#tokens" },
  { label: "Divisions", href: "#divisions" },
  { label: "Media", href: "#media" },
  { label: "Components", href: "#components" },
  { label: "Architecture", href: "#architecture" },
] as const;

export interface NavigationFoundationProps {
  items?: readonly NavItem[];
  className?: string;
}

/**
 * Accessible Desktop & Mobile Navigation Foundation.
 *
 * Uses Radix Dialog for the mobile drawer so focus trapping, Escape key
 * closing, backdrop dismissal, and ARIA semantics work out of the box.
 */
export function NavigationFoundation({
  items = FOUNDATION_NAV_ITEMS,
  className,
}: NavigationFoundationProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className={cn("flex items-center gap-3", className)}>
      {/* Desktop Navigation */}
      <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Desktop + Mobile Theme Control */}
      <ThemeToggle variant="menu" />

      {/* Mobile Navigation Drawer Trigger */}
      <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogPrimitive.Trigger asChild>
          <button
            type="button"
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border bg-card text-foreground transition-colors hover:border-border-strong hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </DialogPrimitive.Trigger>

        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-navy-deep/70 backdrop-blur-xs lg:hidden" />
          <DialogPrimitive.Content
            aria-label="Mobile navigation menu"
            className="fixed inset-y-0 right-0 z-50 flex w-[min(22rem,88vw)] flex-col border-l border-border bg-background p-6 text-foreground shadow-[var(--shadow-elevated)] focus:outline-none lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <PKMLogo variant="compact" className="h-9 w-auto" />
              <DialogPrimitive.Close
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>

            <nav aria-label="Mobile section navigation" className="mt-6 flex flex-col gap-1">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-11 items-center rounded-[var(--radius-md)] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto space-y-4 border-t border-border pt-5">
              <div>
                <p className="mb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                  Appearance
                </p>
                <ThemeToggle variant="segmented" className="w-full justify-between" />
              </div>
              <p className="text-xs text-muted-foreground">
                {BRAND_CONFIG.companyName} &bull; {BRAND_CONFIG.tagline}
              </p>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
