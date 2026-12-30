import type { Metadata } from "next";
import { HeaderFoundation } from "@/components/layout/HeaderFoundation";
import { FooterFoundation } from "@/components/layout/FooterFoundation";
import { DesignSystemShowcase } from "@/components/showcase/DesignSystemShowcase";
import { getSupabaseConfigurationStatus } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Design System Preview",
  description:
    "Internal Phase 1 brand identity, token system, media foundation, and reusable UI component showcase for PKM CORPORATIONS.",
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Preserved Phase 1 Design System Showcase route (`/design-system`).
 */
export default function DesignSystemPage() {
  const supabaseStatus = getSupabaseConfigurationStatus();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <HeaderFoundation />
      <DesignSystemShowcase supabaseStatus={supabaseStatus} />
      <FooterFoundation />
    </div>
  );
}
