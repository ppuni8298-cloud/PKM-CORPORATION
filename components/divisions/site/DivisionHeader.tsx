"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  BRAND_CONFIG,
  DIVISIONS,
  type DivisionConfig,
} from "@/lib/config/brand";
import { DIVISION_CATALOGUE_ROUTES } from "@/lib/catalogue/types";
import { PKMLogo } from "@/components/brand/PKMLogo";
import { DivisionIcon } from "@/components/brand/DivisionBrand";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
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

export interface DivisionHeaderProps {
  division: DivisionConfig;
}

const DIVISION_NAV = [
  { label: "Overview", href: "#overview" },
  { label: "Services", href: "#services" },
  { label: "Highlights", href: "#collections" },
  { label: "Process", href: "#process" },
  { label: "Enquiry", href: "#enquiry" },
] as const;

export function DivisionHeader({ division }: DivisionHeaderProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/92 backdrop-blur-md transition-colors duration-300">
      <div
        className="h-[2px] w-full"
        style={{ backgroundColor: division.accentToken }}
        aria-hidden="true"
      />
      <Container className="flex h-[var(--header-height)] items-center justify-between gap-3">
        {/* Brand + Division Badge */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            aria-label={`Return to ${BRAND_CONFIG.companyName} homepage`}
            className="flex shrink-0 items-center rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <PKMLogo variant="compact" priority className="h-8 w-auto sm:h-9" />
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-border sm:inline-block"
          />
          <span
            className="hidden items-center gap-1.5 truncate rounded-full border px-2.5 py-1 font-display text-[0.68rem] font-semibold tracking-wider uppercase sm:inline-flex"
            style={{
              backgroundColor: division.accentSoftToken,
              borderColor: `color-mix(in srgb, ${division.accentToken} 40%, transparent)`,
              color: division.accentTextToken,
            }}
          >
            <DivisionIcon name={division.iconName} className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{division.shortName}</span>
          </span>
        </div>

        {/* Desktop Nav */}
        <nav
          aria-label={`${division.name} navigation`}
          className="hidden items-center gap-1 lg:flex"
        >
          {DIVISION_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={DIVISION_CATALOGUE_ROUTES[division.id]}
            className="rounded-[var(--radius-sm)] px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {division.id === "realty" ? "Properties" : "Catalogue"}
          </Link>

          {/* All Divisions Switcher */}
          <Dropdown>
            <DropdownTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Divisions</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </DropdownTrigger>
            <DropdownContent align="end" className="min-w-[15rem]">
              <DropdownLabel>Switch PKM Division</DropdownLabel>
              <DropdownSeparator />
              {DIVISIONS.map((item) => (
                <DropdownItem key={item.id} asChild>
                  <Link href={item.futureHref} className="flex items-center gap-2.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.accentToken }}
                      aria-hidden="true"
                    />
                    <span
                      className={
                        item.id === division.id
                          ? "font-semibold text-foreground"
                          : undefined
                      }
                    >
                      {item.name}
                    </span>
                  </Link>
                </DropdownItem>
              ))}
              <DropdownSeparator />
              <DropdownItem asChild>
                <Link href="/" className="flex items-center gap-2 text-muted-foreground">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  PKM CORPORATIONS Home
                </Link>
              </DropdownItem>
            </DropdownContent>
          </Dropdown>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeToggle variant="menu" />
          <Button asChild size="sm" variant="primary" className="hidden sm:inline-flex">
            <a href="#enquiry">
              Enquire
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Button>

          {/* Mobile Drawer */}
          <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <DialogPrimitive.Trigger asChild>
              <button
                type="button"
                aria-label="Open division navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border bg-card text-foreground transition-colors hover:border-border-strong hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </DialogPrimitive.Trigger>

            <DialogPrimitive.Portal>
              <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-navy-deep/70 backdrop-blur-xs lg:hidden" />
              <DialogPrimitive.Content
                aria-label={`${division.name} mobile menu`}
                className="fixed inset-y-0 right-0 z-50 flex w-[min(22rem,88vw)] flex-col overflow-y-auto border-l border-border bg-background p-6 text-foreground shadow-[var(--shadow-elevated)] focus:outline-none lg:hidden"
              >
                <DialogPrimitive.Title className="sr-only">
                  {division.name} Navigation
                </DialogPrimitive.Title>
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <span className="font-display text-sm font-semibold text-foreground">
                    {division.name}
                  </span>
                  <DialogPrimitive.Close
                    aria-label="Close navigation menu"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </DialogPrimitive.Close>
                </div>

                <nav aria-label="Section links" className="mt-5 flex flex-col gap-1">
                  {DIVISION_NAV.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-10 items-center rounded-[var(--radius-md)] px-3 text-sm font-medium text-foreground hover:bg-accent"
                    >
                      {item.label}
                    </a>
                  ))}
                  <Link
                    href={DIVISION_CATALOGUE_ROUTES[division.id]}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-10 items-center rounded-[var(--radius-md)] px-3 text-sm font-semibold text-primary hover:bg-accent"
                  >
                    {division.id === "realty"
                      ? "Browse Properties"
                      : "Browse Full Catalogue"}
                  </Link>
                </nav>

                <div className="mt-5 border-t border-border pt-4">
                  <p className="mb-2 px-3 text-[0.7rem] font-semibold tracking-wider text-muted-foreground uppercase">
                    All PKM Divisions
                  </p>
                  <div className="flex flex-col gap-1">
                    {DIVISIONS.map((item) => (
                      <Link
                        key={item.id}
                        href={item.futureHref}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-10 items-center gap-2.5 rounded-[var(--radius-md)] px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.accentToken }}
                          aria-hidden="true"
                        />
                        <span className={item.id === division.id ? "font-semibold text-foreground" : undefined}>
                          {item.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-auto space-y-4 border-t border-border pt-5">
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link href="/" onClick={() => setMobileOpen(false)}>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Back to PKM CORPORATIONS
                    </Link>
                  </Button>
                  <ThemeToggle variant="segmented" className="w-full justify-between" />
                </div>
              </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
          </DialogPrimitive.Root>
        </div>
      </Container>
    </header>
  );
}
