import * as React from "react";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { cn } from "@/lib/utils/cn";

export interface PKMWordmarkProps {
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  surface?: "auto" | "dark";
  className?: string;
}

export function PKMWordmark({
  showTagline = false,
  size = "md",
  surface = "auto",
  className,
}: PKMWordmarkProps) {
  return (
    <span className={cn("inline-flex flex-col leading-none", className)}>
      <span
        className={cn(
          "font-display font-bold tracking-[0.16em] uppercase",
          surface === "dark" ? "text-white" : "text-foreground",
          size === "sm" && "text-sm",
          size === "md" && "text-base",
          size === "lg" && "text-xl sm:text-2xl"
        )}
      >
        {BRAND_CONFIG.companyName}
      </span>
      {showTagline && (
        <span
          className={cn(
            "mt-1 font-display text-[0.625rem] font-semibold tracking-[0.2em] uppercase",
            surface === "dark" ? "text-gold-bright" : "text-gold-foreground"
          )}
        >
          {BRAND_CONFIG.tagline}
        </span>
      )}
    </span>
  );
}
