import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDivisionById } from "@/lib/config/brand";
import { TECH_CATALOGUE } from "@/lib/catalogue";
import { DivisionFooter } from "@/components/divisions/site";
import {
  CatalogueDetailLayout,
  CatalogueHeader,
  FeatureList,
} from "@/components/catalogue";

const division = getDivisionById("technologies");

export function generateStaticParams() {
  return TECH_CATALOGUE.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = TECH_CATALOGUE.find((entry) => entry.slug === slug);
  if (!item) return { title: "Service Not Found" };
  return {
    title: `${item.title} — PKM Technologies`,
    description: item.shortDescription,
  };
}

export default async function TechServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = TECH_CATALOGUE.find((entry) => entry.slug === slug);
  if (!item) notFound();

  const related = TECH_CATALOGUE.filter((entry) =>
    item.relatedSlugs.includes(entry.slug)
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CatalogueHeader division={division} sectionLabel="Service Detail" />
      <CatalogueDetailLayout
        division={division}
        catalogueHref="/divisions/technologies/catalogue"
        catalogueLabel="Service Catalogue"
        item={item}
        relatedItems={related}
        notice={{
          title: "Scope & Quotation Basis",
          body: "No fixed online pricing or unverified achievements are claimed. Every scope, timeline, and quotation is finalized directly after requirement review.",
          tone: "info",
        }}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FeatureList title="Key Features" items={item.features} division={division} />
          <FeatureList title="Typical Deliverables" items={item.deliverables} division={division} />
          <FeatureList title="Suitable For" items={item.suitableFor} division={division} />
          <FeatureList
            title="Development Approach"
            items={item.developmentApproach}
            division={division}
          />
        </div>
      </CatalogueDetailLayout>
      <DivisionFooter division={division} />
    </div>
  );
}
