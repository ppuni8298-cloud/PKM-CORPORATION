"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/ui/states";
import type { DivisionWorkspaceConfig } from "@/lib/phase10/divisions";

interface TaskItem {
  id: string;
  category: "enquiry" | "lead_followup" | "property_verification" | "catalogue_draft";
  title: string;
  detail: string;
  priority: "high" | "medium" | "low";
  href: string;
  createdAt: string;
}

export function ManagerTasksTab({ config }: { config: DivisionWorkspaceConfig }) {
  const [items, setItems] = React.useState<TaskItem[]>([]);
  const [phase7Pending, setPhase7Pending] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/manager/${config.slug}/tasks`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load pending tasks.");
      } else {
        setItems(json.data.items ?? []);
        setPhase7Pending(Boolean(json.data.pendingMigrations?.phase7Tables));
      }
    } catch {
      setError("Network error loading tasks.");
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
        <div>
          <h2 className="font-display text-lg font-semibold text-foreground">
            {config.workflowLabels.tasks}
          </h2>
          <p className="text-xs text-muted-foreground">
            Derived strictly from live enquiries, draft catalogue items, follow-up leads, and pending verifications.
          </p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {phase7Pending && (
        <div className="rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-3 text-xs text-warning-foreground">
          Lead follow-up tasks activate once Phase 7 migration is applied.
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading pending tasks...
        </Card>
      ) : error ? (
        <ErrorState title="Tasks unavailable" description={error} />
      ) : items.length === 0 ? (
        <EmptyState
          title="All caught up"
          description={`No pending enquiries, drafts, or follow-ups currently require action in ${config.name}.`}
        />
      ) : (
        <div className="space-y-2.5">
          {items.map((t) => (
            <Card key={t.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-foreground">{t.title}</p>
                  <Badge variant={t.priority === "high" ? "error" : t.priority === "medium" ? "warning" : "default"} className="capitalize">
                    {t.priority}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {t.category.replace(/_/g, " ")}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{t.detail}</p>
              </div>
              <Button asChild size="sm" variant="outline" className="self-start sm:self-center">
                <Link href={t.href}>
                  Open
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
