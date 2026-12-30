import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDivisionById } from "@/lib/config/brand";
import { PROPERTY_LISTINGS } from "@/lib/catalogue";
import { DivisionFooter } from "@/components/divisions/site";
import {
  CatalogueDetailLayout,
  CatalogueHeader,
  FeatureList,
} from "@/components/catalogue";
import { Card } from "@/components/ui/card";

const division = getDivisionById("realty");

export function generateStaticParams() {
  return PROPERTY_LISTINGS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = PROPERTY_LISTINGS.find((entry) => entry.slug === slug);
  if (!item) return { title: "Property Not Found" };
  return {
    title: `${item.title} — PKM Realty`,
    description: item.shortDescription,
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = PROPERTY_LISTINGS.find((entry) => entry.slug === slug);
  if (!item) notFound();

  const related = PROPERTY_LISTINGS.filter((entry) =>
    item.relatedSlugs.includes(entry.slug)
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CatalogueHeader division={division} sectionLabel="Property Schema" />
      <CatalogueDetailLayout
        division={division}
        catalogueHref="/divisions/realty/properties"
        catalogueLabel="Properties"
        item={item}
        relatedItems={related}
        notice={{
          title: "Illustrative Schema Demo — Not a Real Property Listing",
          body: item.complianceNote,
          tone: "warning",
        }}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <p className="text-xs text-muted-foreground uppercase">Property Type</p>
            <p className="mt-1.5 font-display text-base font-semibold text-foreground">
              {item.propertyType}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground uppercase">Transaction</p>
            <p className="mt-1.5 font-display text-base font-semibold text-foreground capitalize">
              {item.transactionType}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground uppercase">Verification Status</p>
            <p className="mt-1.5 font-display text-base font-semibold text-warning-foreground capitalize">
              {item.verificationStatus.replace("-", " ")}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground uppercase">Verified Price</p>
            <p className="mt-1.5 font-display text-base font-semibold text-muted-foreground">
              {item.verifiedPriceLabel ?? "Not published (Demo)"}
            </p>
          </Card>
        </div>

        <Card className="p-5 text-sm text-muted-foreground">
          <p className="font-display font-semibold text-foreground">Location</p>
          <p className="mt-1">{item.location}</p>
        </Card>

        <FeatureList
          title="Supported Listing Schema Capabilities"
          items={item.features}
          division={division}
          columns={2}
        />
      </CatalogueDetailLayout>
      <DivisionFooter division={division} />
    </div>
  );
}
