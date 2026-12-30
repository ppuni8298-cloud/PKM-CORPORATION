import type { Metadata } from "next";
import { getDivisionById } from "@/lib/config/brand";
import { FASHION_CATEGORIES, FASHION_PRODUCTS } from "@/lib/catalogue";
import { DivisionFooter } from "@/components/divisions/site";
import { CatalogueHeader, CatalogueHero } from "@/components/catalogue";
import { FashionCatalogueBrowser } from "@/components/catalogue/browsers/FashionCatalogueBrowser";

const division = getDivisionById("fashion-wholesale");

export const metadata: Metadata = {
  title: "PKM Fashion & Wholesale — Apparel Catalogue",
  description:
    "Browse men's, women's, casual, formal, ethnic, traditional, western, wholesale, and bulk apparel categories from PKM Fashion & Wholesale. Enquiry-only—no online checkout.",
};

export default function FashionCataloguePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CatalogueHeader division={division} sectionLabel="Fashion Catalogue" />
      <main className="flex-1">
        <CatalogueHero
          division={division}
          breadcrumbLabel="Catalogue"
          eyebrow="PKM Fashion & Wholesale • Apparel Catalogue"
          headline="Men's, Women's & Wholesale Collections"
          description="Browse illustrative apparel categories across retail and B2B wholesale supply channels. Every enquiry receives direct confirmation and quotation."
          notice={{
            title: "Catalogue & Enquiry Only",
            body: "Entries below are illustrative previews—no fabricated inventory, brands, prices, shopping cart, checkout, or online payment processing.",
            tone: "info",
          }}
        />
        <FashionCatalogueBrowser
          division={division}
          basePath="/divisions/fashion-wholesale/catalogue"
          categories={FASHION_CATEGORIES}
          products={FASHION_PRODUCTS}
        />
      </main>
      <DivisionFooter division={division} />
    </div>
  );
}
