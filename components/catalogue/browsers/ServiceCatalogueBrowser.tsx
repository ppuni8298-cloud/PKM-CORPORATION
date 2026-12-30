"use client";

import * as React from "react";
import type { DivisionConfig } from "@/lib/config/brand";
import type {
  CatalogueCategory,
  EventServiceRecord,
  TechServiceRecord,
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

export interface ServiceCatalogueBrowserProps {
  division: DivisionConfig;
  basePath: string;
  categories: readonly CatalogueCategory[];
  items: readonly (TechServiceRecord | EventServiceRecord)[];
  searchPlaceholder: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonLabel: string;
}

const PAGE_SIZE = 6;

export function ServiceCatalogueBrowser({
  division,
  basePath,
  categories,
  items,
  searchPlaceholder,
  ctaTitle,
  ctaDescription,
  ctaButtonLabel,
}: ServiceCatalogueBrowserProps) {
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [page, setPage] = React.useState(1);

  const counts = React.useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const item of items) {
      map[item.category] = (map[item.category] ?? 0) + 1;
    }
    return map;
  }, [items]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, category, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasFilters = category !== "all" || search.trim().length > 0;
  const reset = () => {
    setSearch("");
    setCategory("all");
    setPage(1);
  };

  return (
    <Section spacing="md">
      <Container className="space-y-8">
        <CategoryNavigation
          categories={categories}
          activeCategory={category}
          onSelect={(cat) => {
            setCategory(cat);
            setPage(1);
          }}
          counts={counts}
        />

        <CatalogueFilters
          resultCount={filtered.length}
          totalCount={items.length}
          hasActiveFilters={hasFilters}
          onReset={reset}
          unitLabel="services"
          searchSlot={
            <CatalogueSearch
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              ariaLabel={searchPlaceholder}
            />
          }
        />

        {paginated.length > 0 ? (
          <>
            <CatalogueGrid columns={3}>
              {paginated.map((item) => (
                <CatalogueCard
                  key={item.slug}
                  item={item}
                  division={division}
                  href={`${basePath}/${item.slug}`}
                  ctaLabel="View Service Details"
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
            title="No matching services found"
            description="Try adjusting your search or category filter, or send us your custom requirement directly."
            onResetFilters={reset}
          />
        )}

        <EnquiryCTA
          division={division}
          title={ctaTitle}
          description={ctaDescription}
          buttonLabel={ctaButtonLabel}
        />

        <QuotationRequestForm
          defaultDivision={division.id}
          defaultIntent={
            division.id === "events" ? "event-planning" : "quotation"
          }
        />
      </Container>
    </Section>
  );
}
