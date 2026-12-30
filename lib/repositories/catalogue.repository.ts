import "server-only";
import type { DivisionId } from "@/lib/config/brand";
import {
  CATERING_MENU_PREVIEW,
  CATERING_SERVICES_CATALOGUE,
  EVENTS_CATALOGUE,
  FASHION_PRODUCTS,
  PROPERTY_LISTINGS,
  TECH_CATALOGUE,
  type AnyCatalogueRecord,
} from "@/lib/catalogue";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface CatalogueRepositoryResult<T = AnyCatalogueRecord> {
  source: "supabase" | "static-fallback";
  isDemoFallback: boolean;
  division: DivisionId;
  items: readonly T[];
  total: number;
  note: string;
}

function getStaticItemsForDivision(division: DivisionId): readonly AnyCatalogueRecord[] {
  switch (division) {
    case "technologies":
      return TECH_CATALOGUE;
    case "events":
      return EVENTS_CATALOGUE;
    case "catering":
      return [...CATERING_SERVICES_CATALOGUE, ...CATERING_MENU_PREVIEW];
    case "realty":
      return PROPERTY_LISTINGS;
    case "fashion-wholesale":
      return FASHION_PRODUCTS;
  }
}

/**
 * Catalogue Repository Abstraction.
 *
 * Queries Supabase PostgreSQL when configured AND populated; gracefully
 * falls back to Phase 4 static/illustrative records when credentials are
 * missing or the database is not yet seeded—never breaking routes or SEO.
 *
 * Never claims fallback records are live verified inventory.
 */
export async function getDivisionCatalogue(
  division: DivisionId,
  options?: { search?: string; category?: string; limit?: number; offset?: number }
): Promise<CatalogueRepositoryResult> {
  const limit = options?.limit ?? 50;
  const offset = options?.offset ?? 0;
  const search = options?.search?.trim().toLowerCase();
  const category = options?.category?.trim();

  const supabase = await createSupabaseServerClient();

  if (supabase) {
    try {
      const { data: divisionRow } = await supabase
        .from("divisions")
        .select("id")
        .eq("slug", division)
        .eq("is_active", true)
        .maybeSingle();

      if (divisionRow) {
        if (division === "realty") {
          const { data: props, count, error } = await supabase
            .from("properties")
            .select("*", { count: "exact" })
            .eq("division_id", divisionRow.id)
            .eq("listing_status", "active")
            .eq("verification_status", "verified")
            .is("deleted_at", null)
            .range(offset, offset + limit - 1);

          if (!error && props) {
            return {
              source: "supabase",
              isDemoFallback: false,
              division,
              items: props.map((row) => ({
                kind: "property" as const,
                slug: row.slug,
                divisionId: "realty" as const,
                title: row.title,
                category: row.property_type,
                propertyType: row.property_type,
                transactionType: row.transaction_type,
                location: row.location_label,
                shortDescription: row.description.slice(0, 160),
                description: row.description,
                images: [
                  {
                    src: "/images/divisions/realty-poster.svg",
                    alt: `${row.title} placeholder image`,
                  },
                ],
                listingStatus: "verified-active" as const,
                verificationStatus: "verified" as const,
                defaultEnquiryIntent: row.transaction_type === "buy" ? "buy" : "rent",
                verifiedPriceLabel: row.verified_price_label ?? undefined,
                features: Array.isArray(row.features) ? (row.features as string[]) : [],
                complianceNote:
                  row.compliance_note ??
                  "Independently verify title documents and applicable Karnataka RERA compliance.",
                relatedSlugs: [],
              })),
              total: count ?? props.length,
              note: "Served from verified Supabase PostgreSQL records.",
            };
          }
        }
      }
    } catch {
      // Fall through cleanly to static demo-safe fallback without leaking DB details.
    }
  }

  let list = getStaticItemsForDivision(division);

  if (category && category !== "all") {
    list = list.filter((item) => item.category === category);
  }
  if (search) {
    list = list.filter(
      (item) =>
        item.title.toLowerCase().includes(search) ||
        item.shortDescription.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search)
    );
  }

  const sliced = list.slice(offset, offset + limit);

  return {
    source: "static-fallback",
    isDemoFallback: true,
    division,
    items: sliced,
    total: list.length,
    note: supabase
      ? "Supabase tables are not yet populated for this division; serving Phase 4 static/illustrative catalogue data."
      : "Supabase environment variables are not configured; serving Phase 4 static/illustrative catalogue data.",
  };
}
