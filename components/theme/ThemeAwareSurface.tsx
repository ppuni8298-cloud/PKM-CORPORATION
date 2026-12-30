import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface ThemeAwareSurfaceProps
  extends React.HTMLAttributes<HTMLDivElement> {
  tone?: "default" | "secondary" | "card" | "navy";
}

/**
 * Theme-aware structural surface wrapper using centralized design tokens.
 * The `navy` tone locks the official parent midnight-navy presentation
 * (useful for hero bands, brand showcases, and footers).
 */
export function ThemeAwareSurface({
  tone = "default",
  className,
  children,
  ...props
}: ThemeAwareSurfaceProps) {
  return (
    <div
      className={cn(
        "transition-colors duration-300",
        tone === "default" && "bg-background text-foreground",
        tone === "secondary" && "bg-background-secondary text-foreground",
        tone === "card" && "pkm-card-surface rounded-[var(--radius-lg)] text-card-foreground",
        tone === "navy" &&
          "dark bg-navy-deep text-white [color-scheme:dark]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
