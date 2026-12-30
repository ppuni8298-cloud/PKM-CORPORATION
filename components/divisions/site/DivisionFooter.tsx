import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  BRAND_CONFIG,
  DIVISIONS,
  type DivisionConfig,
} from "@/lib/config/brand";
import { DIVISION_CATALOGUE_ROUTES } from "@/lib/catalogue/types";
import { PKMLogo } from "@/components/brand/PKMLogo";
import { Container } from "@/components/layout/Container";
import { Divider } from "@/components/ui/divider";

export interface DivisionFooterProps {
  division: DivisionConfig;
}

export function DivisionFooter({ division }: DivisionFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer aria-label={`${division.name} footer`}>
      <div className="dark border-t border-gold/25 bg-navy-deep text-silver [color-scheme:dark]">
        <div
          className="h-[2px] w-full"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${division.accentToken} 35%, #D7AD63 65%, transparent 100%)`,
          }}
          aria-hidden="true"
        />
        <Container className="py-12 sm:py-14">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <Link href="/" className="inline-flex">
                <PKMLogo variant="horizontal" surface="dark" className="h-12 w-auto" />
              </Link>
              <p className="max-w-sm text-sm leading-relaxed text-silver">
                <strong className="font-semibold text-white">{division.name}</strong>{" "}
                is an official division of {BRAND_CONFIG.companyName} (
                {BRAND_CONFIG.location}).
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-gold-bright uppercase hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Return to PKM CORPORATIONS
              </Link>
            </div>

            <div className="lg:col-span-4">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-white uppercase">
                All Five Divisions
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {DIVISIONS.map((item) => (
                  <li key={item.id} className="flex items-center gap-2.5">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: item.accentToken }}
                      aria-hidden="true"
                    />
                    <Link
                      href={item.futureHref}
                      className={
                        item.id === division.id
                          ? "font-semibold text-white"
                          : "text-silver transition-colors hover:text-white"
                      }
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h2 className="font-display text-xs font-semibold tracking-[0.18em] text-white uppercase">
                Enquiries &amp; Contact
              </h2>
              <ul className="mt-4 space-y-2 text-sm text-silver">
                <li>
                  <Link
                    href={DIVISION_CATALOGUE_ROUTES[division.id]}
                    className="font-medium text-gold-bright hover:underline"
                  >
                    {division.id === "realty"
                      ? "Browse Properties"
                      : "Browse Catalogue"}
                  </Link>
                </li>
                <li>{BRAND_CONFIG.location}</li>
                <li className="text-silver/75">Phone: To be published</li>
                <li className="text-silver/75">Email: To be published</li>
                <li className="text-silver/75">WhatsApp: To be configured</li>
              </ul>
            </div>
          </div>

          <Divider className="my-8 bg-white/10" />

          <div className="flex flex-col gap-3 text-xs text-silver/85 sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; {currentYear} {BRAND_CONFIG.copyrightHolder}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/privacy" className="hover:text-white">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-white">
                Terms of Use
              </Link>
              <span className="text-silver/70">No online payments</span>
            </div>
          </div>
        </Container>
      </div>
    </footer>
  );
}
