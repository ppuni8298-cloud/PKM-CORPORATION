"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { BRAND_CONFIG, DIVISIONS } from "@/lib/config/brand";
import { PKMLogo } from "@/components/brand/PKMLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Premium corporate split-panel authentication layout preserving PKM
 * CORPORATIONS midnight-navy, metallic-gold, and royal-blue identity across
 * both dark and light themes.
 */
export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  const reduced = useReducedMotion();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground lg:flex-row">
      {/* Left Brand Showcase Panel (Desktop) */}
      <aside
        aria-label="PKM CORPORATIONS identity"
        className="relative hidden flex-col justify-between overflow-hidden border-r border-gold/20 bg-navy-deep p-10 text-white lg:flex lg:w-[44%] xl:w-[42%] xl:p-14"
      >
        {/* Subtle architectural grid overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #C6CED9 1px, transparent 1px), linear-gradient(to bottom, #C6CED9 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-royal-blue/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <PKMLogo variant="horizontal" surface="dark" className="h-11 w-auto" />
          </Link>
        </div>

        <div className="relative z-10 my-auto space-y-6 py-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold-bright uppercase">
            {BRAND_CONFIG.tagline}
          </p>
          <h2 className="font-display text-3xl font-bold leading-tight text-white xl:text-4xl">
            Unified Account Access Across Every PKM Division.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-silver">
            Sign in securely to manage your {BRAND_CONFIG.companyName} profile,
            contact preferences, and upcoming customer enquiry tools.
          </p>

          <ul className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
            {DIVISIONS.map((division) => (
              <li
                key={division.id}
                className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-silver"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: division.accentToken }}
                  aria-hidden="true"
                />
                <span className="truncate">{division.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center gap-3 border-t border-white/10 pt-5 text-xs text-silver/90">
          <ShieldCheck className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          <span>
            Protected by Supabase Auth, encrypted cookie sessions, and PostgreSQL Row Level Security. No payment data is collected.
          </span>
        </div>
      </aside>

      {/* Right Interactive Form Area */}
      <main className="flex flex-1 flex-col">
        <header className="flex h-[var(--header-height)] items-center justify-between border-b border-border px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              aria-label="Back to Home"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[var(--radius-sm)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Home</span>
            </Link>
            <Link href="/" className="lg:hidden">
              <PKMLogo variant="compact" className="h-8 w-auto" />
            </Link>
          </div>
          <ThemeToggle variant="menu" />
        </header>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 sm:py-12">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[27.5rem] space-y-6"
          >
            <div className="space-y-2">
              <p className="pkm-eyebrow">{eyebrow}</p>
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {title}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>

            <div className="rounded-[var(--radius-xl)] border border-border bg-card p-6 shadow-[var(--shadow-subtle)] sm:p-8">
              {children}
            </div>

            {footer && (
              <div className="text-center text-sm text-muted-foreground">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
