import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface CatalogueGridProps {
  columns?: 2 | 3;
  children: React.ReactNode;
  className?: string;
}

export function CatalogueGrid({
  columns = 3,
  children,
  className,
}: CatalogueGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6 md:grid-cols-2",
        columns === 3 && "lg:grid-cols-3",
        className
      )}
    >
      {children}
    </div>
  );
}
