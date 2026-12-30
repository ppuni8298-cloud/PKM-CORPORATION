"use client";

import * as React from "react";
import { AlertTriangle, Download, Loader2, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ErrorState } from "@/components/ui/states";

interface DivisionBreakdownRow {
  slug: string;
  name: string;
  enquiries: number | null;
  leads: number | null;
  quotations: number | null;
}

interface ReportsPayload {
  range: { from: string | null; to: string | null };
  divisionBreakdown: DivisionBreakdownRow[];
  enquiryStatuses: Record<string, number> | null;
  leadStatuses: Record<string, number> | null;
  quotationStatuses: Record<string, number> | null;
  leadConversion: { total: number; converted: number; ratePercent: number } | null;
  customerGrowthCount: number | null;
  catalogueActivity: {
    services: number | null;
    products: number | null;
    properties: number | null;
    verifiedProperties: number | null;
  };
  pendingMigrations: { phase7Tables: boolean };
}

export interface AdminReportsClientProps {
  canExport: boolean;
}

function fmt(val: number | null): string {
  return val === null ? "—" : val.toLocaleString("en-IN");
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
        <p className="text-xs text-muted-foreground">No records in selected date range.</p>
      ) : (
        <ul className="space-y-2.5 text-xs">
          {entries.map(([k, v]) => (
            <li key={k} className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="capitalize text-foreground">{k.replace(/_/g, " ")}</span>
                <span className="font-semibold text-foreground">{v}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${Math.round((v / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function AdminReportsClient({ canExport }: AdminReportsClientProps) {
  const [data, setData] = React.useState<ReportsPayload | null>(null);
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
      const res = await fetch(`/api/admin/reports?${qs.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load analytics.");
      } else {
        setData(json.data as ReportsPayload);
      }
    } catch {
      setError("Network error while loading reports.");
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const maxDiv = Math.max(
    1,
    ...(data?.divisionBreakdown.map((d) => Math.max(d.enquiries ?? 0, d.leads ?? 0, d.quotations ?? 0)) ?? [1])
  );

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
              Apply Range
            </Button>
            {(from || to) && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setFrom("");
                  setTo("");
                }}
              >
                Clear
              </Button>
            )}
          </div>

          {canExport && (
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild size="sm" variant="gold">
                <a href="/api/admin/reports/export?type=divisions" download>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Divisions CSV
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href="/api/admin/reports/export?type=enquiries" download>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Enquiries CSV
                </a>
              </Button>
            </div>
          )}
        </div>
      </Card>

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Computing live analytics...
        </Card>
      ) : error || !data ? (
        <ErrorState
          title="Reports unavailable"
          description={error ?? "Unable to compute reports."}
          action={
            <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
              Retry
            </Button>
          }
        />
      ) : (
        <>
          {data.pendingMigrations.phase7Tables && (
            <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-3.5 text-xs text-warning-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                Lead and quotation analytics display <strong>—</strong> until Phase 7 migration{" "}
                <code>20261230000200_phase7_leads_quotations.sql</code> is applied. CSV exports contain zero raw customer PII.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="space-y-1 p-5">
              <p className="text-xs text-muted-foreground">Customer Growth (Range)</p>
              <p className="font-display text-3xl font-bold text-foreground">
                {fmt(data.customerGrowthCount)}
              </p>
            </Card>
            <Card className="space-y-1 p-5">
              <p className="text-xs text-muted-foreground">Lead Conversion Rate</p>
              <p className="font-display text-3xl font-bold text-foreground">
                {data.leadConversion ? `${data.leadConversion.ratePercent}%` : "—"}
              </p>
              <p className="text-[0.7rem] text-muted-foreground">
                {data.leadConversion
                  ? `${data.leadConversion.converted} of ${data.leadConversion.total} leads converted`
                  : "Pending Phase 7 SQL"}
              </p>
            </Card>
            <Card className="space-y-1 p-5">
              <p className="text-xs text-muted-foreground">Catalogue Records</p>
              <p className="font-display text-3xl font-bold text-foreground">
                {data.catalogueActivity.services === null &&
                data.catalogueActivity.products === null &&
                data.catalogueActivity.properties === null
                  ? "—"
                  : (data.catalogueActivity.services ?? 0) +
                    (data.catalogueActivity.products ?? 0) +
                    (data.catalogueActivity.properties ?? 0)}
              </p>
              <p className="text-[0.7rem] text-muted-foreground">
                {fmt(data.catalogueActivity.services)} svc &bull;{" "}
                {fmt(data.catalogueActivity.products)} prod &bull;{" "}
                {fmt(data.catalogueActivity.properties)} prop
              </p>
            </Card>
            <Card className="space-y-1 p-5">
              <p className="text-xs text-muted-foreground">Verified Properties</p>
              <p className="font-display text-3xl font-bold text-foreground">
                {fmt(data.catalogueActivity.verifiedProperties)}
              </p>
              <p className="text-[0.7rem] text-muted-foreground">
                Out of {fmt(data.catalogueActivity.properties)} live property records
              </p>
            </Card>
          </div>

          <Card className="space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-foreground">
                Division-Wise Comparison
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-[0.7rem]">
                <Badge variant="primary">Enquiries</Badge>
                <Badge variant="gold">Leads</Badge>
                <Badge variant="success">Quotations</Badge>
              </div>
            </div>

            <div className="space-y-4">
              {data.divisionBreakdown.map((d) => (
                <div key={d.slug} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-foreground">{d.name}</span>
                    <span className="text-muted-foreground">
                      E: {fmt(d.enquiries)} &bull; L: {fmt(d.leads)} &bull; Q: {fmt(d.quotations)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                    <div className="h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${d.enquiries !== null ? Math.round((d.enquiries / maxDiv) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-gold"
                        style={{
                          width: `${d.leads !== null ? Math.round((d.leads / maxDiv) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-success"
                        style={{
                          width: `${d.quotations !== null ? Math.round((d.quotations / maxDiv) * 100) : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <StatusBars
              title="Enquiry Status Breakdown"
              counts={data.enquiryStatuses}
              emptyNote="Enquiries unavailable."
            />
            <StatusBars
              title="Lead Pipeline Breakdown"
              counts={data.leadStatuses}
              emptyNote="Pending Phase 7 SQL migration."
            />
            <StatusBars
              title="Quotation Status Breakdown"
              counts={data.quotationStatuses}
              emptyNote="Pending Phase 7 SQL migration."
            />
          </div>
        </>
      )}
    </div>
  );
}
