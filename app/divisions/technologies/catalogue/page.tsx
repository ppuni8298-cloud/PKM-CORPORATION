import type { Metadata } from "next";
import { getDivisionById } from "@/lib/config/brand";
import { TECH_CATALOGUE, TECH_CATEGORIES } from "@/lib/catalogue";
import { DivisionFooter } from "@/components/divisions/site";
import { CatalogueHeader, CatalogueHero } from "@/components/catalogue";
import { ServiceCatalogueBrowser } from "@/components/catalogue/browsers/ServiceCatalogueBrowser";

const division = getDivisionById("technologies");

export const metadata: Metadata = {
  title: "PKM Technologies — Service Catalogue",
  description:
    "Explore website development, web applications, custom software, mobile apps, UI/UX design, enquiry-only e-commerce, cloud solutions, and consulting from PKM Technologies.",
};

export default function TechnologiesCataloguePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CatalogueHeader division={division} sectionLabel="Service Catalogue" />
      <main className="flex-1">
        <CatalogueHero
          division={division}
          breadcrumbLabel="Service Catalogue"
          eyebrow="PKM Technologies • Service Catalogue"
          headline="Digital Engineering & Software Services"
          description="Browse all ten core technology service categories. Request a tailored quotation directly—no fixed invented pricing or unverified claims."
          notice={{
            title: "Enquiry-Only Scope",
            body: "All e-commerce builds and services are scoped and quoted directly. No online payments or checkout exist.",
            tone: "info",
          }}
        />
        <ServiceCatalogueBrowser
          division={division}
          basePath="/divisions/technologies/catalogue"
          categories={TECH_CATEGORIES}
          items={TECH_CATALOGUE}
          searchPlaceholder="Search technology services..."
          ctaTitle="Need a Custom Technology Solution?"
          ctaDescription="Describe your website, portal, app, or consulting scope for a clear technical discussion and quotation."
          ctaButtonLabel="Request Quotation"
        />
      </main>
      <DivisionFooter division={division} />
    </div>
  );
}
