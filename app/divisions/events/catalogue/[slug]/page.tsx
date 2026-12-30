import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDivisionById } from "@/lib/config/brand";
import { EVENTS_CATALOGUE } from "@/lib/catalogue";
import { DivisionFooter } from "@/components/divisions/site";
import {
  CatalogueDetailLayout,
  CatalogueHeader,
  FeatureList,
} from "@/components/catalogue";
import { Card } from "@/components/ui/card";

const division = getDivisionById("events");

export function generateStaticParams() {
  return EVENTS_CATALOGUE.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = EVENTS_CATALOGUE.find((entry) => entry.slug === slug);
  if (!item) return { title: "Event Service Not Found" };
  return {
    title: `${item.title} — PKM Events`,
    description: item.shortDescription,
  };
}

export default async function EventServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = EVENTS_CATALOGUE.find((entry) => entry.slug === slug);
  if (!item) notFound();

  const related = EVENTS_CATALOGUE.filter((entry) =>
    item.relatedSlugs.includes(entry.slug)
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CatalogueHeader division={division} sectionLabel="Event Detail" />
      <CatalogueDetailLayout
        division={division}
        catalogueHref="/divisions/events/catalogue"
        catalogueLabel="Event Catalogue"
        item={item}
        relatedItems={related}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FeatureList
            title="Planning Capabilities"
            items={item.planningCapabilities}
            division={division}
          />
          <FeatureList
            title="Potential Arrangements"
            items={item.arrangements}
            division={division}
          />
          <FeatureList
            title="Service Highlights"
            items={item.highlights}
            division={division}
          />
          <FeatureList
            title="Suitable Event Types"
            items={item.suitableEventTypes}
            division={division}
          />
        </div>
        <Card className="p-6 text-sm leading-relaxed text-muted-foreground">
          <p className="font-display font-semibold text-foreground">
            Customisation Information
          </p>
          <p className="mt-1.5">{item.customisationNote}</p>
        </Card>
      </CatalogueDetailLayout>
      <DivisionFooter division={division} />
    </div>
  );
}
