"use client";

import * as React from "react";
import type { DivisionConfig } from "@/lib/config/brand";
import type {
  CatalogueCategory,
  FashionCollection,
  FashionProductRecord,
} from "@/lib/catalogue/types";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import {
  CatalogueCard,
  CatalogueEmptyState,
  CatalogueFilters,
  CatalogueGrid,
  CataloguePagination,
  CatalogueSearch,
  CategoryNavigation,
  EnquiryCTA,
  QuotationRequestForm,
} from "@/components/catalogue";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils/cn";

export interface FashionCatalogueBrowserProps {
  division: DivisionConfig;
  basePath: string;
  categories: readonly CatalogueCategory[];
  products: readonly FashionProductRecord[];
}

const PAGE_SIZE = 6;

export function FashionCatalogueBrowser({
  division,
  basePath,
  categories,
  products,
}: FashionCatalogueBrowserProps) {
  const [collection, setCollection] = React.useState<"all" | FashionCollection>("all");
  const [category, setCategory] = React.useState("all");
  const [channel, setChannel] = React.useState<"all" | "retail" | "wholesale">("all");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      if (collection !== "all" && item.collection !== collection) return false;
      if (category !== "all" && item.category !== category && item.styleGroup !== category) {
        return false;
      }
      if (channel === "retail" && !item.retailEnquiryAvailable) return false;
      if (channel === "wholesale" && !item.wholesaleEnquiryAvailable) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.styleGroup.toLowerCase().includes(q)
      );
    });
  }, [products, collection, category, channel, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasFilters =
    collection !== "all" ||
    category !== "all" ||
    channel !== "all" ||
    search.trim().length > 0;

  const reset = () => {
    setCollection("all");
    setCategory("all");
    setChannel("all");
    setSearch("");
    setPage(1);
  };

  return (
    <Section spacing="md">
      <Container className="space-y-8">
        {/* Men's / Women's / All quick collection switcher */}
        <div
          role="tablist"
          aria-label="Fashion collection filter"
          className="inline-flex flex-wrap gap-1 rounded-[var(--radius-lg)] border border-border bg-muted p-1"
        >
          {[
            { id: "all" as const, label: "All Collections" },
            { id: "men" as const, label: "Men's Collection" },
            { id: "women" as const, label: "Women's Collection" },
            { id: "unisex" as const, label: "Unisex / Bulk" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={collection === tab.id}
              onClick={() => {
                setCollection(tab.id);
                setPage(1);
              }}
              className={cn(
                "min-h-9 rounded-[var(--radius-md)] px-4 text-xs font-semibold transition-colors sm:text-sm",
                collection === tab.id
                  ? "bg-card text-foreground shadow-xs ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <CategoryNavigation
          categories={categories}
          activeCategory={category}
          onSelect={(cat) => {
            setCategory(cat);
            setPage(1);
          }}
          label="Fashion categories"
        />

        <CatalogueFilters
          resultCount={filtered.length}
          totalCount={products.length}
          hasActiveFilters={hasFilters}
          onReset={reset}
          unitLabel="illustrative entries"
          searchSlot={
            <CatalogueSearch
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder="Search collections, casual, formal, wholesale..."
            />
          }
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Enquiry Channel
              </span>
              <Select
                value={channel}
                onValueChange={(v) => {
                  setChannel(v as "all" | "retail" | "wholesale");
                  setPage(1);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Retail &amp; Wholesale</SelectItem>
                  <SelectItem value="retail">Retail Enquiry Only</SelectItem>
                  <SelectItem value="wholesale">Wholesale / Bulk Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Size Availability Filter
              </span>
              <div className="flex h-11 items-center rounded-[var(--radius-md)] border border-dashed border-border-strong bg-muted/50 px-3 text-xs text-muted-foreground">
                Enabled when verified inventory sizes are supplied
              </div>
            </div>
          </div>
        </CatalogueFilters>

        {paginated.length > 0 ? (
          <>
            <CatalogueGrid columns={3}>
              {paginated.map((item) => (
                <CatalogueCard
                  key={item.slug}
                  item={item}
                  division={division}
                  href={`${basePath}/${item.slug}`}
                  ctaLabel="View Product Preview"
                />
              ))}
            </CatalogueGrid>
            <CataloguePagination
              page={safePage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        ) : (
          <CatalogueEmptyState
            title="No matching fashion entries"
            description="Adjust your collection, category, or channel filters—or submit a retail or bulk order enquiry directly."
            onResetFilters={reset}
          />
        )}

        <EnquiryCTA
          division={division}
          title="Wholesale, Boutique or Bulk Apparel Enquiry?"
          description="Catalogue & enquiry only—no shopping cart, checkout, or online payment. Share quantities and sizing needs directly."
          buttonLabel="Request Wholesale Quote"
        />

        <QuotationRequestForm
          defaultDivision="fashion-wholesale"
          defaultIntent="wholesale"
          heading="Retail & Wholesale Apparel Enquiry"
          requirementsLabel="Estimated Quantity & Sizing Notes"
          requirementsPlaceholder="e.g., Retail enquiry or B2B bulk quantity, Men's / Women's mix"
        />
      </Container>
    </Section>
  );
}
