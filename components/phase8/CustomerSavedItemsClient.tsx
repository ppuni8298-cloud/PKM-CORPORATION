"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Loader2, Trash2 } from "lucide-react";
import { DIVISIONS } from "@/lib/config/brand";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";

interface SavedItemRow {
  id: string;
  division_slug: string;
  item_type: string;
  item_slug: string;
  item_title: string;
  item_route: string;
  notes: string | null;
  created_at: string;
}

export function CustomerSavedItemsClient() {
  const [items, setItems] = React.useState<SavedItemRow[]>([]);
  const [migrationPending, setMigrationPending] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/account/saved", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) setError(j?.error?.message ?? "Unable to load saved items.");
      else {
        setItems(j.data.items ?? []);
        setMigrationPending(Boolean(j.data.migrationPending));
      }
    } catch {
      setError("Network error loading saved items.");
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

  async function removeItem(id: string) {
    setBusyId(id);
    try {
      const r = await fetch(`/api/account/saved/${id}`, { method: "DELETE" });
      if (r.ok) await load();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {migrationPending && (
        <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-4 text-xs text-warning-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Saved items require applying additive migration{" "}
            <code>20261230000300_phase8_saved_items.sql</code>. No local mock
            items are fabricated in place of live database storage.
          </p>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground">
          {error}
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading saved items...
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          title="No saved items yet"
          description="Bookmark services, products, or verified properties across any of the five PKM divisions to revisit them quickly."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map((item) => {
            const div = DIVISIONS.find((d) => d.id === item.division_slug);
            return (
              <Card key={item.id} className="flex flex-col justify-between gap-4 p-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="gold">{div?.name ?? item.division_slug}</Badge>
                    <Badge variant="default">{item.item_type.replace("_", " ")}</Badge>
                  </div>
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {item.item_title}
                  </h3>
                  {item.notes && (
                    <p className="text-xs text-muted-foreground">{item.notes}</p>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <Button asChild size="sm" variant="outline">
                    <Link href={item.item_route}>
                      Open Item
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={busyId === item.id}
                    onClick={() => void removeItem(item.id)}
                    className="text-error-foreground hover:bg-error-soft"
                    aria-label={`Remove ${item.item_title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="p-5">
        <p className="mb-3 text-xs font-semibold text-foreground uppercase">
          Browse All Five Divisions
        </p>
        <div className="flex flex-wrap gap-2">
          {DIVISIONS.map((d) => (
            <Button key={d.id} asChild size="sm" variant="outline">
              <Link href={d.futureHref}>{d.name}</Link>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
}
