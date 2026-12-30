"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ArrowRight } from "lucide-react";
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

export interface CatalogueHeaderProps {
  division: DivisionConfig;
  sectionLabel: string;
}

export function CatalogueHeader({
  division,
  sectionLabel,
}: CatalogueHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md transition-colors duration-300">
      <div
        className="h-[2px] w-full"
        style={{ backgroundColor: division.accentToken }}
        aria-hidden="true"
      />
      <Container className="flex h-[var(--header-height)] items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            aria-label={`Return to ${BRAND_CONFIG.companyName}`}
            className="flex shrink-0 items-center rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <PKMLogo variant="compact" priority className="h-8 w-auto sm:h-9" />
          </Link>
          <span aria-hidden="true" className="hidden h-6 w-px bg-border sm:inline-block" />
          <Link
            href={division.futureHref}
            className="hidden items-center gap-1.5 truncate rounded-full border px-2.5 py-1 font-display text-[0.68rem] font-semibold tracking-wider uppercase sm:inline-flex"
            style={{
              backgroundColor: division.accentSoftToken,
              borderColor: `color-mix(in srgb, ${division.accentToken} 40%, transparent)`,
              color: division.accentTextToken,
            }}
          >
            <DivisionIcon name={division.iconName} className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{sectionLabel}</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link
            href={division.futureHref}
            className="hidden items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{division.shortName}</span>
          </Link>

          <Dropdown>
            <DropdownTrigger asChild>
              <button
                type="button"
                className="inline-flex h-10 items-center gap-1 rounded-[var(--radius-md)] border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="hidden sm:inline">All Catalogues</span>
                <span className="sm:hidden">Browse</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </DropdownTrigger>
            <DropdownContent align="end" className="min-w-[16rem]">
              <DropdownLabel>Switch PKM Catalogue</DropdownLabel>
              <DropdownSeparator />
              {DIVISIONS.map((item) => (
                <DropdownItem key={item.id} asChild>
                  <Link
                    href={DIVISION_CATALOGUE_ROUTES[item.id]}
                    className="flex items-center gap-2.5"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.accentToken }}
                      aria-hidden="true"
                    />
                    <span className={item.id === division.id ? "font-semibold" : undefined}>
                      {item.name}
                    </span>
                  </Link>
                </DropdownItem>
              ))}
              <DropdownSeparator />
              <DropdownItem asChild>
                <Link href="/" className="text-muted-foreground">
                  PKM CORPORATIONS Home
                </Link>
              </DropdownItem>
            </DropdownContent>
          </Dropdown>

          <ThemeToggle variant="menu" />

          <Button asChild size="sm" variant="primary" className="hidden md:inline-flex">
            <a href="#quotation">
              Enquire
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </Container>
    </header>
  );
}
