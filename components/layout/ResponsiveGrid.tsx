import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface ResponsiveGridProps
  extends React.HTMLAttributes<HTMLDivElement> {
  cols?: 2 | 3 | 4 | 5;
  gap?: "sm" | "md" | "lg";
}

export function ResponsiveGrid({
  cols = 3,
  gap = "md",
  className,
  children,
  ...props
}: ResponsiveGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1",
        cols === 2 && "md:grid-cols-2",
        cols === 3 && "md:grid-cols-2 lg:grid-cols-3",
        cols === 4 && "sm:grid-cols-2 lg:grid-cols-4",
        cols === 5 && "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
        gap === "sm" && "gap-4",
        gap === "md" && "gap-6",
        gap === "lg" && "gap-8",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
