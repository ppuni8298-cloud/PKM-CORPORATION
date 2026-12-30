import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  tone?: "default" | "secondary" | "navy";
  spacing?: "sm" | "md" | "lg";
}

export function Section({
  tone = "default",
  spacing = "md",
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        "relative w-full transition-colors duration-300",
        tone === "default" && "bg-background text-foreground",
        tone === "secondary" && "bg-background-secondary text-foreground border-y border-border",
        tone === "navy" && "dark bg-navy-deep text-white [color-scheme:dark]",
        spacing === "sm" && "py-[var(--section-py-sm)]",
        spacing === "md" && "py-[var(--section-py-md)]",
        spacing === "lg" && "py-[var(--section-py-lg)]",
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}
