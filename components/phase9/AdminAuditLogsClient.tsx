"use client";

import * as React from "react";
import { Loader2, Lock, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { AppRole } from "@/lib/supabase/types";

interface AuditLogRow {
  id: string;
  actor_id: string | null;
  actor_role: string | null;
  division_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

const KNOWN_ACTIONS = [
  "all",
  "division_updated",
  "user_permissions_updated",
  "service_created",
  "service_status_updated",
  "product_created",
  "product_status_updated",
  "property_created",
  "property_status_updated",
  "company_settings_updated",
];

export function AdminAuditLogsClient() {
  const [items, setItems] = React.useState<AuditLogRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [action, setAction] = React.useState("all");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (action && action !== "all") qs.set("action", action);
      if (from) qs.set("from", from);
      if (to) qs.set("to", to);
      const res = await fetch(`/api/admin/audit-logs?${qs.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load audit logs.");
      } else {
        setItems(json.data.items ?? []);
      }
    } catch {
      setError("Network error while loading audit logs.");
    } finally {
      setLoading(false);
    }
  }, [action, from, to]);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge variant="gold">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Immutable Audit Trail — Edit &amp; Delete Disabled
        </Badge>
        <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <label className="space-y-1 text-xs font-medium text-foreground">
            <span>Action Type</span>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-xs text-foreground"
            >
              {KNOWN_ACTIONS.map((act) => (
                <option key={act} value={act}>
                  {act === "all" ? "All Actions" : act.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs font-medium text-foreground">
            <span>From Date</span>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="space-y-1 text-xs font-medium text-foreground">
            <span>To Date</span>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
          <div className="flex items-end gap-2">
            <Button type="button" variant="primary" size="sm" onClick={() => void load()}>
              Apply Filters
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setAction("all");
                setFrom("");
                setTo("");
              }}
            >
              Reset
            </Button>
          </div>
        </div>
      </Card>

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading immutable audit trail...
        </Card>
      ) : error ? (
        <ErrorState
          title="Audit logs unavailable"
          description={error}
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
              Retry
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No matching audit records"
          description="Sensitive administrative mutations (role changes, division updates, catalogue approvals, settings changes) are appended here automatically."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/40 text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                  <th className="px-3 py-3 font-medium">Action</th>
                  <th className="px-3 py-3 font-medium">Actor Role</th>
                  <th className="px-3 py-3 font-medium">Entity</th>
                  <th className="px-4 py-3 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((log) => (
                  <tr key={log.id} className="hover:bg-accent/30">
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {new Date(log.created_at).toLocaleString("en-IN")}
                    </td>
                    <td className="px-3 py-3 font-semibold text-foreground">
                      {log.action.replace(/_/g, " ")}
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant="default">
                        {log.actor_role
                          ? ROLE_LABELS[log.actor_role as AppRole] ?? log.actor_role
                          : "System"}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">
                      <span>{log.entity_type}</span>
                      {log.entity_id && (
                        <span className="ml-1 text-[0.68rem] opacity-75">
                          ({log.entity_id.slice(0, 8)})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[0.7rem] text-muted-foreground">
                      {log.metadata && Object.keys(log.metadata).length > 0
                        ? JSON.stringify(log.metadata)
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
