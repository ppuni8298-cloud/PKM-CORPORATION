"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Search, Loader2, AlertCircle, X } from "lucide-react";
import { DIVISIONS } from "@/lib/config/brand";
import {
  LEAD_PRIORITY_LABELS,
  LEAD_STATUS_LABELS,
  getLeadPriorityBadgeVariant,
  getLeadStatusBadgeVariant,
} from "@/lib/phase7/constants";
import { formatCurrency } from "@/lib/phase7/calculations";
import type { LeadPriorityEnum, LeadStatusEnum } from "@/lib/supabase/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/ui/states";

interface LeadRow {
  id: string;
  reference_code: string;
  customer_name: string;
  customer_email: string;
  requested_item: string | null;
  priority: LeadPriorityEnum;
  status: LeadStatusEnum;
  estimated_value: number | null;
  currency_code: string;
  follow_up_date: string | null;
  created_at: string;
}

export function StaffLeadsClient({
  isCentralAdmin,
  defaultDivisionSlug,
}: {
  isCentralAdmin: boolean;
  defaultDivisionSlug: string;
}) {
  const [items, setItems] = React.useState<LeadRow[]>([]);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [priorityFilter, setPriorityFilter] = React.useState("all");
  const [divisionFilter, setDivisionFilter] = React.useState("all");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [showCreate, setShowCreate] = React.useState(false);

  const [customerName, setCustomerName] = React.useState("");
  const [customerEmail, setCustomerEmail] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [division, setDivision] = React.useState(defaultDivisionSlug || "technologies");
  const [requestedItem, setRequestedItem] = React.useState("");
  const [priority, setPriority] = React.useState<LeadPriorityEnum>("medium");
  const [estimatedValue, setEstimatedValue] = React.useState("");
  const [followUpDate, setFollowUpDate] = React.useState("");
  const [internalSummary, setInternalSummary] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (priorityFilter !== "all") params.set("priority", priorityFilter);
    if (isCentralAdmin && divisionFilter !== "all") params.set("division", divisionFilter);
    if (search.trim()) params.set("search", search.trim());
    try {
      const r = await fetch(`/api/leads?${params.toString()}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j?.error?.message ?? "Unable to load leads.");
      } else {
        setItems(j.data.items ?? []);
      }
    } catch {
      setError("Network error loading leads.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, divisionFilter, search, isCentralAdmin]);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const r = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          division,
          customerName,
          customerEmail,
          customerPhone: customerPhone || null,
          requestedItem: requestedItem || null,
          leadSource: "manual_staff",
          priority,
          estimatedValue: estimatedValue ? Number(estimatedValue) : null,
          followUpDate: followUpDate || null,
          internalSummary: internalSummary || null,
        }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j?.error?.message ?? "Unable to create lead.");
      } else {
        setShowCreate(false);
        setCustomerName("");
        setCustomerEmail("");
        setCustomerPhone("");
        setRequestedItem("");
        setEstimatedValue("");
        setFollowUpDate("");
        setInternalSummary("");
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[14rem] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference, customer, or service..."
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
            {Object.entries(LEAD_STATUS_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-11 rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm"
          >
            <option value="all">All Priorities</option>
            {Object.entries(LEAD_PRIORITY_LABELS).map(([k, label]) => (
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
        <Button type="button" variant="primary" onClick={() => setShowCreate((p) => !p)}>
          {showCreate ? <X className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
          {showCreate ? "Close" : "New Lead"}
        </Button>
      </div>

      {showCreate && (
        <Card className="p-6">
          <h3 className="mb-4 font-display text-lg font-semibold text-foreground">
            Create Internal Lead
          </h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              placeholder="Customer name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
            <Input
              type="email"
              placeholder="Customer email *"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              required
            />
            <Input
              placeholder="Phone (optional)"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
            <select
              aria-label="Division"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
              disabled={!isCentralAdmin}
              className="h-11 rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm"
            >
              {DIVISIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <Input
              placeholder="Requested service / product"
              value={requestedItem}
              onChange={(e) => setRequestedItem(e.target.value)}
            />
            <select
              aria-label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as LeadPriorityEnum)}
              className="h-11 rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm"
            >
              {Object.entries(LEAD_PRIORITY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
            <Input
              type="number"
              min="0"
              step="0.01"
              placeholder="Estimated value (INR, optional)"
              value={estimatedValue}
              onChange={(e) => setEstimatedValue(e.target.value)}
            />
            <Input
              type="date"
              aria-label="Follow-up date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
            />
            <div className="sm:col-span-2">
              <Textarea
                rows={3}
                placeholder="Internal staff summary (hidden from customers)"
                value={internalSummary}
                onChange={(e) => setInternalSummary(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" variant="primary" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Save Lead
              </Button>
            </div>
          </form>
        </Card>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-3 text-xs text-warning-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading leads...
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          title="No leads yet"
          description="Convert an incoming enquiry or create a lead manually to start tracking follow-ups and quotations."
        />
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40 text-xs text-muted-foreground uppercase">
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3 text-right">Est. Value</th>
                <th className="px-4 py-3">Follow-up</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((lead) => (
                <tr key={lead.id} className="hover:bg-accent/40">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-gold-foreground">
                    {lead.reference_code}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{lead.customer_name}</p>
                    <p className="text-xs text-muted-foreground">{lead.customer_email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={getLeadStatusBadgeVariant(lead.status)}>
                      {LEAD_STATUS_LABELS[lead.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={getLeadPriorityBadgeVariant(lead.priority)}>
                      {LEAD_PRIORITY_LABELS[lead.priority]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs">
                    {lead.estimated_value !== null
                      ? formatCurrency(Number(lead.estimated_value), lead.currency_code)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {lead.follow_up_date ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/admin/leads/${lead.id}`}>Manage</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
