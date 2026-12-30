"use client";

import * as React from "react";
import Image from "next/image";
import type { CatalogueImage } from "@/lib/catalogue/types";
import { MediaFallback } from "@/components/media/MediaFallback";
import { cn } from "@/lib/utils/cn";

export interface ImageGalleryProps {
  images: readonly CatalogueImage[];
  className?: string;
}

export function ImageGallery({ images, className }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [failedSrcs, setFailedSrcs] = React.useState<Record<string, boolean>>({});

  const active = images[activeIndex] ?? images[0];

  if (!active) {
    return (
      <div className={cn("aspect-[16/10] overflow-hidden rounded-[var(--radius-xl)] border border-border", className)}>
        <MediaFallback kind="image" title="No imagery available yet" />
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-xl)] border border-border bg-navy-deep shadow-[var(--shadow-subtle)]">
        {failedSrcs[active.src] ? (
          <MediaFallback kind="image" title="Placeholder image unavailable" />
        ) : (
          <Image
            src={active.src}
            alt={active.alt}
            width={1200}
            height={750}
            priority
            unoptimized
            onError={() =>
              setFailedSrcs((prev) => ({ ...prev, [active.src]: true }))
            }
            className="h-full w-full object-cover"
          />
        )}
        <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-navy-deep/75 px-2.5 py-0.5 text-[0.65rem] font-medium tracking-wider text-silver uppercase backdrop-blur-xs">
          Placeholder
        </span>
        {active.caption && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/45 to-transparent px-4 pb-3 pt-8 text-xs text-silver">
            {active.caption}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={`${img.src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1}: ${img.alt}`}
              aria-current={idx === activeIndex ? "true" : undefined}
              className={cn(
                "relative h-16 w-24 shrink-0 overflow-hidden rounded-[var(--radius-md)] border bg-navy-deep transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                idx === activeIndex
                  ? "border-primary ring-2 ring-primary/30"
                  : "border-border opacity-75 hover:opacity-100"
              )}
            >
              <Image
                src={img.src}
                alt=""
                width={192}
                height={128}
                unoptimized
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
