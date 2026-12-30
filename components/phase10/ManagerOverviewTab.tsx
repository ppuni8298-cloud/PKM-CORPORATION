"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  Inbox,
  Layers,
  Loader2,
  RefreshCw,
  Target,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { DivisionWorkspaceConfig } from "@/lib/phase10/divisions";
import type { AppRole } from "@/lib/supabase/types";

interface OverviewPayload {
  division: {
    id: string;
    slug: string;
    name: string;
    isActive: boolean;
    primaryKind: string;
  };
  stats: {
    totalEnquiries: number | null;
    newEnquiries: number | null;
    totalLeads: number | null;
    activeLeads: number | null;
    totalQuotations: number | null;
    pendingQuotations: number | null;
    staffCount: number | null;
    catalogueTotal: number | null;
    pendingPropertyVerifications: number | null;
    pendingTasksCount: number;
  };
  catalogueBreakdown: {
    services: number | null;
    products: number | null;
    properties: number | null;
    verifiedProperties: number | null;
  };
  quotationStatuses: Record<string, number> | null;
  enquiryStatuses: Record<string, number> | null;
  monthlyTrend: Array<{ month: string; enquiries: number }>;
  recentEnquiries: Array<{
    id: string;
    reference_code: string;
    status: string;
    full_name: string;
    enquiry_intent: string;
    created_at: string;
  }>;
  recentActivity: Array<{
    id: string;
    action: string;
    entity_type: string;
    actor_role: string | null;
    created_at: string;
  }>;
  pendingMigrations: { phase7Tables: boolean };
}

export interface ManagerOverviewTabProps {
  config: DivisionWorkspaceConfig;
  onNavigateTab: (tab: string) => void;
}

function fmt(val: number | null): string {
  return val === null ? "—" : val.toLocaleString("en-IN");
}

