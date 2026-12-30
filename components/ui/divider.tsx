import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "gold";
  orientation?: "horizontal" | "vertical";
  label?: string;
}

export function Divider({
  variant = "default",
  orientation = "horizontal",
  label,
  className,
  ...props
}: DividerProps) {
  if (orientation === "vertical") {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={cn(
          "h-full w-px shrink-0",
          variant === "gold" ? "bg-gold/40" : "bg-border",
          className
        )}
        {...props}
      />
    );
  }

  if (label) {
    return (
      <div
        role="separator"
        className={cn("flex items-center gap-4", className)}
        {...props}
      >
        <span
          className={cn(
            "h-px flex-1",
            variant === "gold" ? "pkm-gold-rule" : "bg-border"
          )}
        />
        <span className="pkm-eyebrow whitespace-nowrap">{label}</span>
        <span
          className={cn(
            "h-px flex-1",
            variant === "gold" ? "pkm-gold-rule" : "bg-border"
          )}
        />
      </div>
    );
  }

  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className={cn(
        "h-px w-full",
        variant === "gold" ? "pkm-gold-rule" : "bg-border",
        className
      )}
      {...props}
    />
  );
}
