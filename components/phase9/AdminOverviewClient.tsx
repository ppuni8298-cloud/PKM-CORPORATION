"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Building2,
  ClipboardCheck,
  FileSpreadsheet,
  Inbox,
  Loader2,
  RefreshCw,
  ScrollText,
  ShieldCheck,
  Target,
  UserCheck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { AppRole } from "@/lib/supabase/types";

interface DivisionActivity {
  id: string;
  slug: string;
  name: string;
  isActive: boolean;
  enquiries: number | null;
  leads: number | null;
  quotations: number | null;
}

interface RecentActivityItem {
  id: string;
  action: string;
  entity_type: string;
  actor_role: string | null;
  created_at: string;
}

interface OverviewPayload {
  scope: "all-divisions" | "assigned-division";
  stats: {
    totalCustomers: number | null;
    totalStaff: number | null;
    totalEnquiries: number | null;
    activeLeads: number | null;
    totalQuotations: number | null;
    pendingApprovals: number | null;
    pendingPropertyVerifications: number | null;
  };
  pendingMigrations: {
    phase7Tables: boolean;
  };
  divisionActivity: DivisionActivity[];
  recentActivity: RecentActivityItem[];
}

export interface AdminOverviewClientProps {
  role: AppRole;
}

function fmtMetric(val: number | null): string {
  return val === null ? "—" : val.toLocaleString("en-IN");
}

