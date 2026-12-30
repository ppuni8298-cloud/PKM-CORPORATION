"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import { MediaFallback } from "./MediaFallback";

export interface ImageWithOverlayProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  lazy?: boolean;
  overlay?: "none" | "subtle" | "navy" | "bottom-fade" | "royal";
  aspectClassName?: string;
  className?: string;
  children?: React.ReactNode;
}

const OVERLAY_STYLES = {
  none: "",
  subtle: "bg-navy-deep/30",
  navy: "bg-navy-deep/62",
  "bottom-fade":
    "bg-gradient-to-t from-navy-deep/92 via-navy-deep/35 to-transparent",
  royal:
    "bg-gradient-to-tr from-navy-deep/88 via-navy-midnight/50 to-royal-blue/30",
} as const;

export function ImageWithOverlay({
  src,
  alt,
  width = 1200,
  height = 675,
  lazy = true,
  overlay = "bottom-fade",
  aspectClassName = "aspect-[16/9]",
  className,
  children,
}: ImageWithOverlayProps) {
  const [loaded, setLoaded] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-[var(--radius-lg)] border border-border bg-navy-deep",
        aspectClassName,
        className
      )}
    >
      {!loaded && !failed && (
        <div
          className="pkm-skeleton-shimmer absolute inset-0"
          aria-hidden="true"
        />
      )}

      {!failed ? (
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={lazy ? "lazy" : "eager"}
          unoptimized
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-500",
            loaded ? "opacity-100" : "opacity-0"
          )}
        />
      ) : (
        <div className="absolute inset-0">
          <MediaFallback kind="image" title="Image unavailable" />
        </div>
      )}

      {overlay !== "none" && !failed && (
        <div
          className={cn("absolute inset-0", OVERLAY_STYLES[overlay])}
          aria-hidden="true"
        />
      )}

      {children && <div className="relative z-10 h-full w-full">{children}</div>}
    </div>
  );
}