export function ManagerOverviewTab({ config, onNavigateTab }: ManagerOverviewTabProps) {
  const [data, setData] = React.useState<OverviewPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/manager/${config.slug}/overview`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load division overview.");
      } else {
        setData(json.data as OverviewPayload);
      }
    } catch {
      setError("Network error while loading division overview.");
    } finally {
      setLoading(false);
    }
  }, [config.slug]);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  if (loading) {
    return (
      <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
        Loading {config.name} metrics...
      </Card>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Overview unavailable"
        description={error ?? "Unable to retrieve division metrics."}
        action={
          <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
            Retry
          </Button>
        }
      />
    );
  }

  const maxTrend = Math.max(1, ...data.monthlyTrend.map((m) => m.enquiries));
  const kpis = [
    { label: "Enquiries", value: data.stats.totalEnquiries, sub: `${fmt(data.stats.newEnquiries)} new`, icon: Inbox, tab: "enquiries" },
    { label: "Active Leads", value: data.stats.activeLeads, sub: data.pendingMigrations.phase7Tables ? "Pending Phase 7 SQL" : `${fmt(data.stats.totalLeads)} total`, icon: Target, tab: "leads" },
    { label: "Quotations", value: data.stats.totalQuotations, sub: data.pendingMigrations.phase7Tables ? "Pending Phase 7 SQL" : `${fmt(data.stats.pendingQuotations)} draft/pending`, icon: FileSpreadsheet, tab: "quotations" },
    { label: config.catalogueLabel, value: data.stats.catalogueTotal, sub: config.slug === "realty" ? `${fmt(data.catalogueBreakdown.verifiedProperties)} verified` : "Live DB records", icon: Layers, tab: "catalogue" },
    { label: "Division Staff", value: data.stats.staffCount, sub: "Assigned active staff", icon: Users, tab: "staff" },
    { label: "Pending Tasks", value: data.stats.pendingTasksCount, sub: "Derived from live records", icon: ClipboardList, tab: "tasks" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={data.division.isActive ? "success" : "warning"}>
            {data.division.isActive ? "Division Active" : "Division Inactive"}
          </Badge>
          <Badge variant="outline">Direct Enquiry &amp; Quotation Model</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="ghost">
            <Link href={config.publicRoute}>Public Page</Link>
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </div>

      {data.pendingMigrations.phase7Tables && (
        <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-3.5 text-xs text-warning-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Lead and quotation tables are pending migration (<code>20261230000200_phase7_leads_quotations.sql</code>). Metrics display <strong>—</strong> honestly until applied.
          </p>
        </div>
      )}

      {config.complianceNote && (
        <div className="rounded-[var(--radius-md)] border border-gold/35 bg-gold-soft p-3.5 text-xs text-gold-foreground">
          {config.complianceNote}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((k, idx) => {
          const Icon = k.icon;
          return (
            <motion.div
              key={k.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
            >
              <button
                type="button"
                onClick={() => onNavigateTab(k.tab)}
                className="group block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="flex flex-col justify-between gap-4 p-5 transition-colors hover:border-gold/45">
                  <div className="flex items-start justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border bg-secondary text-gold-foreground">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-display text-3xl font-bold text-foreground">
                      {fmt(k.value)}
                    </span>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 font-display text-sm font-semibold text-foreground">
                      {k.label}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </p>
                    <p className="text-xs text-muted-foreground">{k.sub}</p>
                  </div>
                </Card>
              </button>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="space-y-4 p-5 lg:col-span-3">
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              6-Month Enquiry Trend
            </h2>
            <p className="text-xs text-muted-foreground">
              Computed strictly from live {config.name} enquiry timestamps.
            </p>
          </div>
          {data.monthlyTrend.length === 0 ? (
            <EmptyState
              title="Trend unavailable"
              description="No enquiry timestamp data is available yet."
            />
          ) : (
            <div className="grid grid-cols-6 gap-2 pt-2">
              {data.monthlyTrend.map((point) => {
                const heightPct = point.enquiries === 0 ? 4 : Math.max(14, Math.round((point.enquiries / maxTrend) * 100));
                return (
                  <div key={point.month} className="flex flex-col items-center gap-2 text-center">
                    <span className="text-xs font-semibold text-foreground">{point.enquiries}</span>
                    <div className="flex h-28 w-full max-w-[44px] items-end overflow-hidden rounded-[var(--radius-sm)] bg-secondary p-1">
                      <div
                        className="w-full rounded-[var(--radius-sm)] bg-primary transition-all"
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[0.68rem] text-muted-foreground">{point.month}</span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="space-y-3 p-5 lg:col-span-2">
          <h2 className="font-display text-base font-semibold text-foreground">
            Division Focus Areas
          </h2>
          <ul className="space-y-2 text-xs text-muted-foreground">
            {config.focusAreas.map((area) => (
              <li key={area} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-foreground" aria-hidden="true" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-border pt-3">
            <Button type="button" size="sm" variant="gold" className="w-full" onClick={() => onNavigateTab("catalogue")}>
              Open {config.catalogueLabel}
            </Button>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="space-y-3 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-foreground">
              Recent Division Enquiries
            </h2>
            <Button type="button" size="sm" variant="ghost" onClick={() => onNavigateTab("enquiries")}>
              View All
            </Button>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <EmptyState
              title="No enquiries yet"
              description={`Incoming enquiries submitted to ${config.name} will appear here.`}
            />
          ) : (
            <ul className="divide-y divide-border rounded-[var(--radius-md)] border border-border">
              {data.recentEnquiries.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-foreground">{e.reference_code}</p>
                    <p className="text-[0.7rem] text-muted-foreground">
                      {e.full_name} &bull; {new Date(e.created_at).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <Badge variant="default" className="capitalize">
                    {e.status.replace(/_/g, " ")}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="space-y-3 p-5">
          <h2 className="font-display text-base font-semibold text-foreground">
            Recent Division Activity
          </h2>
          {data.recentActivity.length === 0 ? (
            <EmptyState
              title="No activity logged yet"
              description="Catalogue updates, enquiry changes, and quotation events for this division are logged automatically."
            />
          ) : (
            <ul className="space-y-2 text-xs">
              {data.recentActivity.map((log) => (
                <li key={log.id} className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-border bg-secondary/40 px-3 py-2">
                  <div>
                    <p className="font-medium capitalize text-foreground">
                      {log.action.replace(/_/g, " ")}
                    </p>
                    <p className="text-[0.7rem] text-muted-foreground">
                      {log.actor_role ? ROLE_LABELS[log.actor_role as AppRole] ?? log.actor_role : "System"} &bull; {log.entity_type}
                    </p>
                  </div>
                  <span className="text-[0.68rem] text-muted-foreground">
                    {new Date(log.created_at).toLocaleDateString("en-IN")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
