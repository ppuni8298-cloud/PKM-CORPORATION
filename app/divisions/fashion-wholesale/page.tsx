import type { Metadata } from "next";
import { DIVISION_PAGES } from "@/lib/config/division-pages";
import { DivisionPageView } from "@/components/divisions/site";

const content = DIVISION_PAGES["fashion-wholesale"];

export const metadata: Metadata = {
  title: content.seoTitle,
  description: content.seoDescription,
  keywords: [...content.keywords],
  openGraph: {
    title: content.seoTitle,
    description: content.seoDescription,
    type: "website",
    images: [{ url: "/images/divisions/fashion-wholesale-poster.svg" }],
  },
};

export default function FashionWholesaleDivisionPage() {
  return <DivisionPageView content={content} />;
}
