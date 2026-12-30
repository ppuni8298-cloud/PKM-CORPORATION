"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus, Trash2, Loader2, Download, AlertCircle, X } from "lucide-react";
import { DIVISIONS } from "@/lib/config/brand";
import {
  QUOTATION_STATUS_LABELS,
  getQuotationStatusBadgeVariant,
} from "@/lib/phase7/constants";
import {
  calculateQuotationTotals,
  formatCurrency,
} from "@/lib/phase7/calculations";
import type { DiscountTypeEnum, QuotationStatusEnum } from "@/lib/supabase/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/ui/states";

interface QuotationRow {
  id: string;
  reference_code: string;
  title: string;
  customer_name: string;
  customer_email: string;
  status: QuotationStatusEnum;
  currency_code: string;
  grand_total: number;
  valid_until: string | null;
  created_at: string;
}

export function StaffQuotationsClient({
  isCentralAdmin,
  defaultDivisionSlug,
}: {
  isCentralAdmin: boolean;
  defaultDivisionSlug: string;
}) {
  const searchParams = useSearchParams();
  const initialLeadId = searchParams.get("leadId");
  const initialName = searchParams.get("name") ?? "";
  const initialEmail = searchParams.get("email") ?? "";

  const [items, setItems] = React.useState<QuotationRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [showBuilder, setShowBuilder] = React.useState(Boolean(initialLeadId));

  const [title, setTitle] = React.useState("");
  const [division, setDivision] = React.useState(defaultDivisionSlug || "technologies");
  const [customerName, setCustomerName] = React.useState(initialName);
  const [customerEmail, setCustomerEmail] = React.useState(initialEmail);
  const [customerCompany, setCustomerCompany] = React.useState("");
  const [discountType, setDiscountType] = React.useState<DiscountTypeEnum>("none");
  const [discountValue, setDiscountValue] = React.useState("0");
  const [taxRatePercent, setTaxRatePercent] = React.useState("18");
  const [validUntil, setValidUntil] = React.useState("");
  const [customerNotes, setCustomerNotes] = React.useState("");
  const [internalNotes, setInternalNotes] = React.useState("");
  const [lineItems, setLineItems] = React.useState([
    { description: "", quantity: "1", unit: "unit", unitPrice: "0" },
  ]);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/quotations/manage", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j?.error?.message ?? "Unable to load quotations.");
      } else {
        setItems(j.data.items ?? []);
      }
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

  const previewTotals = calculateQuotationTotals(
    lineItems.map((l) => ({
      description: l.description,
      quantity: Number(l.quantity) || 0,
      unit: l.unit || "unit",
      unitPrice: Number(l.unitPrice) || 0,
    })),
    discountType,
    Number(discountValue) || 0,
    Number(taxRatePercent) || 0
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const r = await fetch("/api/quotations/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: initialLeadId || null,
          division,
          title,
          customerName,
          customerEmail,
          customerCompany: customerCompany || null,
          currencyCode: "INR",
          discountType,
          discountValue: Number(discountValue) || 0,
          taxRatePercent: Number(taxRatePercent) || 0,
          validUntil: validUntil || null,
          customerNotes: customerNotes || null,
          internalNotes: internalNotes || null,
          lineItems: lineItems.map((l) => ({
            description: l.description,
            quantity: Number(l.quantity),
            unit: l.unit || "unit",
            unitPrice: Number(l.unitPrice),
          })),
        }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j?.error?.message ?? "Unable to create quotation.");
      } else {
        setShowBuilder(false);
        setTitle("");
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Business quotations only — no online payment collection or checkout invoices.
        </p>
        <Button type="button" variant="primary" onClick={() => setShowBuilder((p) => !p)}>
          {showBuilder ? <X className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
          {showBuilder ? "Close Builder" : "New Quotation"}
        </Button>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-3 text-xs text-warning-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {showBuilder && (
        <Card className="p-6">
          <h3 className="mb-4 font-display text-lg font-semibold text-foreground">
            Create Business Quotation
          </h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input placeholder="Quotation title *" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <select
                aria-label="Division"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                disabled={!isCentralAdmin}
                className="h-11 rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm"
              >
                {DIVISIONS.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <Input placeholder="Customer name *" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
              <Input type="email" placeholder="Customer email *" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} required />
              <Input placeholder="Company (optional)" value={customerCompany} onChange={(e) => setCustomerCompany(e.target.value)} />
              <Input type="date" aria-label="Valid until" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
            </div>

            <div className="space-y-2.5 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-foreground uppercase">Line Items</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setLineItems((p) => [...p, { description: "", quantity: "1", unit: "unit", unitPrice: "0" }])
                  }
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Row
                </Button>
              </div>
              {lineItems.map((line, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <Input
                    className="col-span-12 sm:col-span-5"
                    placeholder="Description *"
                    value={line.description}
                    onChange={(e) =>
                      setLineItems((prev) => prev.map((r, i) => (i === idx ? { ...r, description: e.target.value } : r)))
                    }
                    required
                  />
                  <Input
                    className="col-span-4 sm:col-span-2"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Qty"
                    value={line.quantity}
                    onChange={(e) =>
                      setLineItems((prev) => prev.map((r, i) => (i === idx ? { ...r, quantity: e.target.value } : r)))
                    }
                    required
                  />
                  <Input
                    className="col-span-4 sm:col-span-2"
                    placeholder="Unit"
                    value={line.unit}
                    onChange={(e) =>
                      setLineItems((prev) => prev.map((r, i) => (i === idx ? { ...r, unit: e.target.value } : r)))
                    }
                  />
                  <Input
                    className="col-span-3 sm:col-span-2"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Price"
                    value={line.unitPrice}
                    onChange={(e) =>
                      setLineItems((prev) => prev.map((r, i) => (i === idx ? { ...r, unitPrice: e.target.value } : r)))
                    }
                    required
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={lineItems.length === 1}
                    onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                    className="col-span-1 px-0"
                    aria-label="Remove line item"
                  >
                    <Trash2 className="h-4 w-4 text-error-foreground" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-3">
              <select
                aria-label="Discount type"
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as DiscountTypeEnum)}
                className="h-11 rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm"
              >
                <option value="none">No Discount</option>
                <option value="fixed">Fixed Discount (INR)</option>
                <option value="percent">Percent Discount (%)</option>
              </select>
              <Input type="number" min="0" step="0.01" placeholder="Discount value" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} />
              <Input type="number" min="0" max="100" step="0.01" placeholder="Tax rate %" value={taxRatePercent} onChange={(e) => setTaxRatePercent(e.target.value)} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Textarea rows={2} placeholder="Customer-visible notes" value={customerNotes} onChange={(e) => setCustomerNotes(e.target.value)} />
              <Textarea rows={2} placeholder="Internal staff notes (hidden from customer)" value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} />
            </div>

            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-muted-foreground">
                Subtotal: <strong className="font-mono text-foreground">{formatCurrency(previewTotals.subtotal)}</strong> • Discount:{" "}
                <strong className="font-mono text-foreground">{formatCurrency(previewTotals.discountAmount)}</strong> • Tax:{" "}
                <strong className="font-mono text-foreground">{formatCurrency(previewTotals.taxAmount)}</strong> • Grand Total:{" "}
                <strong className="font-mono text-gold-foreground">{formatCurrency(previewTotals.grandTotal)}</strong>
              </div>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Save Draft Quotation
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading quotations...
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          title="No quotations created yet"
          description="Use New Quotation or convert a qualified lead to draft a formal business quotation."
        />
      ) : (
        <div className="space-y-3">
          {items.map((q) => (
            <Card key={q.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-gold-foreground">
                    {q.reference_code}
                  </span>
                  <Badge variant={getQuotationStatusBadgeVariant(q.status)}>
                    {QUOTATION_STATUS_LABELS[q.status]}
                  </Badge>
                </div>
                <p className="font-display text-base font-semibold text-foreground">{q.title}</p>
                <p className="text-xs text-muted-foreground">
                  {q.customer_name} ({q.customer_email}) •{" "}
                  <strong className="font-mono text-foreground">
                    {formatCurrency(Number(q.grand_total), q.currency_code)}
                  </strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button asChild size="sm" variant="outline">
                  <a href={`/api/quotations/${q.id}/pdf`}>
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    PDF
                  </a>
                </Button>
                <Button asChild size="sm" variant="primary">
                  <Link href={`/admin/quotations/${q.id}`}>Manage</Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
