"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Bookmark,
  Clock,
  FileSpreadsheet,
  FolderLock,
  Inbox,
  Loader2,
  ShieldCheck,
  User,
} from "lucide-react";
import { DIVISIONS } from "@/lib/config/brand";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { AuthenticatedProfile } from "@/lib/auth/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface OverviewData {
  stats: {
    enquiriesTotal: number | null;
    quotationsTotal: number | null;
    quotationsAwaitingResponse: number | null;
    unreadNotifications: number | null;
    documentsTotal: number | null;
    savedItemsTotal: number | null;
  };
  pendingMigrations: {
    phase7QuotationsAndNotifications: boolean;
    phase8SavedItems: boolean;
  };
  recentActivity: Array<{
    id: string;
    kind: "enquiry" | "quotation" | "document" | "notification";
    title: string;
    subtitle: string;
    href: string;
    createdAt: string;
  }>;
}

export function CustomerDashboardClient({
  profile,
}: {
  profile: AuthenticatedProfile;
}) {
  const reduced = useReducedMotion();
  const [data, setData] = React.useState<OverviewData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    fetch("/api/account/overview", { cache: "no-store" })
      .then(async (r) => ({ ok: r.ok, json: await r.json() }))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok || !json.ok) {
          setError(json?.error?.message ?? "Unable to load live dashboard metrics.");
        } else {
          setData(json.data as OverviewData);
        }
      })
      .catch(() => {
        if (active) setError("Network error loading dashboard summary.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const initials = profile.fullName
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const fmtStat = (v: number | null | undefined) =>
    loading ? "…" : v === null || v === undefined ? "—" : String(v);

  const kpis = [
    {
      label: "My Enquiries",
      value: fmtStat(data?.stats.enquiriesTotal),
      href: "/account/enquiries",
      icon: Inbox,
      hint: "Live Supabase records",
    },
    {
      label: "Quotations",
      value: fmtStat(data?.stats.quotationsTotal),
      href: "/account/quotations",
      icon: FileSpreadsheet,
      hint:
        data?.pendingMigrations.phase7QuotationsAndNotifications
          ? "Pending Phase 7 migration"
          : "Shared by PKM team",
    },
    {
      label: "Private Documents",
      value: fmtStat(data?.stats.documentsTotal),
      href: "/account/documents",
      icon: FolderLock,
      hint: "Encrypted private bucket",
    },
    {
      label: "Saved Items",
      value: fmtStat(data?.stats.savedItemsTotal),
      href: "/account/saved",
      icon: Bookmark,
      hint:
        data?.pendingMigrations.phase8SavedItems
          ? "Pending Phase 8 migration"
          : "Across 5 divisions",
    },
    {
      label: "Unread Alerts",
      value: fmtStat(data?.stats.unreadNotifications),
      href: "/account/notifications",
      icon: Bell,
      hint:
        data?.pendingMigrations.phase7QuotationsAndNotifications
          ? "Pending Phase 7 migration"
          : "In-app notifications",
    },
  ];

  const hasPending =
    data &&
    (data.pendingMigrations.phase7QuotationsAndNotifications ||
      data.pendingMigrations.phase8SavedItems);

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-gold/25 bg-navy-midnight p-6 text-white shadow-[var(--shadow-subtle)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-royal-blue/20 blur-3xl"
        />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-gold/60 bg-navy-deep">
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.fullName} avatar`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-gold-bright">
                  {initials || "PK"}
                </div>
              )}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                  Welcome back, {profile.fullName}
                </h2>
                <Badge variant="gold">{ROLE_LABELS[profile.role]}</Badge>
              </div>
              <p className="text-xs text-silver sm:text-sm">
                {profile.email}
                {profile.companyName ? ` • ${profile.companyName}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button asChild size="sm" variant="primary">
              <Link href="/#contact">New Enquiry</Link>
            </Button>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="border-white/25 bg-white/5 text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/account/profile">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Profile
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Honest Pending Migration Notice */}
      {hasPending && (
        <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft px-4 py-3 text-xs leading-relaxed text-warning-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>Honest Status:</strong> Statistics showing <strong>—</strong>{" "}
            depend on pending additive database migrations (
            {data.pendingMigrations.phase7QuotationsAndNotifications
              ? "Phase 7 quotations/notifications"
              : ""}
            {data.pendingMigrations.phase7QuotationsAndNotifications &&
            data.pendingMigrations.phase8SavedItems
              ? " and "
              : ""}
            {data.pendingMigrations.phase8SavedItems ? "Phase 8 saved items" : ""}
            ). No placeholder or invented numbers are shown.
          </p>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} href={kpi.href} className="group block">
              <Card className="flex h-full flex-col justify-between gap-3 p-4 transition-colors hover:border-gold/45">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-border bg-secondary text-gold-foreground">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-display text-2xl font-bold text-foreground">
                    {kpi.value}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground group-hover:text-primary">
                    {kpi.label}
                  </p>
                  <p className="text-[0.68rem] text-muted-foreground">
                    {kpi.hint}
                  </p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Main Split: Activity & Pending Actions / Division Quick Links */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="space-y-4 p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">
                Recent Account Activity
              </h3>
              <p className="text-xs text-muted-foreground">
                Live updates from your enquiries, quotations, and private vault.
              </p>
            </div>
            <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
              Loading live activity...
            </div>
          ) : !data || data.recentActivity.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No recent activity yet. Submit an enquiry or upload a document to
              get started.
            </div>
          ) : (
            <ul className="space-y-2.5">
              {data.recentActivity.map((act) => (
                <li key={act.id}>
                  <Link
                    href={act.href}
                    className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-secondary/40 px-4 py-3 text-xs transition-colors hover:border-gold/40 hover:bg-accent"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {act.title}
                      </p>
                      <p className="text-muted-foreground">{act.subtitle}</p>
                    </div>
                    <span className="shrink-0 text-[0.7rem] text-muted-foreground">
                      {new Date(act.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-5 lg:col-span-5">
          {/* Pending Actions */}
          <Card className="space-y-3 p-6">
            <h3 className="font-display text-base font-semibold text-foreground">
              Pending Actions
            </h3>
            {data &&
            data.stats.quotationsAwaitingResponse !== null &&
            data.stats.quotationsAwaitingResponse > 0 ? (
              <Link
                href="/account/quotations"
                className="flex items-center justify-between rounded-[var(--radius-md)] border border-gold/40 bg-gold-soft px-4 py-3 text-xs font-medium text-gold-foreground"
              >
                <span>
                  {data.stats.quotationsAwaitingResponse} quotation(s) awaiting
                  your response
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <p className="text-xs text-muted-foreground">
                No urgent customer actions pending right now.
              </p>
            )}
            <div className="flex items-center gap-2 border-t border-border pt-3 text-[0.72rem] text-muted-foreground">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>
                All business interactions happen directly via enquiries and
                quotations. Zero online payments collected.
              </span>
            </div>
          </Card>

          {/* Explore Five Divisions */}
          <Card className="space-y-3 p-6">
            <h3 className="font-display text-base font-semibold text-foreground">
              Explore PKM Divisions
            </h3>
            <ul className="space-y-1.5">
              {DIVISIONS.map((div) => (
                <li key={div.id}>
                  <Link
                    href={div.futureHref}
                    className="flex items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: div.accentToken }}
                        aria-hidden="true"
                      />
                      {div.name}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
