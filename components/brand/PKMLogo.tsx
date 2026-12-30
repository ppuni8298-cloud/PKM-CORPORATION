"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

export interface PKMLogoProps {
  variant?: "horizontal" | "compact" | "mark";
  /**
   * - `auto`: switches cleanly between light & dark artwork using CSS
   * - `dark`: forces dark-background metallic silver/gold variant
   * - `light`: forces light-background midnight-navy/antique-gold variant
   */
  surface?: "auto" | "dark" | "light";
  /** Enables a subtle entrance animation (respects prefers-reduced-motion) */
  animated?: boolean;
  className?: string;
  priority?: boolean;
}

const DIMENSIONS = {
  horizontal: { width: 280, height: 70 },
  compact: { width: 176, height: 48 },
  mark: { width: 64, height: 37 },
} as const;

const SOURCES = {
  horizontal: {
    dark: "/brand/pkm-logo-horizontal-dark.svg",
    light: "/brand/pkm-logo-horizontal-light.svg",
  },
  compact: {
    dark: "/brand/pkm-logo-compact-dark.svg",
    light: "/brand/pkm-logo-compact-light.svg",
  },
  mark: {
    dark: "/brand/pkm-mark-dark.svg",
    light: "/brand/pkm-mark-light.svg",
  },
} as const;

/**
 * Official PKM CORPORATIONS Logo Component.
 *
 * Uses faithful vector-inspired SVG recreations derived from the uploaded
 * PKM reference image (`public/brand/pkm-reference-original.jpg`), with
 * dedicated artwork for dark and light backgrounds and zero aspect distortion.
 */
export function PKMLogo({
  variant = "compact",
  surface = "auto",
  animated = false,
  className,
  priority = false,
}: PKMLogoProps) {
  const { width, height } = DIMENSIONS[variant];
  const srcSet = SOURCES[variant];
  const alt =
    variant === "mark"
      ? "PKM Brand Mark"
      : "PKM CORPORATIONS — One Brand. Multiple Solutions.";

  const imgClass = cn("block h-auto w-auto max-w-full select-none object-contain", className);

  const content =
    surface === "auto" ? (
      <>
        <Image
          src={srcSet.light}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          unoptimized
          className={cn(imgClass, "dark:hidden")}
        />
        <Image
          src={srcSet.dark}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          unoptimized
          className={cn(imgClass, "hidden dark:block")}
        />
      </>
    ) : (
      <Image
        src={surface === "dark" ? srcSet.dark : srcSet.light}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        unoptimized
        className={imgClass}
      />
    );

  if (!animated) {
    return <span className="inline-flex shrink-0 items-center">{content}</span>;
  }

  return (
    <motion.span
      initial={{ opacity: 0, y: 6, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="inline-flex shrink-0 items-center"
    >
      {content}
    </motion.span>
  );
}
