import {
  CorporateFooter,
  CorporateHeader,
  CorporateWebsite,
} from "@/components/corporate";

/**
 * PKM CORPORATIONS — Official Public Corporate Website (Phase 2).
 *
 * No online payment processing, checkout flows, fabricated statistics,
 * or live unconfigured Supabase writes.
 */
export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <CorporateHeader />
      <CorporateWebsite />
      <CorporateFooter />
    </div>
  );
}
