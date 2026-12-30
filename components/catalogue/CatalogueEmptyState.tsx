import * as React from "react";
import { EmptyState } from "@/components/ui/states";
import { Button } from "@/components/ui/button";

export interface CatalogueEmptyStateProps {
  title: string;
  description: string;
  onResetFilters?: () => void;
  enquiryHref?: string;
  enquiryLabel?: string;
}

export function CatalogueEmptyState({
  title,
  description,
  onResetFilters,
  enquiryHref = "#quotation",
  enquiryLabel = "Submit Requirement Enquiry",
}: CatalogueEmptyStateProps) {
  return (
    <EmptyState
      title={title}
      description={description}
      className="py-12"
      action={
        <div className="flex flex-wrap items-center justify-center gap-3">
          {onResetFilters && (
            <Button variant="outline" size="sm" onClick={onResetFilters}>
              Reset Filters
            </Button>
          )}
          <Button asChild variant="primary" size="sm">
            <a href={enquiryHref}>{enquiryLabel}</a>
          </Button>
        </div>
      }
    />
  );
}
