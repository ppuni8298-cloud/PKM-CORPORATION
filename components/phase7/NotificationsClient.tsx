"use client";

import * as React from "react";
import Link from "next/link";
import { Check, CheckCheck, AlertCircle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";

interface NotificationRow {
  id: string;
  event_type: string;
  title: string;
  body: string;
  action_href: string | null;
  is_read: boolean;
  created_at: string;
}

const EVENT_LABELS: Record<string, string> = {
  new_enquiry: "Enquiries",
  lead_assigned: "Leads",
  follow_up_due: "Follow-ups",
  quotation_created: "Quotations",
  quotation_approved: "Quotations",
  quotation_sent: "Quotations",
  quotation_responded: "Quotations",
};

export function NotificationsClient() {
  const [items, setItems] = React.useState<NotificationRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [migrationPending, setMigrationPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [marking, setMarking] = React.useState(false);
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [unreadOnly, setUnreadOnly] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load notifications.");
      } else {
        setItems(json.data.items ?? []);
        setMigrationPending(Boolean(json.data.migrationPending));
      }
    } catch {
      setError("Network error loading notifications.");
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

  async function markAllRead() {
    setMarking(true);
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
      await load();
    } finally {
      setMarking(false);
    }
  }

  async function markOneRead(id: string) {
    setMarking(true);
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id] }),
      });
      await load();
    } finally {
      setMarking(false);
    }
  }

  const unreadCount = items.filter((i) => !i.is_read).length;
  const visible = items.filter((n) => {
    if (unreadOnly && n.is_read) return false;
    if (categoryFilter !== "all" && (EVENT_LABELS[n.event_type] ?? "General") !== categoryFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-display text-lg font-semibold text-foreground">
            In-App Notifications
          </h2>
          {unreadCount > 0 && <Badge variant="gold">{unreadCount} unread</Badge>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter notification category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-[var(--radius-md)] border border-input bg-background px-2.5 text-xs"
          >
            <option value="all">All Categories</option>
            <option value="Enquiries">Enquiries</option>
            <option value="Quotations">Quotations</option>
            <option value="Leads">Leads</option>
            <option value="Follow-ups">Follow-ups</option>
          </select>
          <Button
            type="button"
            size="sm"
            variant={unreadOnly ? "primary" : "outline"}
            onClick={() => setUnreadOnly((p) => !p)}
          >
            Unread only
          </Button>
          {unreadCount > 0 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={marking}
              onClick={markAllRead}
            >
              {marking ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Mark all read
            </Button>
          )}
        </div>
      </div>

      {migrationPending && (
        <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-4 text-xs text-warning-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Phase 7 migration (<code>20261230000200_phase7_leads_quotations.sql</code>) has not been applied yet. Notifications activate immediately once applied.
          </p>
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading notifications...
        </Card>
      ) : error ? (
        <Card className="p-6 text-sm text-error-foreground">{error}</Card>
      ) : visible.length === 0 ? (
        <EmptyState
          title="No notifications to show"
          description="Updates for enquiries, lead assignments, and quotations appear here. External email notifications require SMTP configuration."
        />
      ) : (
        <div className="space-y-2.5">
          {visible.map((n) => (
            <Card
              key={n.id}
              className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                n.is_read ? "opacity-80" : "border-gold/35"
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-foreground">{n.title}</p>
                  <Badge variant="default">{EVENT_LABELS[n.event_type] ?? "General"}</Badge>
                  {!n.is_read && <Badge variant="gold">Unread</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">{n.body}</p>
                <p className="text-[0.7rem] text-muted-foreground">
                  {new Date(n.created_at).toLocaleString("en-IN")}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                {!n.is_read && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={marking}
                    onClick={() => void markOneRead(n.id)}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Mark read
                  </Button>
                )}
                {n.action_href && (
                  <Button asChild size="sm" variant="outline">
                    <Link href={n.action_href}>Open</Link>
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
