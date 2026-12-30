"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, FileSpreadsheet, Send, CheckCircle2, AlertCircle } from "lucide-react";
import {
  LEAD_PRIORITY_LABELS,
  LEAD_STATUS_LABELS,
  getLeadPriorityBadgeVariant,
  getLeadStatusBadgeVariant,
} from "@/lib/phase7/constants";
import type { LeadPriorityEnum, LeadStatusEnum } from "@/lib/supabase/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface LeadDetail {
  id: string;
  reference_code: string;
  division_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  requested_item: string | null;
  lead_source: string;
  priority: LeadPriorityEnum;
  status: LeadStatusEnum;
  assigned_to: string | null;
  estimated_value: number | null;
  follow_up_date: string | null;
  internal_summary: string | null;
}

interface ActivityRow {
  id: string;
  activity_type: string;
  content: string;
  created_at: string;
}

interface StaffMember {
  id: string;
  full_name: string;
  role: string;
}

export function StaffLeadDetailClient({ leadId }: { leadId: string }) {
  const [lead, setLead] = React.useState<LeadDetail | null>(null);
  const [activities, setActivities] = React.useState<ActivityRow[]>([]);
  const [staff, setStaff] = React.useState<StaffMember[]>([]);
  const [status, setStatus] = React.useState<LeadStatusEnum>("new");
  const [priority, setPriority] = React.useState<LeadPriorityEnum>("medium");
  const [assignedTo, setAssignedTo] = React.useState("");
  const [followUpDate, setFollowUpDate] = React.useState("");
  const [noteText, setNoteText] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [savedMsg, setSavedMsg] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const [leadRes, staffRes] = await Promise.all([
        fetch(`/api/leads/${leadId}`, { cache: "no-store" }),
        fetch("/api/staff/members", { cache: "no-store" }),
      ]);
      const lj = await leadRes.json();
      if (!leadRes.ok || !lj.ok) {
        setError(lj?.error?.message ?? "Unable to load lead.");
      } else {
        setLead(lj.data.lead);
        setActivities(lj.data.activities ?? []);
        setStatus(lj.data.lead.status);
        setPriority(lj.data.lead.priority);
        setAssignedTo(lj.data.lead.assigned_to ?? "");
        setFollowUpDate(lj.data.lead.follow_up_date ?? "");
      }
      if (staffRes.ok) {
        const sj = await staffRes.json();
        setStaff(sj?.data?.items ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [leadId]);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  async function saveUpdate() {
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const r = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          assignedTo: assignedTo || null,
          followUpDate: followUpDate || null,
        }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j?.error?.message ?? "Unable to update lead.");
      } else {
        setSavedMsg("Lead updated.");
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSaving(true);
    try {
      const r = await fetch(`/api/leads/${leadId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: noteText.trim() }),
      });
      if (r.ok) {
        setNoteText("");
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
        Loading lead...
      </Card>
    );
  }
  if (!lead) {
    return <Card className="p-6 text-sm text-error-foreground">{error ?? "Lead not found."}</Card>;
  }

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-gold-foreground">
              {lead.reference_code}
            </span>
            <Badge variant={getLeadStatusBadgeVariant(lead.status)}>
              {LEAD_STATUS_LABELS[lead.status]}
            </Badge>
            <Badge variant={getLeadPriorityBadgeVariant(lead.priority)}>
              {LEAD_PRIORITY_LABELS[lead.priority]}
            </Badge>
          </div>
          <h2 className="font-display text-2xl font-bold text-foreground">
            {lead.customer_name}
          </h2>
          <p className="text-xs text-muted-foreground">
            {lead.customer_email}
            {lead.customer_phone ? ` • ${lead.customer_phone}` : ""}
            {lead.requested_item ? ` • ${lead.requested_item}` : ""}
          </p>
        </div>
        <Button asChild variant="primary">
          <Link
            href={`/admin/quotations?leadId=${lead.id}&name=${encodeURIComponent(lead.customer_name)}&email=${encodeURIComponent(lead.customer_email)}`}
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Create Quotation
          </Link>
        </Button>
      </Card>

      {savedMsg && (
        <div role="status" className="flex items-center gap-2 rounded-[var(--radius-md)] border border-success/35 bg-success-soft p-3 text-xs text-foreground">
          <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
          <span>{savedMsg}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="space-y-4 p-6 lg:col-span-5">
          <h3 className="font-display text-base font-semibold text-foreground">
            Manage Lead
          </h3>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatusEnum)}
                className="flex h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm"
              >
                {Object.entries(LEAD_STATUS_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as LeadPriorityEnum)}
                className="flex h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm"
              >
                {Object.entries(LEAD_PRIORITY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Assigned Staff</label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="flex h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm"
              >
                <option value="">Unassigned</option>
                {staff.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name} ({m.role})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">Follow-up Date</label>
              <Input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
              />
            </div>
            <Button
              type="button"
              variant="primary"
              className="w-full"
              disabled={saving}
              onClick={() => void saveUpdate()}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Update Lead
            </Button>
          </div>
        </Card>

        <Card className="space-y-5 p-6 lg:col-span-7">
          <div>
            <h3 className="font-display text-base font-semibold text-foreground">
              Internal Notes &amp; Activity History
            </h3>
            <p className="text-xs text-muted-foreground">
              Strictly internal — never visible to customers.
            </p>
          </div>

          <form onSubmit={addNote} className="space-y-2.5">
            <Textarea
              rows={2}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add an internal follow-up note..."
            />
            <Button type="submit" size="sm" variant="outline" disabled={saving}>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Add Note
            </Button>
          </form>

          <ul className="space-y-2.5 border-t border-border pt-4">
            {activities.map((a) => (
              <li
                key={a.id}
                className="rounded-[var(--radius-md)] border border-border bg-secondary/40 p-3 text-xs"
              >
                <p className="text-foreground">{a.content}</p>
                <p className="mt-1 text-[0.7rem] text-muted-foreground">
                  {a.activity_type.replace(/_/g, " ")} •{" "}
                  {new Date(a.created_at).toLocaleString("en-IN")}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
