"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X, ArrowRight, ChevronDown } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { BRAND_CONFIG, DIVISIONS } from "@/lib/config/brand";
import { CORPORATE_NAV_ITEMS } from "@/lib/config/corporate";
import { PKMLogo } from "@/components/brand/PKMLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { HeaderAccountMenu } from "@/components/auth/HeaderAccountMenu";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";
import { cn } from "@/lib/utils/cn";

export interface CorporateHeaderProps {
  /** Prefix section anchors with `/` when rendered on subpages (e.g. /privacy). */
  basePath?: "" | "/";
}

/**
 * Official Public Corporate Header for PKM CORPORATIONS.
 *
 * Includes existing PKM logo, 6 primary links (Home, About, Divisions,
 * Services, Why PKM, Contact), working dark/light theme toggle, accessible
 * Radix mobile drawer, and prominent Contact Us CTA.
 */
export function CorporateHeader({ basePath = "" }: CorporateHeaderProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const resolveHref = (href: string) =>
    href.startsWith("#") ? `${basePath}${href}` : href;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-all duration-300",
        scrolled
          ? "border-border bg-background/95 shadow-[var(--shadow-subtle)] backdrop-blur-md"
          : "border-border/60 bg-background/85 backdrop-blur-sm"
      )}
    >
      <Container className="flex h-[var(--header-height)] items-center justify-between gap-4">
        <Link
          href={resolveHref("#home")}
          aria-label={`${BRAND_CONFIG.companyName} — ${BRAND_CONFIG.tagline}`}
          className="flex min-w-0 shrink-0 items-center rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PKMLogo variant="compact" priority className="h-9 w-auto sm:h-10" />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {CORPORATE_NAV_ITEMS.map((item) =>
            item.label === "Divisions" ? (
              <Dropdown key={item.href}>
                <DropdownTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>Divisions</span>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </DropdownTrigger>
                <DropdownContent align="start" className="min-w-[15.5rem]">
                  <DropdownLabel>Five Business Divisions</DropdownLabel>
                  <DropdownSeparator />
                  {DIVISIONS.map((division) => (
                    <DropdownItem key={division.id} asChild>
                      <Link
                        href={division.futureHref}
                        className="flex items-center gap-2.5"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: division.accentToken }}
                          aria-hidden="true"
                        />
                        <span>{division.name}</span>
                      </Link>
                    </DropdownItem>
                  ))}
                  <DropdownSeparator />
                  <DropdownItem asChild>
                    <Link
                      href={resolveHref("#divisions")}
                      className="text-muted-foreground"
                    >
                      All Divisions Overview
                    </Link>
                  </DropdownItem>
                </DropdownContent>
              </Dropdown>
            ) : (
              <Link
                key={item.href}
                href={resolveHref(item.href)}
                className="rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <HeaderAccountMenu />
          <ThemeToggle variant="menu" />

          <Button
            asChild
            size="sm"
            variant="primary"
            className="hidden sm:inline-flex"
          >
            <Link href={resolveHref("#contact")}>
              Contact Us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>

          {/* Accessible Mobile Drawer */}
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
                <DialogPrimitive.Title className="sr-only">
                  PKM CORPORATIONS Navigation
                </DialogPrimitive.Title>
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <PKMLogo variant="compact" className="h-9 w-auto" />
                  <DialogPrimitive.Close
                    aria-label="Close navigation menu"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </DialogPrimitive.Close>
                </div>

                <nav
                  aria-label="Mobile navigation links"
                  className="mt-6 flex flex-col gap-1"
                >
                  {CORPORATE_NAV_ITEMS.map((item) => (
                    <Link
                      key={item.href}
                      href={resolveHref(item.href)}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-11 items-center rounded-[var(--radius-md)] px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>

                <div className="mt-4 border-t border-border pt-4">
                  <p className="mb-2 px-3.5 text-[0.7rem] font-semibold tracking-wider text-muted-foreground uppercase">
                    Division Websites
                  </p>
                  <div className="flex flex-col gap-1">
                    {DIVISIONS.map((division) => (
                      <Link
                        key={division.id}
                        href={division.futureHref}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-9 items-center gap-2.5 rounded-[var(--radius-md)] px-3.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: division.accentToken }}
                          aria-hidden="true"
                        />
                        {division.name}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <Button asChild variant="primary" className="w-full">
                    <Link
                      href={resolveHref("#contact")}
                      onClick={() => setMobileOpen(false)}
                    >
                      Contact Us
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                    >
                      Account / Sign In
                    </Link>
                  </Button>
                </div>

                <div className="mt-auto space-y-4 border-t border-border pt-5">
                  <div>
                    <p className="mb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                      Appearance
                    </p>
                    <ThemeToggle
                      variant="segmented"
                      className="w-full justify-between"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {BRAND_CONFIG.companyName} &bull; {BRAND_CONFIG.tagline}
                  </p>
                </div>
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </Container>
    </header>
  );
}
