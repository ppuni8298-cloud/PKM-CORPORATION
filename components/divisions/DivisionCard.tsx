import * as React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import { DivisionIcon } from "@/components/brand/DivisionBrand";
import { cn } from "@/lib/utils/cn";

export interface DivisionCardProps {
  division: DivisionConfig;
  className?: string;
  showPosterPreview?: boolean;
  onInspect?: (division: DivisionConfig) => void;
}

/**
 * Unified Division Identity Card.
 *
 * Preserves the parent PKM midnight-navy/light architectural card structure
 * while applying a restrained secondary accent border & icon treatment
 * unique to each of the five official divisions.
 */
export function DivisionCard({
  division,
  className,
  showPosterPreview = true,
  onInspect,
}: DivisionCardProps) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-card shadow-[var(--shadow-subtle)] transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-card)]",
        className
      )}
    >
      {/* Top subtle accent rule matching division secondary identity */}
      <div
        className="h-[3px] w-full shrink-0"
        style={{ backgroundColor: division.accentToken }}
        aria-hidden="true"
      />

      {showPosterPreview && (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-navy-deep">
          <Image
            src={division.posterPath}
            alt={`${division.name} visual atmosphere placeholder`}
            width={1200}
            height={675}
            loading="lazy"
            unoptimized
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-navy-deep/85 via-navy-deep/25 to-transparent"
            aria-hidden="true"
          />
          <span
            className="absolute bottom-3 left-3 inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border backdrop-blur-xs"
            style={{
              backgroundColor: "rgba(7, 20, 38, 0.72)",
              borderColor: `color-mix(in srgb, ${division.accentToken} 55%, transparent)`,
              color: division.accentToken,
            }}
          >
            <DivisionIcon name={division.iconName} className="h-5 w-5" />
          </span>
          <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-navy-deep/75 px-2.5 py-0.5 text-[0.65rem] font-medium tracking-wider text-silver uppercase backdrop-blur-xs">
            Placeholder
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p
              className="text-[0.68rem] font-semibold tracking-[0.16em] uppercase"
              style={{ color: division.accentTextToken }}
            >
              PKM Division
            </p>
            <h3 className="mt-1 font-display text-lg font-semibold tracking-tight text-card-foreground">
              {division.name}
            </h3>
          </div>
          {!showPosterPreview && (
            <span
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border"
              style={{
                backgroundColor: division.accentSoftToken,
                borderColor: `color-mix(in srgb, ${division.accentToken} 35%, transparent)`,
                color: division.accentTextToken,
              }}
            >
              <DivisionIcon name={division.iconName} className="h-5 w-5" />
            </span>
          )}
        </div>

        <p className="mt-1 text-xs font-medium text-gold-foreground">
          {division.category}
        </p>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {division.description}
        </p>

        <ul className="mt-4 space-y-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
          {division.capabilities.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: division.accentToken }}
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-5">
          {onInspect ? (
            <button
              type="button"
              onClick={() => onInspect(division)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Inspect identity tokens</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              Reserved route: <code className="font-mono text-foreground">{division.futureHref}</code>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
