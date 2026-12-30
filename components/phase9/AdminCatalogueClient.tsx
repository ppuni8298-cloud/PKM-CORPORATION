"use client";

import * as React from "react";
import {
  CheckCircle2,
  Loader2,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, ErrorState } from "@/components/ui/states";
import type { ListingStatus, VerificationStatus } from "@/lib/supabase/types";

interface CatalogueBaseRow {
  id: string;
  division_id: string;
  slug: string;
  title: string;
  listing_status: ListingStatus;
  verification_status: VerificationStatus;
  created_at: string;
}

interface PropertyCatalogueRow extends CatalogueBaseRow {
  property_type: string;
  transaction_type: "buy" | "rent" | "lease";
  location_label: string;
  rera_registration_number: string | null;
}

export interface AdminCatalogueClientProps {
  canCreateAndPublish: boolean;
  canVerifyProperties: boolean;
}

const DIVISION_OPTIONS = [
  { slug: "technologies", name: "PKM Technologies" },
  { slug: "events", name: "PKM Events" },
  { slug: "catering", name: "PKM Catering" },
  { slug: "realty", name: "PKM Realty" },
  { slug: "fashion-wholesale", name: "PKM Fashion & Wholesale" },
] as const;

type TabKind = "service" | "product" | "property";

export function AdminCatalogueClient({
  canCreateAndPublish,
  canVerifyProperties,
}: AdminCatalogueClientProps) {
  const [tab, setTab] = React.useState<TabKind>("service");
  const [services, setServices] = React.useState<CatalogueBaseRow[]>([]);
  const [products, setProducts] = React.useState<CatalogueBaseRow[]>([]);
  const [properties, setProperties] = React.useState<PropertyCatalogueRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [showCreate, setShowCreate] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Create form state
  const [divisionSlug, setDivisionSlug] = React.useState("technologies");
  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [propertyType, setPropertyType] = React.useState("Residential");
  const [transactionType, setTransactionType] = React.useState<"buy" | "rent" | "lease">("buy");
  const [locationLabel, setLocationLabel] = React.useState("Bengaluru");
  const [reraNumber, setReraNumber] = React.useState("");
  const [creating, setCreating] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/catalogue?kind=all", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load catalogue records.");
      } else {
        setServices(json.data.services ?? []);
        setProducts(json.data.products ?? []);
        setProperties(json.data.properties ?? []);
      }
    } catch {
      setError("Network error while loading catalogue.");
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

  function openCreateForm(kind: TabKind) {
    setTab(kind);
    setFeedback(null);
    if (kind === "property") setDivisionSlug("realty");
    else if (kind === "product") setDivisionSlug("fashion-wholesale");
    else setDivisionSlug("technologies");
    setShowCreate(true);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setFeedback(null);
    try {
      const payload: Record<string, unknown> = {
        kind: tab,
        divisionSlug,
        title,
        slug,
        description,
      };
      if (tab === "property") {
        payload.propertyType = propertyType;
        payload.transactionType = transactionType;
        payload.locationLabel = locationLabel;
        payload.reraRegistrationNumber = reraNumber.trim() || null;
      }
      const res = await fetch("/api/admin/catalogue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ type: "err", text: json?.error?.message ?? "Unable to create record." });
      } else {
        setFeedback({
          type: "ok",
          text:
            tab === "property"
              ? "Property created as draft & unverified. Verification is required before publishing."
              : `${tab === "service" ? "Service" : "Product"} created as draft.`,
        });
        setShowCreate(false);
        setTitle("");
        setSlug("");
        setDescription("");
        setReraNumber("");
        await load();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error creating catalogue record." });
    } finally {
      setCreating(false);
    }
  }

  async function updateRecord(
    kind: TabKind,
    id: string,
    patch: { listingStatus?: ListingStatus; verificationStatus?: VerificationStatus }
  ) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/catalogue", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, ...patch }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ type: "err", text: json?.error?.message ?? "Update denied." });
      } else {
        setFeedback({ type: "ok", text: "Catalogue record updated and logged." });
        await load();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error updating record." });
    } finally {
      setBusyId(null);
    }
  }

  function statusVariant(status: ListingStatus): "success" | "gold" | "warning" | "default" {
    if (status === "active") return "success";
    if (status === "enquiry_only") return "gold";
    if (status === "archived") return "warning";
    return "default";
  }

  function verVariant(status: VerificationStatus): "success" | "warning" | "error" | "default" {
    if (status === "verified") return "success";
    if (status === "rejected") return "error";
    if (status === "pending_verification" || status === "unverified") return "warning";
    return "default";
  }

  const activeRows = tab === "service" ? services : tab === "product" ? products : properties;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            { id: "service", label: `Services (${services.length})` },
            { id: "product", label: `Products & Apparel (${products.length})` },
            { id: "property", label: `Properties (${properties.length})` },
          ] as const).map((t) => (
            <Button
              key={t.id}
              type="button"
              size="sm"
              variant={tab === t.id ? "gold" : "outline"}
              onClick={() => {
                setTab(t.id);
                setShowCreate(false);
              }}
            >
              {t.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </Button>
          {canCreateAndPublish && (
            <Button type="button" size="sm" variant="primary" onClick={() => openCreateForm(tab)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New {tab === "service" ? "Service" : tab === "product" ? "Product" : "Property"}
            </Button>
          )}
        </div>
      </div>

      {tab === "property" && (
        <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-gold/35 bg-gold-soft p-3.5 text-xs text-gold-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>Karnataka RERA Compliance Gate:</strong> All new properties start as{" "}
            <code>draft</code> &amp; <code>unverified</code>. Only{" "}
            <code>verification_admin</code> or <code>super_admin</code> can mark listings as{" "}
            <code>verified</code>, and publishing as <code>active</code> is blocked until verified.
          </p>
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-[var(--radius-md)] border p-3 text-xs ${
            feedback.type === "ok"
              ? "border-success/35 bg-success-soft text-success-foreground"
              : "border-error/35 bg-error-soft text-error-foreground"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {showCreate && canCreateAndPublish && (
        <Card className="border-gold/40 p-5">
          <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-foreground">
                Create Draft {tab === "service" ? "Service" : tab === "product" ? "Product" : "Property"}
              </h2>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label="Close form"
                onClick={() => setShowCreate(false)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="space-y-1.5 text-xs font-medium text-foreground">
                <span>Division</span>
                <select
                  value={divisionSlug}
                  onChange={(e) => setDivisionSlug(e.target.value)}
                  className="h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-xs text-foreground"
                >
                  {DIVISION_OPTIONS.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-xs font-medium text-foreground">
                <span>Title</span>
                <Input
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!slug) {
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/^-|-$/g, "")
                      );
                    }
                  }}
                  required
                  minLength={3}
                  maxLength={160}
                />
              </label>
              <label className="space-y-1.5 text-xs font-medium text-foreground">
                <span>URL Slug (lowercase, hyphens)</span>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  required
                  pattern="^[a-z0-9-]+$"
                  minLength={2}
                  maxLength={160}
                />
              </label>
            </div>

            {tab === "property" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <label className="space-y-1.5 text-xs font-medium text-foreground">
                  <span>Property Type</span>
                  <Input
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    required
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-foreground">
                  <span>Transaction</span>
                  <select
                    value={transactionType}
                    onChange={(e) => setTransactionType(e.target.value as "buy" | "rent" | "lease")}
                    className="h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-xs text-foreground"
                  >
                    <option value="buy">Buy</option>
                    <option value="rent">Rent</option>
                    <option value="lease">Lease</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-medium text-foreground">
                  <span>Location Label</span>
                  <Input
                    value={locationLabel}
                    onChange={(e) => setLocationLabel(e.target.value)}
                    required
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-foreground">
                  <span>Karnataka RERA No. (optional)</span>
                  <Input
                    value={reraNumber}
                    onChange={(e) => setReraNumber(e.target.value)}
                    placeholder="Verified number only"
                  />
                </label>
              </div>
            )}

            <label className="block space-y-1.5 text-xs font-medium text-foreground">
              <span>Description</span>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                minLength={10}
                maxLength={3000}
              />
            </label>

            <div className="flex justify-end gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary" disabled={creating}>
                {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                Create Draft
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading live catalogue records...
        </Card>
      ) : error ? (
        <ErrorState
          title="Catalogue unavailable"
          description={error}
          action={
            <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
              Retry
            </Button>
          }
        />
      ) : activeRows.length === 0 ? (
        <EmptyState
          title={`No ${tab} records stored in Supabase yet`}
          description="Static illustrative catalogue entries remain active on the public website until verified live records are created and published here."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/40 text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Title &amp; Slug</th>
                  {tab === "property" && <th className="px-3 py-3 font-medium">Details / RERA</th>}
                  <th className="px-3 py-3 font-medium">Publication</th>
                  {tab === "property" && <th className="px-3 py-3 font-medium">Verification</th>}
                  <th className="px-4 py-3 text-right font-medium">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {activeRows.map((row) => {
                  const prop = tab === "property" ? (row as PropertyCatalogueRow) : null;
                  const busy = busyId === row.id;
                  return (
                    <tr key={row.id} className="hover:bg-accent/35">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{row.title}</p>
                        <p className="text-[0.7rem] text-muted-foreground">
                          <code>{row.slug}</code>
                        </p>
                      </td>
                      {prop && (
                        <td className="px-3 py-3 text-muted-foreground">
                          <p>
                            {prop.property_type} &bull; {prop.transaction_type} &bull; {prop.location_label}
                          </p>
                          <p className="text-[0.7rem]">
                            RERA: {prop.rera_registration_number ?? "Not provided"}
                          </p>
                        </td>
                      )}
                      <td className="px-3 py-3">
                        <Badge variant={statusVariant(row.listing_status)} className="capitalize">
                          {row.listing_status.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      {prop && (
                        <td className="px-3 py-3">
                          <Badge variant={verVariant(prop.verification_status)} className="capitalize">
                            {prop.verification_status.replace(/_/g, " ")}
                          </Badge>
                        </td>
                      )}
                      <td className="px-4 py-3 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {prop && canVerifyProperties && prop.verification_status !== "verified" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="gold"
                              disabled={busy}
                              onClick={() =>
                                void updateRecord("property", prop.id, {
                                  verificationStatus: "verified",
                                })
                              }
                            >
                              Verify
                            </Button>
                          )}
                          {prop && canVerifyProperties && prop.verification_status !== "rejected" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={() =>
                                void updateRecord("property", prop.id, {
                                  verificationStatus: "rejected",
                                  listingStatus: "draft",
                                })
                              }
                            >
                              Reject
                            </Button>
                          )}
                          {canCreateAndPublish && row.listing_status !== "active" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="primary"
                              disabled={busy || (Boolean(prop) && prop?.verification_status !== "verified")}
                              title={
                                prop && prop.verification_status !== "verified"
                                  ? "Verify property first (Karnataka RERA gate)"
                                  : undefined
                              }
                              onClick={() =>
                                void updateRecord(tab, row.id, { listingStatus: "active" })
                              }
                            >
                              Publish
                            </Button>
                          )}
                          {canCreateAndPublish && row.listing_status !== "archived" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={() =>
                                void updateRecord(tab, row.id, { listingStatus: "archived" })
                              }
                            >
                              Archive
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
