import type { Metadata } from "next";
import { getDivisionById } from "@/lib/config/brand";
import { EVENTS_CATALOGUE, EVENT_CATEGORIES } from "@/lib/catalogue";
import { DivisionFooter } from "@/components/divisions/site";
import { CatalogueHeader, CatalogueHero } from "@/components/catalogue";
import { ServiceCatalogueBrowser } from "@/components/catalogue/browsers/ServiceCatalogueBrowser";

const division = getDivisionById("events");

export const metadata: Metadata = {
  title: "PKM Events — Event Service Catalogue",
  description:
    "Explore corporate events, weddings, conferences, seminars, product launches, private parties, college events, exhibitions, and stage management from PKM Events.",
};

export default function EventsCataloguePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CatalogueHeader division={division} sectionLabel="Event Catalogue" />
      <main className="flex-1">
        <CatalogueHero
          division={division}
          breadcrumbLabel="Event Catalogue"
          eyebrow="PKM Events • Service Catalogue"
          headline="Event Planning & Management Catalogue"
          description="Filter ten event service categories across corporate, institutional, exhibition, and private celebrations—with transparent enquiry-based quotations."
          notice={{
            title: "Custom Quotation Notice",
            body: "No fabricated package prices, client names, or unverified past event claims are listed.",
            tone: "info",
          }}
        />
        <ServiceCatalogueBrowser
          division={division}
          basePath="/divisions/events/catalogue"
          categories={EVENT_CATEGORIES}
          items={EVENTS_CATALOGUE}
          searchPlaceholder="Search event services..."
          ctaTitle="Planning an Upcoming Event?"
          ctaDescription="Share your event type, tentative date, venue preference, and approximate guest count for a tailored quotation."
          ctaButtonLabel="Request Event Quotation"
        />
      </main>
      <DivisionFooter division={division} />
    </div>
  );
}
