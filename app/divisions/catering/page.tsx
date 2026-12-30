import type { Metadata } from "next";
import { DIVISION_PAGES } from "@/lib/config/division-pages";
import { DivisionPageView } from "@/components/divisions/site";

const content = DIVISION_PAGES.catering;

export const metadata: Metadata = {
  title: content.seoTitle,
  description: content.seoDescription,
  keywords: [...content.keywords],
  openGraph: {
    title: content.seoTitle,
    description: content.seoDescription,
    type: "website",
    images: [{ url: "/images/divisions/catering-poster.svg" }],
  },
};

export default function CateringDivisionPage() {
  return <DivisionPageView content={content} />;
}
