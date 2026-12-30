import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn("pkm-skeleton-shimmer rounded-[var(--radius-md)]", className)}
      {...props}
    />
  );
}
