"use client";

import * as React from "react";
import { ShieldAlert } from "lucide-react";
import type { DivisionConfig } from "@/lib/config/brand";
import type {
  CatalogueCategory,
  PropertyRecord,
  PropertyTransactionType,
} from "@/lib/catalogue/types";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import {
  CatalogueCard,
  CatalogueEmptyState,
  CatalogueFilters,
  CatalogueGrid,
  CatalogueSearch,
  CategoryNavigation,
  QuotationRequestForm,
} from "@/components/catalogue";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

export interface RealtyCatalogueBrowserProps {
  division: DivisionConfig;
  basePath: string;
  categories: readonly CatalogueCategory[];
  properties: readonly PropertyRecord[];
}

export function RealtyCatalogueBrowser({
  division,
  basePath,
  categories,
  properties,
}: RealtyCatalogueBrowserProps) {
  const [category, setCategory] = React.useState("all");
  const [transaction, setTransaction] = React.useState<"all" | PropertyTransactionType>("all");
  const [locationQuery, setLocationQuery] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [verifiedOnly, setVerifiedOnly] = React.useState(true);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const loc = locationQuery.trim().toLowerCase();
    return properties.filter((item) => {
      if (verifiedOnly && item.verificationStatus !== "verified") return false;
      if (category !== "all" && item.propertyType !== category && item.category !== category) {
        return false;
      }
      if (transaction !== "all" && item.transactionType !== transaction) return false;
      if (loc && !item.location.toLowerCase().includes(loc)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.propertyType.toLowerCase().includes(q)
      );
    });
  }, [properties, verifiedOnly, category, transaction, locationQuery, search]);

  const hasFilters =
    category !== "all" ||
    transaction !== "all" ||
    locationQuery.trim().length > 0 ||
    search.trim().length > 0;

  const reset = () => {
    setCategory("all");
    setTransaction("all");
    setLocationQuery("");
    setSearch("");
  };

  return (
    <Section spacing="md">
      <Container className="space-y-8">
        {/* Listing mode switch: Verified Live vs Illustrative Schema Demo */}
        <div className="flex flex-col gap-4 rounded-[var(--radius-xl)] border border-warning/35 bg-warning-soft p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 text-xs leading-relaxed text-warning-foreground sm:text-sm">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display font-semibold">
                Verified Listings Only vs. Schema Demo
              </p>
              <p className="mt-0.5 text-xs">
                No verified live properties are published yet. Toggle below to
                inspect the illustrative schema templates (clearly labeled—not
                real available properties).
              </p>
            </div>
          </div>

          <div className="inline-flex shrink-0 rounded-[var(--radius-md)] border border-warning/35 bg-card p-1">
            <button
              type="button"
              onClick={() => setVerifiedOnly(true)}
              className={cn(
                "min-h-9 rounded-[var(--radius-sm)] px-3 text-xs font-semibold transition-colors",
                verifiedOnly
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Verified Live (0)
            </button>
            <button
              type="button"
              onClick={() => setVerifiedOnly(false)}
              className={cn(
                "min-h-9 rounded-[var(--radius-sm)] px-3 text-xs font-semibold transition-colors",
                !verifiedOnly
                  ? "bg-navy-midnight text-white dark:bg-card-elevated"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Schema Demos ({properties.length})
            </button>
          </div>
        </div>

        <CategoryNavigation
          categories={categories}
          activeCategory={category}
          onSelect={setCategory}
          label="Property categories"
        />

        <CatalogueFilters
          resultCount={filtered.length}
          totalCount={verifiedOnly ? 0 : properties.length}
          hasActiveFilters={hasFilters}
          onReset={reset}
          unitLabel={verifiedOnly ? "verified listings" : "schema demos"}
          searchSlot={
            <CatalogueSearch
              value={search}
              onChange={setSearch}
              placeholder="Search property type or keywords..."
            />
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Transaction Intent
              </span>
              <Select
                value={transaction}
                onValueChange={(v) => setTransaction(v as "all" | PropertyTransactionType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Buy / Rent / Lease</SelectItem>
                  <SelectItem value="buy">Buy</SelectItem>
                  <SelectItem value="rent">Rent</SelectItem>
                  <SelectItem value="lease">Lease</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Location Search
              </span>
              <Input
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder="Filter by locality..."
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Budget Filter
              </span>
              <div className="flex h-11 items-center rounded-[var(--radius-md)] border border-dashed border-border-strong bg-muted/50 px-3 text-xs text-muted-foreground">
                Enabled when verified prices are loaded
              </div>
            </div>
          </div>
        </CatalogueFilters>

        {filtered.length > 0 ? (
          <CatalogueGrid columns={3}>
            {filtered.map((item) => (
              <CatalogueCard
                key={item.slug}
                item={item}
                division={division}
                href={`${basePath}/${item.slug}`}
                ctaLabel="Inspect Schema Template"
              />
            ))}
          </CatalogueGrid>
        ) : verifiedOnly ? (
          <CatalogueEmptyState
            title="No verified property listings published yet"
            description="PKM Realty never publishes unverified or fabricated listings. Submit your residential, commercial, plot, or leasing requirements below—or switch to 'Schema Demos' above to inspect the upcoming listing interface."
            onResetFilters={() => setVerifiedOnly(false)}
            enquiryLabel="Submit Property Requirements"
          />
        ) : (
          <CatalogueEmptyState
            title="No schema templates match your filters"
            description="Reset filters to view all illustrative templates or submit your property requirements directly."
            onResetFilters={reset}
            enquiryLabel="Submit Property Requirements"
          />
        )}

        <QuotationRequestForm
          defaultDivision="realty"
          defaultIntent="buy"
          heading="Property Requirement Enquiry"
          description="General enquiry only. Applicable Karnataka RERA (K-RERA) and legal title verification are encouraged before any real-estate transaction."
          requirementsLabel="Preferred Location & Property Type"
          requirementsPlaceholder="e.g., Residential apartment / commercial office, preferred locality, area"
        />
      </Container>
    </Section>
  );
}
