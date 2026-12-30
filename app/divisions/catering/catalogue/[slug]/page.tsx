import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDivisionById } from "@/lib/config/brand";
import {
  CATERING_MENU_PREVIEW,
  CATERING_SERVICES_CATALOGUE,
} from "@/lib/catalogue";
import { DivisionFooter } from "@/components/divisions/site";
import {
  CatalogueDetailLayout,
  CatalogueHeader,
  FeatureList,
} from "@/components/catalogue";
import { Card } from "@/components/ui/card";

const division = getDivisionById("catering");
const ALL_CATERING = [...CATERING_SERVICES_CATALOGUE, ...CATERING_MENU_PREVIEW];

export function generateStaticParams() {
  return ALL_CATERING.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = ALL_CATERING.find((entry) => entry.slug === slug);
  if (!item) return { title: "Catering Item Not Found" };
  return {
    title: `${item.title} — PKM Catering`,
    description: item.shortDescription,
  };
}

export default async function CateringDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = ALL_CATERING.find((entry) => entry.slug === slug);
  if (!item) notFound();

  const related = ALL_CATERING.filter((entry) =>
    item.relatedSlugs.includes(entry.slug)
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CatalogueHeader division={division} sectionLabel="Catering Detail" />
      <CatalogueDetailLayout
        division={division}
        catalogueHref="/divisions/catering/catalogue"
        catalogueLabel="Catering Catalogue"
        item={item}
        relatedItems={related}
        notice={
          item.kind === "catering-menu-item"
            ? {
                title: "Illustrative Menu Concept Only",
                body: "Not a confirmed dish listing, fixed price, or hygiene certification claim. Final menus are confirmed directly during enquiry consultation.",
                tone: "warning",
              }
            : {
                title: "Custom Quotation Basis",
                body: "No invented package prices or customer reviews are displayed. Quotations depend on occasion, menu scope, and headcount.",
                tone: "info",
              }
        }
      >
        {item.kind === "catering-service" ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <FeatureList title="Highlights" items={item.highlights} division={division} />
            <FeatureList title="Service Formats" items={item.serviceFormats} division={division} />
            <FeatureList title="Suitable For" items={item.suitableFor} division={division} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card className="p-6">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Cuisine Category
              </p>
              <p className="mt-2 font-display text-lg font-semibold text-foreground">
                {item.cuisine}
              </p>
            </Card>
            <Card className="p-6">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Dietary Label
              </p>
              <p className="mt-2 font-display text-lg font-semibold text-foreground capitalize">
                {item.dietary === "veg"
                  ? "Vegetarian"
                  : item.dietary === "non-veg"
                    ? "Non-Vegetarian"
                    : "Customisable"}
              </p>
            </Card>
            <Card className="p-6">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Format
              </p>
              <p className="mt-2 font-display text-lg font-semibold text-foreground">
                {item.courseType}
              </p>
            </Card>
          </div>
        )}

        <Card className="p-6 text-sm leading-relaxed text-muted-foreground">
          <p className="font-display font-semibold text-foreground">
            Customisation Note
          </p>
          <p className="mt-1.5">{item.customisationNote}</p>
        </Card>
      </CatalogueDetailLayout>
      <DivisionFooter division={division} />
    </div>
  );
}
