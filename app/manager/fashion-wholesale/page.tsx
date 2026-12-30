import type { Metadata } from "next";
import { DivisionManagerPageShell } from "@/components/phase10/DivisionManagerPageShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "PKM Fashion & Wholesale Manager Dashboard",
  robots: { index: false, follow: false },
};

export default function FashionWholesaleManagerPage() {
  return <DivisionManagerPageShell slug="fashion-wholesale" />;
}
