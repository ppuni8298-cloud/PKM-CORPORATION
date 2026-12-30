import type { Metadata } from "next";
import { getDivisionById } from "@/lib/config/brand";
import { PROPERTY_CATEGORIES, PROPERTY_LISTINGS } from "@/lib/catalogue";
import { DivisionFooter } from "@/components/divisions/site";
import { CatalogueHeader, CatalogueHero } from "@/components/catalogue";
import { RealtyCatalogueBrowser } from "@/components/catalogue/browsers/RealtyCatalogueBrowser";

const division = getDivisionById("realty");

export const metadata: Metadata = {
  title: "PKM Realty — Property Discovery & Enquiries",
  description:
    "Explore residential, commercial, apartments, villas, plots, office spaces, and rental enquiry categories with Karnataka RERA verification awareness from PKM Realty.",
};

export default function RealtyPropertiesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CatalogueHeader division={division} sectionLabel="Properties" />
      <main className="flex-1">
        <CatalogueHero
          division={division}
          breadcrumbLabel="Properties"
          eyebrow="PKM Realty • Property Discovery"
          headline="Property Categories & Requirement Enquiries"
          description="Filter by property category, buy/rent/lease intent, and location. Submit requirements directly while live verified listings are pending backend integration."
          notice={{
            title: "Karnataka RERA & Listing Verification Notice",
            body: "No real property listings, addresses, prices, ownership claims, or RERA numbers are fabricated here. Independently verify legal title and applicable K-RERA compliance before any transaction.",
            tone: "warning",
          }}
        />
        <RealtyCatalogueBrowser
          division={division}
          basePath="/divisions/realty/properties"
          categories={PROPERTY_CATEGORIES}
          properties={PROPERTY_LISTINGS}
        />
      </main>
      <DivisionFooter division={division} />
    </div>
  );
}
