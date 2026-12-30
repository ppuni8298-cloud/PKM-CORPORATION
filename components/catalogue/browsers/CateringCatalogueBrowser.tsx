"use client";

import * as React from "react";
import type { DivisionConfig } from "@/lib/config/brand";
import type {
  CatalogueCategory,
  CateringMenuItemRecord,
  CateringServiceRecord,
  DietaryLabel,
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

export interface CateringCatalogueBrowserProps {
  division: DivisionConfig;
  basePath: string;
  categories: readonly CatalogueCategory[];
  cuisines: readonly string[];
  services: readonly CateringServiceRecord[];
  menuItems: readonly CateringMenuItemRecord[];
}

export function CateringCatalogueBrowser({
  division,
  basePath,
  categories,
  cuisines,
  services,
  menuItems,
}: CateringCatalogueBrowserProps) {
  const [view, setView] = React.useState<"services" | "menu">("services");
  const [category, setCategory] = React.useState("all");
  const [search, setSearch] = React.useState("");
  const [cuisine, setCuisine] = React.useState("all");
  const [dietary, setDietary] = React.useState<"all" | DietaryLabel>("all");

  const activeTotal = view === "services" ? services.length : menuItems.length;

  const filteredServices = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [services, category, search]);

  const filteredMenu = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (cuisine !== "all" && item.cuisine !== cuisine) return false;
      if (dietary !== "all" && item.dietary !== dietary) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.cuisine.toLowerCase().includes(q)
      );
    });
  }, [menuItems, category, cuisine, dietary, search]);

  const results = view === "services" ? filteredServices : filteredMenu;
  const hasFilters =
    category !== "all" ||
    search.trim().length > 0 ||
    cuisine !== "all" ||
    dietary !== "all";

  const reset = () => {
    setCategory("all");
    setSearch("");
    setCuisine("all");
    setDietary("all");
  };

  return (
    <Section spacing="md">
      <Container className="space-y-8">
        {/* View switch: Services vs Illustrative Menu Preview */}
        <div
          role="tablist"
          aria-label="Catering catalogue view"
          className="inline-flex rounded-[var(--radius-lg)] border border-border bg-muted p-1"
        >
          {[
            { id: "services" as const, label: `Catering Services (${services.length})` },
            { id: "menu" as const, label: `Illustrative Menu Preview (${menuItems.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={view === tab.id}
              onClick={() => {
                setView(tab.id);
                setCuisine("all");
                setDietary("all");
              }}
              className={cn(
                "min-h-10 rounded-[var(--radius-md)] px-4 text-xs font-semibold transition-colors sm:text-sm",
                view === tab.id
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
          onSelect={setCategory}
        />

        <CatalogueFilters
          resultCount={results.length}
          totalCount={activeTotal}
          hasActiveFilters={hasFilters}
          onReset={reset}
          unitLabel={view === "services" ? "services" : "illustrative concepts"}
          searchSlot={
            <CatalogueSearch
              value={search}
              onChange={setSearch}
              placeholder={
                view === "services"
                  ? "Search catering services..."
                  : "Search illustrative menu concepts..."
              }
            />
          }
        >
          {view === "menu" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Cuisine Category
                </span>
                <Select value={cuisine} onValueChange={setCuisine}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {cuisines.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c === "all" ? "All Cuisines" : c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Dietary Label
                </span>
                <Select
                  value={dietary}
                  onValueChange={(v) => setDietary(v as "all" | DietaryLabel)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Dietary Types</SelectItem>
                    <SelectItem value="veg">Vegetarian</SelectItem>
                    <SelectItem value="non-veg">Non-Vegetarian</SelectItem>
                    <SelectItem value="customizable">Customisable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </CatalogueFilters>

        {results.length > 0 ? (
          <CatalogueGrid columns={3}>
            {results.map((item) => (
              <CatalogueCard
                key={item.slug}
                item={item}
                division={division}
                href={`${basePath}/${item.slug}`}
                ctaLabel={view === "services" ? "View Service Details" : "View Menu Concept"}
              />
            ))}
          </CatalogueGrid>
        ) : (
          <CatalogueEmptyState
            title="No matching catering entries"
            description="Adjust your cuisine, dietary, or category filters—or enquire directly to design a custom menu."
            onResetFilters={reset}
          />
        )}

        <EnquiryCTA
          division={division}
          title="Need a Custom Event Menu?"
          description="Share your occasion, guest count, and dietary preferences. Exact menus and pricing are finalized directly during consultation."
          buttonLabel="Request Catering Quotation"
        />

        <QuotationRequestForm
          defaultDivision="catering"
          defaultIntent="custom-menu"
          requirementsLabel="Guest Count & Event Date"
          requirementsPlaceholder="e.g., tentative date, estimated guest count, veg/mixed preference"
        />
      </Container>
    </Section>
  );
}
