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
import type { DivisionWorkspaceConfig } from "@/lib/phase10/divisions";
import type { ListingStatus, VerificationStatus } from "@/lib/supabase/types";

interface BaseRow {
  id: string;
  slug: string;
  title: string;
  listing_status: ListingStatus;
  verification_status: VerificationStatus;
  is_illustrative?: boolean;
  created_at: string;
}

interface ProductRow extends BaseRow {
  sku_reference: string | null;
  fashion_collection: string | null;
  dietary: string | null;
  wholesale_enquiry_available: boolean;
  retail_enquiry_available: boolean;
}

interface PropertyRow extends BaseRow {
  property_type: string;
  transaction_type: "buy" | "rent" | "lease";
  location_label: string;
  rera_registration_number: string | null;
}

export interface ManagerCatalogueTabProps {
  config: DivisionWorkspaceConfig;
  canMutate: boolean;
}

export function ManagerCatalogueTab({ config, canMutate }: ManagerCatalogueTabProps) {
  const [kind, setKind] = React.useState<"service" | "product" | "property">(config.primaryKind);
  const [services, setServices] = React.useState<BaseRow[]>([]);
  const [products, setProducts] = React.useState<ProductRow[]>([]);
  const [properties, setProperties] = React.useState<PropertyRow[]>([]);
  const [canVerify, setCanVerify] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [showCreate, setShowCreate] = React.useState(false);

  // Create form
  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [skuRef, setSkuRef] = React.useState("");
  const [collection, setCollection] = React.useState<"men" | "women" | "unisex">("men");
  const [dietary, setDietary] = React.useState<"veg" | "non_veg" | "customizable">("customizable");
  const [isIllustrative, setIsIllustrative] = React.useState(false);
  const [propertyType, setPropertyType] = React.useState("Residential");
  const [transactionType, setTransactionType] = React.useState<"buy" | "rent" | "lease">("buy");
  const [locationLabel, setLocationLabel] = React.useState("Bengaluru");
  const [reraNo, setReraNo] = React.useState("");
  const [creating, setCreating] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/manager/${config.slug}/catalogue`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load division catalogue.");
      } else {
        setServices(json.data.services ?? []);
        setProducts(json.data.products ?? []);
        setProperties(json.data.properties ?? []);
        setCanVerify(Boolean(json.data.canVerifyProperties));
      }
    } catch {
      setError("Network error loading division catalogue.");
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

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setFeedback(null);
    try {
      const payload: Record<string, unknown> = { kind, title, slug, description, isIllustrative };
      if (kind === "product") {
        payload.skuReference = skuRef.trim() || null;
        if (config.slug === "fashion-wholesale") payload.fashionCollection = collection;
        if (config.slug === "catering") payload.dietary = dietary;
      }
      if (kind === "property") {
        payload.propertyType = propertyType;
        payload.transactionType = transactionType;
        payload.locationLabel = locationLabel;
        payload.reraRegistrationNumber = reraNo.trim() || null;
      }
      const res = await fetch(`/api/manager/${config.slug}/catalogue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ type: "err", text: json?.error?.message ?? "Failed to create item." });
      } else {
        setFeedback({
          type: "ok",
          text:
            kind === "property"
              ? "Property draft created as unverified. Central verification admin must verify before publication."
              : "Draft catalogue item created.",
        });
        setShowCreate(false);
        setTitle("");
        setSlug("");
        setDescription("");
        setSkuRef("");
        setReraNo("");
        await load();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error creating item." });
    } finally {
      setCreating(false);
    }
  }

  async function patchItem(
    itemKind: "service" | "product" | "property",
    id: string,
    patch: { listingStatus?: ListingStatus; verificationStatus?: VerificationStatus }
  ) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/manager/${config.slug}/catalogue`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: itemKind, id, ...patch }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ type: "err", text: json?.error?.message ?? "Update blocked." });
      } else {
        setFeedback({ type: "ok", text: "Item updated and logged." });
        await load();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error updating item." });
    } finally {
      setBusyId(null);
    }
  }

  const activeRows = kind === "service" ? services : kind === "product" ? products : properties;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {config.supportedKinds.map((k) => {
            const count = k === "service" ? services.length : k === "product" ? products.length : properties.length;
            const label = k === "service" ? "Services" : k === "product" ? (config.slug === "catering" ? "Menu Items" : "Products") : "Properties";
            return (
              <Button
                key={k}
                type="button"
                size="sm"
                variant={kind === k ? "gold" : "outline"}
                onClick={() => {
                  setKind(k);
                  setShowCreate(false);
                }}
              >
                {label} ({count})
              </Button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </Button>
          {canMutate && (
            <Button type="button" size="sm" variant="primary" onClick={() => setShowCreate(true)}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New {kind === "service" ? "Service" : kind === "product" ? "Item" : "Property"}
            </Button>
          )}
        </div>
      </div>

      {config.slug === "realty" && kind === "property" && (
        <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-gold/35 bg-gold-soft p-3.5 text-xs text-gold-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>Karnataka RERA Compliance:</strong> Division managers cannot self-verify properties or publish unverified listings as <code>active</code>. Verified properties edited materially reset to <code>pending_verification</code>.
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

      {showCreate && canMutate && (
        <Card className="border-gold/40 p-5">
          <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-foreground">
                Add Draft {kind === "service" ? "Service" : kind === "product" ? "Product" : "Property"} — {config.name}
              </h3>
              <Button type="button" size="icon" variant="ghost" aria-label="Close form" onClick={() => setShowCreate(false)}>
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="space-y-1 text-xs font-medium text-foreground">
                <span>Title</span>
                <Input
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!slug) {
                      setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
                    }
                  }}
                  required
                  minLength={3}
                  maxLength={160}
                />
              </label>
              <label className="space-y-1 text-xs font-medium text-foreground">
                <span>Slug (lowercase &amp; hyphens)</span>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  required
                  pattern="^[a-z0-9-]+$"
                />
              </label>
            </div>

            {kind === "product" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <label className="space-y-1 text-xs font-medium text-foreground">
                  <span>SKU / Reference (optional)</span>
                  <Input value={skuRef} onChange={(e) => setSkuRef(e.target.value)} maxLength={80} />
                </label>
                {config.slug === "fashion-wholesale" && (
                  <label className="space-y-1 text-xs font-medium text-foreground">
                    <span>Collection</span>
                    <select
                      value={collection}
                      onChange={(e) => setCollection(e.target.value as "men" | "women" | "unisex")}
                      className="h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-xs"
                    >
                      <option value="men">Men&apos;s</option>
                      <option value="women">Women&apos;s</option>
                      <option value="unisex">Unisex</option>
                    </select>
                  </label>
                )}
                {config.slug === "catering" && (
                  <label className="space-y-1 text-xs font-medium text-foreground">
                    <span>Dietary Label</span>
                    <select
                      value={dietary}
                      onChange={(e) => setDietary(e.target.value as "veg" | "non_veg" | "customizable")}
                      className="h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-xs"
                    >
                      <option value="veg">Vegetarian</option>
                      <option value="non_veg">Non-Vegetarian</option>
                      <option value="customizable">Customizable</option>
                    </select>
                  </label>
                )}
              </div>
            )}

            {kind === "property" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <label className="space-y-1 text-xs font-medium text-foreground">
                  <span>Property Type</span>
                  <Input value={propertyType} onChange={(e) => setPropertyType(e.target.value)} required />
                </label>
                <label className="space-y-1 text-xs font-medium text-foreground">
                  <span>Transaction</span>
                  <select
                    value={transactionType}
                    onChange={(e) => setTransactionType(e.target.value as "buy" | "rent" | "lease")}
                    className="h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-xs"
                  >
                    <option value="buy">Buy</option>
                    <option value="rent">Rent</option>
                    <option value="lease">Lease</option>
                  </select>
                </label>
                <label className="space-y-1 text-xs font-medium text-foreground">
                  <span>Location Label</span>
                  <Input value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} required />
                </label>
                <label className="space-y-1 text-xs font-medium text-foreground">
                  <span>Karnataka RERA No. (optional)</span>
                  <Input value={reraNo} onChange={(e) => setReraNo(e.target.value)} placeholder="Verified number only" />
                </label>
              </div>
            )}

            <label className="block space-y-1 text-xs font-medium text-foreground">
              <span>Description</span>
              <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required minLength={10} />
            </label>

            {kind !== "property" && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground">
                <input
                  type="checkbox"
                  checked={isIllustrative}
                  onChange={(e) => setIsIllustrative(e.target.checked)}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                Mark as illustrative example (not confirmed inventory)
              </label>
            )}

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
          Loading {config.name} catalogue...
        </Card>
      ) : error ? (
        <ErrorState title="Catalogue unavailable" description={error} />
      ) : activeRows.length === 0 ? (
        <EmptyState
          title={`No live ${kind} records in ${config.name}`}
          description="Static illustrative items continue displaying on the public division catalogue until live records are created here."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/40 text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Title</th>
                  {kind === "property" && <th className="px-3 py-3 font-medium">RERA / Details</th>}
                  {kind === "product" && <th className="px-3 py-3 font-medium">Meta</th>}
                  <th className="px-3 py-3 font-medium">Status</th>
                  {kind === "property" && <th className="px-3 py-3 font-medium">Verification</th>}
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {activeRows.map((row) => {
                  const prop = kind === "property" ? (row as PropertyRow) : null;
                  const prod = kind === "product" ? (row as ProductRow) : null;
                  const busy = busyId === row.id;
                  return (
                    <tr key={row.id} className="hover:bg-accent/35">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{row.title}</p>
                        <p className="text-[0.7rem] text-muted-foreground"><code>{row.slug}</code></p>
                      </td>
                      {prop && (
                        <td className="px-3 py-3 text-muted-foreground">
                          <p>{prop.property_type} &bull; {prop.transaction_type} &bull; {prop.location_label}</p>
                          <p className="text-[0.7rem]">RERA: {prop.rera_registration_number ?? "Not provided"}</p>
                        </td>
                      )}
                      {prod && (
                        <td className="px-3 py-3 text-muted-foreground">
                          {prod.sku_reference ? <span>SKU: {prod.sku_reference}</span> : <span>No SKU</span>}
                          {prod.fashion_collection && <span className="ml-2 capitalize">{prod.fashion_collection}</span>}
                          {prod.dietary && <span className="ml-2 capitalize">{prod.dietary.replace("_", " ")}</span>}
                        </td>
                      )}
                      <td className="px-3 py-3">
                        <Badge variant={row.listing_status === "active" ? "success" : "default"} className="capitalize">
                          {row.listing_status.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      {prop && (
                        <td className="px-3 py-3">
                          <Badge variant={prop.verification_status === "verified" ? "success" : prop.verification_status === "rejected" ? "error" : "warning"} className="capitalize">
                            {prop.verification_status.replace(/_/g, " ")}
                          </Badge>
                        </td>
                      )}
                      <td className="px-4 py-3 text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {prop && canVerify && prop.verification_status !== "verified" && (
                            <Button type="button" size="sm" variant="gold" disabled={busy} onClick={() => void patchItem("property", prop.id, { verificationStatus: "verified" })}>
                              Verify
                            </Button>
                          )}
                          {canMutate && row.listing_status !== "active" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="primary"
                              disabled={busy || (Boolean(prop) && prop?.verification_status !== "verified")}
                              onClick={() => void patchItem(kind, row.id, { listingStatus: "active" })}
                            >
                              Publish
                            </Button>
                          )}
                          {canMutate && row.listing_status !== "archived" && (
                            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => void patchItem(kind, row.id, { listingStatus: "archived" })}>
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
