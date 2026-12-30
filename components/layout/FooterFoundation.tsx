import * as React from "react";
import Link from "next/link";
import { BRAND_CONFIG, DIVISIONS } from "@/lib/config/brand";
import { PKMLogo } from "@/components/brand/PKMLogo";
import { Container } from "./Container";
import { Divider } from "@/components/ui/divider";

export interface FooterFoundationProps {
  className?: string;
}

/**
 * Corporate Footer Foundation.
 *
 * Displays parent PKM CORPORATIONS branding, Bengaluru headquarters note,
 * all five official division names, and explicit Phase 1 status.
 * Contains no payment logos or checkout links.
 */
export function FooterFoundation({ className }: FooterFoundationProps) {
  return (
    <footer
      className={className}
      aria-label="PKM CORPORATIONS footer"
    >
      <div className="dark border-t border-gold/20 bg-navy-deep text-silver [color-scheme:dark]">
        <div className="pkm-gold-rule h-[2px] w-full opacity-80" aria-hidden="true" />
        <Container className="py-12 sm:py-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <PKMLogo variant="horizontal" surface="dark" className="h-14 w-auto" />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-silver">
                {BRAND_CONFIG.companyName} unites five specialized divisions under one
                parent corporate identity, serving both individual customers and
                enterprise clients from {BRAND_CONFIG.location}.
              </p>
              <p className="mt-3 text-xs tracking-[0.14em] text-gold-bright uppercase">
                Direct Enquiry &bull; Quotation &bull; WhatsApp &bull; Call
              </p>
            </div>

            <div>
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-white uppercase">
                Official Divisions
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
                      href="#divisions"
                      className="text-silver transition-colors hover:text-white"
                    >
                      {division.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-white uppercase">
                Design System
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { label: "Brand Identity", href: "#brand" },
                  { label: "Colour Tokens", href: "#tokens" },
                  { label: "Typography", href: "#typography" },
                  { label: "UI Components", href: "#components" },
                  { label: "Media Foundation", href: "#media" },
                  { label: "Architecture", href: "#architecture" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-silver transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Divider className="my-8 bg-white/10" />

          <div className="flex flex-col gap-3 text-xs text-silver/85 sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; {new Date().getFullYear()} {BRAND_CONFIG.copyrightHolder}. All rights reserved.
            </p>
            <p>
              Phase 1 Foundation &bull; No online payment processing &bull; {BRAND_CONFIG.tagline}
            </p>
          </div>
        </Container>
      </div>
    </footer>
  );
}
