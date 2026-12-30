import * as React from "react";
import { Film, ImageOff } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface MediaFallbackProps {
  kind?: "video" | "image";
  title?: string;
  description?: string;
  className?: string;
}

export function MediaFallback({
  kind = "image",
  title,
  description,
  className,
}: MediaFallbackProps) {
  const Icon = kind === "video" ? Film : ImageOff;

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-navy-deep via-navy-midnight to-slate-deep p-6 text-center text-silver",
        className
      )}
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold-bright">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="mt-3 font-display text-sm font-semibold text-white">
        {title ??
          (kind === "video"
            ? "Video asset reserved"
            : "Media asset unavailable")}
      </p>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-silver">
          {description}
        </p>
      )}
    </div>
  );
}
