import * as React from "react";
import { BackgroundVideo, type VideoSources } from "./BackgroundVideo";
import { cn } from "@/lib/utils/cn";

export interface VideoHeroProps {
  sources?: VideoSources;
  poster: string;
  posterAlt?: string;
  overlay?: "subtle" | "navy" | "strong";
  minHeightClassName?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Full-width cinematic hero wrapper engineered for above-the-fold sections.
 * Always loads eagerly (`lazy={false}`) and renders a gold base accent rule.
 */
export function VideoHero({
  sources,
  poster,
  posterAlt,
  overlay = "strong",
  minHeightClassName = "min-h-[420px] sm:min-h-[480px]",
  className,
  children,
}: VideoHeroProps) {
  return (
    <BackgroundVideo
      sources={sources}
      poster={poster}
      posterAlt={posterAlt}
      overlay={overlay}
      lazy={false}
      className={cn(
        "rounded-[var(--radius-xl)] border border-white/10 shadow-[var(--shadow-elevated)]",
        minHeightClassName,
        className
      )}
    >
      <div className="flex h-full min-h-inherit flex-col justify-between p-6 sm:p-10 lg:p-14">
        {children}
      </div>
      <div
        className="pkm-gold-rule pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
        aria-hidden="true"
      />
    </BackgroundVideo>
  );
}
