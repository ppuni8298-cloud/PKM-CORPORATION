import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDivisionById } from "@/lib/config/brand";
import { FASHION_PRODUCTS } from "@/lib/catalogue";
import { DivisionFooter } from "@/components/divisions/site";
import {
  CatalogueDetailLayout,
  CatalogueHeader,
} from "@/components/catalogue";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const division = getDivisionById("fashion-wholesale");

export function generateStaticParams() {
  return FASHION_PRODUCTS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = FASHION_PRODUCTS.find((entry) => entry.slug === slug);
  if (!item) return { title: "Product Not Found" };
  return {
    title: `${item.title} — PKM Fashion & Wholesale`,
    description: item.shortDescription,
  };
}

export default async function FashionProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = FASHION_PRODUCTS.find((entry) => entry.slug === slug);
  if (!item) notFound();

  const related = FASHION_PRODUCTS.filter((entry) =>
    item.relatedSlugs.includes(entry.slug)
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CatalogueHeader division={division} sectionLabel="Product Preview" />
      <CatalogueDetailLayout
        division={division}
        catalogueHref="/divisions/fashion-wholesale/catalogue"
        catalogueLabel="Fashion Catalogue"
        item={item}
        relatedItems={related}
        notice={{
          title: "Illustrative Catalogue Entry — No Cart or Checkout",
          body: "No live stock, brand labels, or prices are claimed. Retail and wholesale availability are confirmed directly upon enquiry.",
          tone: "info",
        }}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5">
            <p className="text-xs text-muted-foreground uppercase">Collection</p>
            <p className="mt-1.5 font-display text-base font-semibold text-foreground capitalize">
              {item.collection === "men"
                ? "Men's Collection"
                : item.collection === "women"
                  ? "Women's Collection"
                  : "Unisex / Bulk"}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground uppercase">Sizes</p>
            <p className="mt-1.5 text-sm font-medium text-foreground">
              {item.verifiedSizes?.join(", ") ?? "Confirmed on enquiry"}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground uppercase">Colours</p>
            <p className="mt-1.5 text-sm font-medium text-foreground">
              {item.verifiedColors?.join(", ") ?? "Confirmed on enquiry"}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground uppercase">Enquiry Channels</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.retailEnquiryAvailable && <Badge variant="outline">Retail</Badge>}
              {item.wholesaleEnquiryAvailable && <Badge variant="gold">Wholesale / Bulk</Badge>}
            </div>
          </Card>
        </div>

        <Card className="p-5 text-sm text-muted-foreground">
          <p className="font-display font-semibold text-foreground">
            Fabric &amp; Availability Note
          </p>
          <p className="mt-1">{item.fabricNote}</p>
        </Card>
      </CatalogueDetailLayout>
      <DivisionFooter division={division} />
    </div>
  );
}
