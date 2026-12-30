"use client";

import * as React from "react";
import { Loader2, RefreshCw, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { ROLE_LABELS } from "@/lib/auth/roles";
import type { DivisionWorkspaceConfig } from "@/lib/phase10/divisions";
import type { AppRole } from "@/lib/supabase/types";

interface StaffMemberRow {
  id: string;
  full_name: string;
  role: AppRole;
  phone: string | null;
  is_active: boolean;
  activeLeadsCount: number | null;
  convertedLeadsCount: number | null;
  recentActionsCount: number;
  lastActionAt: string | null;
}

export function ManagerStaffTab({ config }: { config: DivisionWorkspaceConfig }) {
  const [items, setItems] = React.useState<StaffMemberRow[]>([]);
  const [phase7Pending, setPhase7Pending] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/manager/${config.slug}/staff`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load division staff.");
      } else {
        setItems(json.data.items ?? []);
        setPhase7Pending(Boolean(json.data.pendingMigrations?.phase7Tables));
      }
    } catch {
      setError("Network error loading division staff.");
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold-foreground" aria-hidden="true" />
          <p>
            Only central administrators can assign global roles or move staff between divisions.
          </p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {phase7Pending && (
        <div className="rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-3 text-xs text-warning-foreground">
          Lead workload metrics display <strong>—</strong> until Phase 7 migration is applied.
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading assigned staff...
        </Card>
      ) : error ? (
        <ErrorState title="Staff directory unavailable" description={error} />
      ) : items.length === 0 ? (
        <EmptyState
          title={`No staff assigned to ${config.name}`}
          description="Central administration can assign division managers and staff via /admin/users."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/40 text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Staff Member</th>
                  <th className="px-3 py-3 font-medium">Role</th>
                  <th className="px-3 py-3 text-right font-medium">Active Leads</th>
                  <th className="px-3 py-3 text-right font-medium">Converted</th>
                  <th className="px-3 py-3 text-right font-medium">Logged Actions</th>
                  <th className="px-4 py-3 font-medium">Last Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((m) => (
                  <tr key={m.id} className="hover:bg-accent/35">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-foreground">{m.full_name}</p>
                      <p className="text-[0.7rem] text-muted-foreground">{m.phone ?? "No phone"}</p>
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant="gold">{ROLE_LABELS[m.role] ?? m.role}</Badge>
                    </td>
                    <td className="px-3 py-3 text-right font-medium text-foreground">
                      {m.activeLeadsCount === null ? "—" : m.activeLeadsCount}
                    </td>
                    <td className="px-3 py-3 text-right text-muted-foreground">
                      {m.convertedLeadsCount === null ? "—" : m.convertedLeadsCount}
                    </td>
                    <td className="px-3 py-3 text-right text-muted-foreground">
                      {m.recentActionsCount}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {m.lastActionAt ? new Date(m.lastActionAt).toLocaleDateString("en-IN") : "—"}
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