function formatAction(action: string): string {
  return action
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function AdminOverviewClient({ role }: AdminOverviewClientProps) {
  const [data, setData] = React.useState<OverviewPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load overview metrics.");
      } else {
        setData(json.data as OverviewPayload);
      }
    } catch {
      setError("Network error while loading central admin overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  if (loading) {
    return (
      <Card className="flex items-center justify-center gap-2 py-14 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
        Loading live control centre metrics...
      </Card>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Overview unavailable"
        description={error ?? "Unable to retrieve live dashboard metrics."}
        action={
          <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </Button>
        }
      />
    );
  }

  const isCentral = data.scope === "all-divisions";

  const kpis = [
    {
      label: "Total Customers",
      value: data.stats.totalCustomers,
      href: isCentral ? "/admin/users?role=customer" : "/admin/enquiries",
      icon: Users,
      note: isCentral ? "Registered customer profiles" : "Central admin metric",
    },
    {
      label: "Total Staff",
      value: data.stats.totalStaff,
      href: isCentral ? "/admin/users" : "/admin/enquiries",
      icon: UserCheck,
      note: isCentral ? "Admins & division managers" : "Central admin metric",
    },
    {
      label: "Total Enquiries",
      value: data.stats.totalEnquiries,
      href: "/admin/enquiries",
      icon: Inbox,
      note: "Active incoming records",
    },
    {
      label: "Active Leads",
      value: data.stats.activeLeads,
      href: "/admin/leads",
      icon: Target,
      note: data.pendingMigrations.phase7Tables ? "Pending Phase 7 SQL" : "Open pipeline records",
    },
    {
      label: "Total Quotations",
      value: data.stats.totalQuotations,
      href: "/admin/quotations",
      icon: FileSpreadsheet,
      note: data.pendingMigrations.phase7Tables ? "Pending Phase 7 SQL" : "All business quotations",
    },
    {
      label: "Pending Approvals",
      value: data.stats.pendingApprovals,
      href: "/admin/quotations",
      icon: ClipboardCheck,
      note: data.pendingMigrations.phase7Tables ? "Pending Phase 7 SQL" : "Awaiting sign-off",
    },
  ];

  const alerts: Array<{
    id: string;
    tone: "warning" | "info" | "gold";
    title: string;
    description: string;
    href?: string;
    cta?: string;
  }> = [];

  if (data.pendingMigrations.phase7Tables) {
    alerts.push({
      id: "phase7-migration",
      tone: "warning",
      title: "Phase 7 database migration pending",
      description:
        "Tables for leads, quotations, and notifications are not yet installed in Supabase. Metrics show — until migration 20261230000200_phase7_leads_quotations.sql is applied.",
      href: "/admin/enquiries",
      cta: "Open enquiries",
    });
  }

  if (
    data.stats.pendingPropertyVerifications !== null &&
    data.stats.pendingPropertyVerifications > 0
  ) {
    alerts.push({
      id: "property-verifications",
      tone: "gold",
      title: `${data.stats.pendingPropertyVerifications} propert${
        data.stats.pendingPropertyVerifications === 1 ? "y awaits" : "ies await"
      } verification`,
      description:
        "Karnataka RERA compliance requires verified status before publishing real-estate listings as active.",
      href: "/admin/catalogue",
      cta: "Review catalogue",
    });
  }

  if (data.stats.pendingApprovals !== null && data.stats.pendingApprovals > 0) {
    alerts.push({
      id: "quotation-approvals",
      tone: "gold",
      title: `${data.stats.pendingApprovals} quotation${
        data.stats.pendingApprovals === 1 ? "" : "s"
      } awaiting approval`,
      description: "Authorized reviewers can approve or request revisions inside Quotations.",
      href: "/admin/quotations",
      cta: "Review quotations",
    });
  }

  const maxEnq = Math.max(
    1,
    ...data.divisionActivity.map((d) => d.enquiries ?? 0)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="gold">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            {ROLE_LABELS[role]}
          </Badge>
          <Badge variant="outline">
            {isCentral ? "Scope: All 5 Divisions" : "Scope: Assigned Division"}
          </Badge>
          <Badge variant="default">Direct Quotation Model (No Online Payments)</Badge>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {alerts.length > 0 && (
        <div className="space-y-2.5">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex flex-col gap-3 rounded-[var(--radius-md)] border p-4 sm:flex-row sm:items-center sm:justify-between ${
                alert.tone === "warning"
                  ? "border-warning/35 bg-warning-soft text-warning-foreground"
                  : alert.tone === "gold"
                  ? "border-gold/35 bg-gold-soft text-gold-foreground"
                  : "border-info/35 bg-info-soft text-info-foreground"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {alert.tone === "warning" ? (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold">{alert.title}</p>
                  <p className="text-xs opacity-90">{alert.description}</p>
                </div>
              </div>
              {alert.href && alert.cta && (
                <Button asChild size="sm" variant="outline" className="shrink-0 self-start sm:self-center">
                  <Link href={alert.href}>{alert.cta}</Link>
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.04 }}
            >
              <Link href={kpi.href} className="group block h-full">
                <Card className="flex h-full flex-col justify-between gap-4 p-5 transition-colors hover:border-gold/45">
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border bg-secondary text-gold-foreground">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-3xl font-bold tracking-tight text-foreground">
                      {fmtMetric(kpi.value)}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="flex items-center gap-1 font-display text-sm font-semibold text-foreground">
                      {kpi.label}
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </p>
                    <p className="text-xs text-muted-foreground">{kpi.note}</p>
                  </div>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="space-y-4 p-5 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">
                Division-Wise Activity
              </h2>
              <p className="text-xs text-muted-foreground">
                Live counts across all five official PKM CORPORATIONS divisions.
              </p>
            </div>
            {isCentral && (
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/divisions">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Manage Divisions
                </Link>
              </Button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2.5 pr-3 font-medium">Division</th>
                  <th className="py-2.5 px-2 font-medium">Status</th>
                  <th className="py-2.5 px-2 text-right font-medium">Enquiries</th>
                  <th className="py-2.5 px-2 text-right font-medium">Leads</th>
                  <th className="py-2.5 pl-2 text-right font-medium">Quotations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {data.divisionActivity.map((div) => {
                  const pct =
                    div.enquiries !== null ? Math.round((div.enquiries / maxEnq) * 100) : 0;
                  return (
                    <tr key={div.id} className="hover:bg-accent/40">
                      <td className="py-3 pr-3">
                        <div className="font-medium text-foreground">{div.name}</div>
                        <div className="mt-1.5 h-1.5 w-full max-w-[180px] overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-gold transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <Badge variant={div.isActive ? "success" : "warning"}>
                          {div.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-right font-medium text-foreground">
                        {fmtMetric(div.enquiries)}
                      </td>
                      <td className="py-3 px-2 text-right text-muted-foreground">
                        {fmtMetric(div.leads)}
                      </td>
                      <td className="py-3 pl-2 text-right text-muted-foreground">
                        {fmtMetric(div.quotations)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="space-y-4 p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">
                Recent Business Activity
              </h2>
              <p className="text-xs text-muted-foreground">
                Latest immutable system events.
              </p>
            </div>
            {isCentral && (
              <Button asChild variant="ghost" size="sm">
                <Link href="/admin/audit-logs">
                  <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
                  Audit Log
                </Link>
              </Button>
            )}
          </div>

          {!isCentral ? (
            <EmptyState
              title="Central audit scope"
              description="System-wide activity logs are restricted to central administration and security auditors."
            />
          ) : data.recentActivity.length === 0 ? (
            <EmptyState
              title="No logged actions yet"
              description="Administrative actions such as division updates, permission changes, and catalogue reviews will appear here."
            />
          ) : (
            <ul className="space-y-2.5">
              {data.recentActivity.map((item) => (
                <li
                  key={item.id}
                  className="rounded-[var(--radius-md)] border border-border bg-secondary/40 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">
                      {formatAction(item.action)}
                    </span>
                    <Badge variant="default">{item.entity_type}</Badge>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[0.7rem] text-muted-foreground">
                    <span>{item.actor_role ? ROLE_LABELS[item.actor_role as AppRole] ?? item.actor_role : "System"}</span>
                    <span>{new Date(item.created_at).toLocaleString("en-IN")}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Pending Administrative Tasks
            </h2>
            <p className="text-xs text-muted-foreground">
              Quick checkpoints across verification, governance, and analytics.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link href="/admin/catalogue">
                Property Verification ({fmtMetric(data.stats.pendingPropertyVerifications)})
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/admin/reports">View Analytics &amp; CSV</Link>
            </Button>
            <Button asChild size="sm" variant="gold">
              <Link href="/admin/settings">Company Settings</Link>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
