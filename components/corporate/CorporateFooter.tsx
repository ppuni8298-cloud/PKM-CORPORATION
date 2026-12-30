import * as React from "react";
import Link from "next/link";
import { Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { BRAND_CONFIG, DIVISIONS } from "@/lib/config/brand";
import { CORPORATE_NAV_ITEMS } from "@/lib/config/corporate";
import { PKMLogo } from "@/components/brand/PKMLogo";
import { Container } from "@/components/layout/Container";
import { Divider } from "@/components/ui/divider";

export interface CorporateFooterProps {
  basePath?: "" | "/";
}

/**
 * Official Public Corporate Footer for PKM CORPORATIONS.
 *
 * Uses dynamic copyright year, links all 5 official divisions, includes
 * honest contact placeholders (no invented phone/email data), and links
 * to real /privacy and /terms pages. Zero payment logos or links.
 */
export function CorporateFooter({ basePath = "" }: CorporateFooterProps) {
  const resolveHref = (href: string) =>
    href.startsWith("#") ? `${basePath}${href}` : href;
  const currentYear = new Date().getFullYear();

  return (
    <footer aria-label="PKM CORPORATIONS corporate footer">
      <div className="dark border-t border-gold/25 bg-navy-deep text-silver [color-scheme:dark]">
        <div
          className="pkm-gold-rule h-[2px] w-full opacity-85"
          aria-hidden="true"
        />

        <Container className="py-14 sm:py-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Parent Brand */}
            <div className="lg:col-span-4">
              <PKMLogo
                variant="horizontal"
                surface="dark"
                className="h-14 w-auto"
              />
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-silver">
                One parent corporate identity uniting five specialized business
                divisions serving individual customers and enterprise partners
                from {BRAND_CONFIG.location}.
              </p>
              <p className="mt-4 font-display text-xs font-semibold tracking-[0.18em] text-gold-bright uppercase">
                {BRAND_CONFIG.tagline}
              </p>
            </div>

            {/* Company Navigation */}
            <div className="lg:col-span-2">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-white uppercase">
                Company
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {CORPORATE_NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={resolveHref(item.href)}
                      className="text-silver transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Official Divisions */}
            <div className="lg:col-span-3">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-white uppercase">
                Business Divisions
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {DIVISIONS.map((division) => (
                  <li key={division.id} className="flex items-center gap-2.5">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: division.accentToken }}
                      aria-hidden="true"
                    />
                    <Link
                      href={division.futureHref}
                      className="text-silver transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {division.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Honest Contact Placeholders */}
            <div className="lg:col-span-3">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-white uppercase">
                Direct Enquiries
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-silver">
                <li className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-bright"
                    aria-hidden="true"
                  />
                  <span>{BRAND_CONFIG.location}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-bright"
                    aria-hidden="true"
                  />
                  <span className="text-silver/80">
                    Phone: To be published
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-bright"
                    aria-hidden="true"
                  />
                  <span className="text-silver/80">
                    Email: To be published
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MessageSquare
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-bright"
                    aria-hidden="true"
                  />
                  <span className="text-silver/80">
                    WhatsApp: To be configured
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <Divider className="my-10 bg-white/10" />

          <div className="flex flex-col gap-4 text-xs text-silver/85 sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; {currentYear} {BRAND_CONFIG.copyrightHolder}. All rights
              reserved.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link
                href="/privacy"
                className="transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Terms of Use
              </Link>
              <span className="text-silver/70">
                Direct enquiry &amp; quotation &bull; No online payments
              </span>
            </div>
          </div>
        </Container>
      </div>
    </footer>
  );
}
