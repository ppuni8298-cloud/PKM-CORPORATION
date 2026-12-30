import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface BrandBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "gold" | "royal" | "silver" | "navy";
}

export function BrandBadge({
  tone = "gold",
  className,
  children,
  ...props
}: BrandBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-display text-[0.7rem] font-semibold tracking-[0.16em] uppercase",
        tone === "gold" &&
          "border-gold/35 bg-gold-soft text-gold-foreground",
        tone === "royal" &&
          "border-primary/30 bg-primary/10 text-primary",
        tone === "silver" &&
          "border-border-strong bg-muted text-muted-foreground",
        tone === "navy" &&
          "border-gold/30 bg-navy-midnight text-gold-bright",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
