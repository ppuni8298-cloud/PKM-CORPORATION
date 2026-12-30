"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, ArrowUpRight, AlertCircle } from "lucide-react";
import { DIVISIONS } from "@/lib/config/brand";
import {
  ENQUIRY_STATUS_LABELS,
  getEnquiryStatusBadgeVariant,
} from "@/lib/phase7/constants";
import type { EnquiryStatus } from "@/lib/supabase/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/states";

interface EnquiryRow {
  id: string;
  reference_code: string;
  division_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  status: EnquiryStatus;
  enquiry_intent: string;
  message: string;
  created_at: string;
}

export function StaffEnquiriesClient({
  isCentralAdmin,
  defaultDivisionSlug,
}: {
  isCentralAdmin: boolean;
  defaultDivisionSlug: string;
}) {
  const router = useRouter();
  const [items, setItems] = React.useState<EnquiryRow[]>([]);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [divisionFilter, setDivisionFilter] = React.useState("all");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (isCentralAdmin && divisionFilter !== "all") params.set("division", divisionFilter);
    if (search.trim()) params.set("search", search.trim());
    try {
      const r = await fetch(`/api/enquiries?${params.toString()}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j?.error?.message ?? "Unable to load enquiries.");
      } else {
        setItems(j.data.items ?? []);
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, divisionFilter, search, isCentralAdmin]);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  async function updateStatus(id: string, status: EnquiryStatus) {
    setBusyId(id);
    try {
      await fetch(`/api/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function convertToLead(row: EnquiryRow) {
    setBusyId(row.id);
    setError(null);
    try {
      const divSlug =
        defaultDivisionSlug !== "general"
          ? defaultDivisionSlug
          : DIVISIONS[0].id;
      const r = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryId: row.id,
          division: divSlug,
          customerName: row.full_name,
          customerEmail: row.email,
          customerPhone: row.phone,
          requestedItem: row.enquiry_intent,
          leadSource: "website_enquiry",
          priority: "medium",
          internalSummary: row.message.slice(0, 500),
        }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j?.error?.message ?? "Unable to convert enquiry to lead.");
        return;
      }
      router.push(`/admin/leads/${j.data.lead.id}`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[14rem] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, name, or email..."
            className="pl-9"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          {Object.entries(ENQUIRY_STATUS_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        {isCentralAdmin && (
          <select
            aria-label="Filter by division"
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
            className="h-11 rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm"
          >
            <option value="all">All Divisions</option>
            {DIVISIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-3 text-xs text-warning-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading enquiries...
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          title="No enquiries match"
          description="Submitted customer enquiries for your authorized division scope will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((row) => (
            <Card key={row.id} className="space-y-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-gold-foreground">
                      {row.reference_code}
                    </span>
                    <Badge variant={getEnquiryStatusBadgeVariant(row.status)}>
                      {ENQUIRY_STATUS_LABELS[row.status]}
                    </Badge>
                  </div>
                  <p className="font-display text-base font-semibold text-foreground">
                    {row.full_name}{" "}
                    <span className="text-xs font-normal text-muted-foreground">
                      ({row.email})
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Status for ${row.reference_code}`}
                    disabled={busyId === row.id}
                    value={row.status}
                    onChange={(e) => void updateStatus(row.id, e.target.value as EnquiryStatus)}
                    className="h-9 rounded-[var(--radius-md)] border border-input bg-background px-2.5 text-xs"
                  >
                    {Object.entries(ENQUIRY_STATUS_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busyId === row.id}
                    onClick={() => void convertToLead(row)}
                  >
                    Convert to Lead
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{row.message}</p>
              <p className="text-[0.72rem] text-muted-foreground">
                Received {new Date(row.created_at).toLocaleString("en-IN")}
                {row.phone ? ` • Phone: ${row.phone}` : ""}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
