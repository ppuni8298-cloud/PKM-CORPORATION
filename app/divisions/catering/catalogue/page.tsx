import type { Metadata } from "next";
import { getDivisionById } from "@/lib/config/brand";
import {
  CATERING_CATEGORIES,
  CATERING_CUISINES,
  CATERING_MENU_PREVIEW,
  CATERING_SERVICES_CATALOGUE,
} from "@/lib/catalogue";
import { DivisionFooter } from "@/components/divisions/site";
import { CatalogueHeader, CatalogueHero } from "@/components/catalogue";
import { CateringCatalogueBrowser } from "@/components/catalogue/browsers/CateringCatalogueBrowser";

const division = getDivisionById("catering");

export const metadata: Metadata = {
  title: "PKM Catering — Services & Menu Preview",
  description:
    "Explore wedding, corporate, birthday, institutional, traditional Indian, buffet, customised menu, and bulk catering services from PKM Catering.",
};

export default function CateringCataloguePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CatalogueHeader division={division} sectionLabel="Catering Catalogue" />
      <main className="flex-1">
        <CatalogueHero
          division={division}
          breadcrumbLabel="Catering Catalogue"
          eyebrow="PKM Catering • Services & Menu Preview"
          headline="Catering Services & Illustrative Menu Concepts"
          description="Browse confirmed service categories or explore clearly marked illustrative menu concepts by cuisine and dietary label."
          notice={{
            title: "Illustrative Menu Disclosure",
            body: "Menu concepts are illustrative examples only—not confirmed availability, fixed prices, hygiene certifications, or customer reviews.",
            tone: "warning",
          }}
        />
        <CateringCatalogueBrowser
          division={division}
          basePath="/divisions/catering/catalogue"
          categories={CATERING_CATEGORIES}
          cuisines={CATERING_CUISINES}
          services={CATERING_SERVICES_CATALOGUE}
          menuItems={CATERING_MENU_PREVIEW}
        />
      </main>
      <DivisionFooter division={division} />
    </div>
  );
}
