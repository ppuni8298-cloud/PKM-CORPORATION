"use client";

import * as React from "react";
import { AlertTriangle, Download, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ErrorState } from "@/components/ui/states";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { DivisionWorkspaceConfig } from "@/lib/phase10/divisions";
import type { AppRole } from "@/lib/supabase/types";

interface DivisionReportsPayload {
  enquiryStatuses: Record<string, number> | null;
  leadStatuses: Record<string, number> | null;
  quotationStatuses: Record<string, number> | null;
  leadConversion: { total: number; converted: number; ratePercent: number } | null;
  catalogueActivity: {
    services: number | null;
    products: number | null;
    properties: number | null;
    verifiedProperties: number | null;
  };
  staffWorkload: Array<{
    id: string;
    name: string;
    role: AppRole;
    assignedLeads: number | null;
  }>;
  pendingMigrations: { phase7Tables: boolean };
}

function StatusBars({
  title,
  counts,
  emptyNote,
}: {
  title: string;
  counts: Record<string, number> | null;
  emptyNote: string;
}) {
  const entries = counts ? Object.entries(counts) : [];
  const max = Math.max(1, ...entries.map(([, v]) => v));
  return (
    <Card className="space-y-3 p-5">
      <h3 className="font-display text-sm font-semibold text-foreground">{title}</h3>
      {!counts ? (
        <p className="text-xs text-muted-foreground">{emptyNote}</p>
      ) : entries.length === 0 ? (
        <p className="text-xs text-muted-foreground">No records in selected range.</p>
      ) : (
        <ul className="space-y-2 text-xs">
          {entries.map(([k, v]) => (
            <li key={k} className="space-y-1">
              <div className="flex justify-between">
                <span className="capitalize text-foreground">{k.replace(/_/g, " ")}</span>
                <span className="font-semibold text-foreground">{v}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round((v / max) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function ManagerReportsTab({ config }: { config: DivisionWorkspaceConfig }) {
  const [data, setData] = React.useState<DivisionReportsPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (from) qs.set("from", from);
      if (to) qs.set("to", to);
      const res = await fetch(`/api/manager/${config.slug}/reports?${qs.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load division reports.");
      } else {
        setData(json.data as DivisionReportsPayload);
      }
    } catch {
      setError("Network error loading reports.");
    } finally {
      setLoading(false);
    }
  }, [config.slug, from, to]);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>From Date</span>
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </label>
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>To Date</span>
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </label>
            <Button type="button" size="sm" variant="primary" onClick={() => void load()}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Apply
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="gold">
              <a href={`/api/manager/${config.slug}/reports/export?type=summary`} download>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Summary CSV
              </a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={`/api/manager/${config.slug}/reports/export?type=enquiries`} download>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Enquiries CSV (No PII)
              </a>
            </Button>
          </div>
        </div>
      </Card>

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Computing {config.name} analytics...
        </Card>
      ) : error || !data ? (
        <ErrorState title="Reports unavailable" description={error ?? "Unable to compute division analytics."} />
      ) : (
        <>
          {data.pendingMigrations.phase7Tables && (
            <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-3.5 text-xs text-warning-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>Lead and quotation metrics display <strong>—</strong> until Phase 7 migration is applied.</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-5">
              <p className="text-xs text-muted-foreground">Lead Conversion</p>
              <p className="mt-1 font-display text-3xl font-bold text-foreground">
                {data.leadConversion ? `${data.leadConversion.ratePercent}%` : "—"}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs text-muted-foreground">Services</p>
              <p className="mt-1 font-display text-3xl font-bold text-foreground">
                {data.catalogueActivity.services ?? "—"}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs text-muted-foreground">Products</p>
              <p className="mt-1 font-display text-3xl font-bold text-foreground">
                {data.catalogueActivity.products ?? "—"}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs text-muted-foreground">Properties (Verified)</p>
              <p className="mt-1 font-display text-3xl font-bold text-foreground">
                {data.catalogueActivity.properties === null
                  ? "—"
                  : `${data.catalogueActivity.properties} (${data.catalogueActivity.verifiedProperties ?? 0})`}
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <StatusBars title="Enquiry Statuses" counts={data.enquiryStatuses} emptyNote="Unavailable" />
            <StatusBars title="Lead Statuses" counts={data.leadStatuses} emptyNote="Pending Phase 7 SQL" />
            <StatusBars title="Quotation Statuses" counts={data.quotationStatuses} emptyNote="Pending Phase 7 SQL" />
          </div>

          <Card className="space-y-3 p-5">
            <h3 className="font-display text-sm font-semibold text-foreground">
              Staff Workload — {config.name}
            </h3>
            {data.staffWorkload.length === 0 ? (
              <p className="text-xs text-muted-foreground">No staff members assigned to this division yet.</p>
            ) : (
              <ul className="divide-y divide-border text-xs">
                {data.staffWorkload.map((s) => (
                  <li key={s.id} className="flex items-center justify-between py-2">
                    <div>
                      <p className="font-medium text-foreground">{s.name}</p>
                      <p className="text-[0.7rem] text-muted-foreground">{ROLE_LABELS[s.role] ?? s.role}</p>
                    </div>
                    <span className="font-semibold text-foreground">
                      {s.assignedLeads === null ? "—" : `${s.assignedLeads} leads`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
