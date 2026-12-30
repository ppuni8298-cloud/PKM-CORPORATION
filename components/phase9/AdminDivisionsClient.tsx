"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Pencil,
  RefreshCw,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, ErrorState } from "@/components/ui/states";

interface DivisionManagerSummary {
  id: string;
  full_name: string;
  assigned_division_id: string | null;
  is_active: boolean;
}

interface DivisionSettingsRecord {
  catalogue_route: string;
  accepts_public_enquiries: boolean;
  requires_verification_badge: boolean;
  compliance_notice: string | null;
  seo_title: string | null;
  seo_description: string | null;
}

interface DivisionRow {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  category_label: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  settings: DivisionSettingsRecord | null;
  managers: DivisionManagerSummary[];
  enquiriesCount: number;
}

export interface AdminDivisionsClientProps {
  canEdit: boolean;
}

export function AdminDivisionsClient({ canEdit }: AdminDivisionsClientProps) {
  const [items, setItems] = React.useState<DivisionRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [editing, setEditing] = React.useState<DivisionRow | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [categoryLabel, setCategoryLabel] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [complianceNotice, setComplianceNotice] = React.useState("");
  const [seoTitle, setSeoTitle] = React.useState("");
  const [seoDescription, setSeoDescription] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [acceptsPublicEnquiries, setAcceptsPublicEnquiries] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/divisions", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load divisions.");
      } else {
        setItems(json.data.items ?? []);
      }
    } catch {
      setError("Network error while loading divisions.");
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

  function openEditor(row: DivisionRow) {
    setFeedback(null);
    setEditing(row);
    setCategoryLabel(row.category_label);
    setDescription(row.description);
    setComplianceNotice(row.settings?.compliance_notice ?? "");
    setSeoTitle(row.settings?.seo_title ?? "");
    setSeoDescription(row.settings?.seo_description ?? "");
    setIsActive(row.is_active);
    setAcceptsPublicEnquiries(row.settings?.accepts_public_enquiries ?? true);
  }

  async function toggleActive(row: DivisionRow) {
    if (!canEdit) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/divisions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, isActive: !row.is_active }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ type: "err", text: json?.error?.message ?? "Failed to update division status." });
      } else {
        setFeedback({
          type: "ok",
          text: `${row.name} is now ${!row.is_active ? "active" : "inactive"}.`,
        });
        await load();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error updating division." });
    } finally {
      setSaving(false);
    }
  }

  async function saveChanges(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !canEdit) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/divisions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          isActive,
          categoryLabel,
          description,
          acceptsPublicEnquiries,
          complianceNotice: complianceNotice.trim() || null,
          seoTitle: seoTitle.trim() || null,
          seoDescription: seoDescription.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ type: "err", text: json?.error?.message ?? "Failed to save division settings." });
      } else {
        setFeedback({ type: "ok", text: `Saved updates for ${editing.name}.` });
        setEditing(null);
        await load();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error saving division." });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
        Loading PKM divisions...
      </Card>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load divisions"
        description={error}
        action={
          <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </Button>
        }
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="No divisions found"
        description="Official PKM CORPORATIONS divisions should be seeded via Supabase migrations."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold-foreground" aria-hidden="true" />
          <p>
            Official parent-brand divisions cannot be deleted to preserve enquiry, catalogue, and audit integrity. Use activation controls instead.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {feedback && (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-[var(--radius-md)] border p-3 text-xs ${
            feedback.type === "ok"
              ? "border-success/35 bg-success-soft text-success-foreground"
              : "border-error/35 bg-error-soft text-error-foreground"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback.text}</span>
        </div>
      )}

      {editing && (
        <Card className="border-gold/40 p-5">
          <form onSubmit={(e) => void saveChanges(e)} className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="pkm-eyebrow">Editing Division</p>
                <h2 className="font-display text-lg font-semibold text-foreground">
                  {editing.name}
                </h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close division editor"
                onClick={() => setEditing(null)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="space-y-1.5 text-xs font-medium text-foreground">
                <span>Category Label</span>
                <Input
                  value={categoryLabel}
                  onChange={(e) => setCategoryLabel(e.target.value)}
                  required
                  minLength={2}
                  maxLength={120}
                />
              </label>
              <label className="space-y-1.5 text-xs font-medium text-foreground">
                <span>SEO Title (optional)</span>
                <Input
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  maxLength={120}
                />
              </label>
            </div>

            <label className="block space-y-1.5 text-xs font-medium text-foreground">
              <span>Description</span>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                minLength={10}
                maxLength={500}
              />
            </label>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="space-y-1.5 text-xs font-medium text-foreground">
                <span>Compliance Notice (optional)</span>
                <Textarea
                  rows={2}
                  value={complianceNotice}
                  onChange={(e) => setComplianceNotice(e.target.value)}
                  maxLength={500}
                />
              </label>
              <label className="space-y-1.5 text-xs font-medium text-foreground">
                <span>SEO Description (optional)</span>
                <Textarea
                  rows={2}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  maxLength={240}
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-1 text-xs text-foreground">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                Division active on website
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={acceptsPublicEnquiries}
                  onChange={(e) => setAcceptsPublicEnquiries(e.target.checked)}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                Accept public enquiries
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={saving}>
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                Save Division Settings
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {items.map((div) => (
          <Card key={div.id} className="flex flex-col justify-between gap-4 p-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-border bg-secondary text-gold-foreground">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {div.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {div.category_label} &bull; <code>/divisions/{div.slug}</code>
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant={div.is_active ? "success" : "warning"}>
                    {div.is_active ? "Active" : "Inactive"}
                  </Badge>
                  <Badge variant="default">
                    {div.settings?.accepts_public_enquiries ? "Enquiries Open" : "Enquiries Paused"}
                  </Badge>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">{div.description}</p>

              {div.settings?.compliance_notice && (
                <div className="rounded-[var(--radius-md)] border border-gold/25 bg-gold-soft/60 p-2.5 text-[0.72rem] text-gold-foreground">
                  {div.settings.compliance_notice}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 rounded-[var(--radius-md)] border border-border bg-secondary/40 p-3 text-xs">
                <div>
                  <p className="text-[0.7rem] text-muted-foreground">Enquiries Logged</p>
                  <p className="font-display text-lg font-bold text-foreground">
                    {div.enquiriesCount}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-[0.7rem] text-muted-foreground">
                    <Users className="h-3 w-3" aria-hidden="true" />
                    Assigned Managers
                  </p>
                  <p className="font-medium text-foreground">
                    {div.managers.length === 0
                      ? "None assigned"
                      : div.managers.map((m) => m.full_name).join(", ")}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <Button asChild size="sm" variant="gold">
                <Link href={`/manager/${div.slug}`}>
                  Open Workspace
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
              {canEdit && (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={saving}
                    onClick={() => void toggleActive(div)}
                  >
                    {div.is_active ? "Deactivate" : "Activate"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={() => openEditor(div)}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit Settings
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
