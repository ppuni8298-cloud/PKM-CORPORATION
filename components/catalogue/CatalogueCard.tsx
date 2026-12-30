import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import type { AnyCatalogueRecord } from "@/lib/catalogue/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

export interface CatalogueCardProps {
  item: AnyCatalogueRecord;
  division: DivisionConfig;
  href: string;
  ctaLabel?: string;
  className?: string;
}

function getStatusBadge(item: AnyCatalogueRecord) {
  if (item.kind === "property") {
    if (item.verificationStatus === "verified") {
      return { label: "Verified", variant: "success" as const };
    }
    if (item.verificationStatus === "pending-verification") {
      return { label: "Demo • Pending Verification", variant: "warning" as const };
    }
    return { label: "Illustrative Schema Demo", variant: "warning" as const };
  }
  if (item.isIllustrative) {
    return { label: "Illustrative Example", variant: "warning" as const };
  }
  return { label: "Enquiry-Based", variant: "default" as const };
}

export function CatalogueCard({
  item,
  division,
  href,
  ctaLabel = "View Details",
  className,
}: CatalogueCardProps) {
  const image = item.images[0];
  const status = getStatusBadge(item);

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[var(--radius-xl)] border border-border bg-card shadow-[var(--shadow-subtle)] transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow-card)]",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="h-[3px] w-full shrink-0"
        style={{ backgroundColor: division.accentToken }}
      />

      {image && (
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-navy-deep">
          <Image
            src={image.src}
            alt={image.alt}
            width={960}
            height={600}
            loading="lazy"
            unoptimized
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-navy-deep/20 to-transparent"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <Badge
              variant={status.variant}
              className="border-white/15 bg-navy-deep/80 text-white backdrop-blur-xs"
            >
              {status.label}
            </Badge>
          </div>
          {item.kind === "catering-menu-item" && (
            <span className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-navy-deep/80 px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-wider text-gold-bright uppercase backdrop-blur-xs">
              {item.dietary === "veg"
                ? "Vegetarian"
                : item.dietary === "non-veg"
                  ? "Non-Vegetarian"
                  : "Customisable"}
            </span>
          )}
          {item.kind === "property" && (
            <span className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-navy-deep/80 px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-wider text-gold-bright uppercase backdrop-blur-xs">
              {item.transactionType}
            </span>
          )}
          {item.kind === "fashion-product" && (
            <span className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-navy-deep/80 px-2.5 py-0.5 text-[0.65rem] font-semibold tracking-wider text-gold-bright uppercase backdrop-blur-xs">
              {item.collection === "men"
                ? "Men's"
                : item.collection === "women"
                  ? "Women's"
                  : "Unisex / Bulk"}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <p
          className="text-[0.68rem] font-semibold tracking-[0.16em] uppercase"
          style={{ color: division.accentTextToken }}
        >
          {item.category}
        </p>

        <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-card-foreground">
          {item.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {item.shortDescription}
        </p>

        {item.kind === "catering-menu-item" && (
          <p className="mt-3 text-xs text-muted-foreground">
            Cuisine: <strong className="text-foreground">{item.cuisine}</strong>
          </p>
        )}

        {item.kind === "property" && (
          <p className="mt-3 text-xs text-muted-foreground">
            {item.location}
          </p>
        )}

        {item.kind === "fashion-product" && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.retailEnquiryAvailable && (
              <Badge variant="outline" className="text-[0.65rem]">
                Retail Enquiry
              </Badge>
            )}
            {item.wholesaleEnquiryAvailable && (
              <Badge variant="gold" className="text-[0.65rem]">
                Wholesale / Bulk
              </Badge>
            )}
          </div>
        )}

        <div className="mt-auto pt-5">
          <Link
            href={href}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
