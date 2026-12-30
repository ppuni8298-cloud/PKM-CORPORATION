"use client";

import * as React from "react";
import { Download, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import {
  ALLOWED_QUOTATION_TRANSITIONS,
  QUOTATION_STATUS_LABELS,
  getQuotationStatusBadgeVariant,
} from "@/lib/phase7/constants";
import { formatCurrency } from "@/lib/phase7/calculations";
import type { QuotationStatusEnum } from "@/lib/supabase/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface QuotationDetail {
  id: string;
  reference_code: string;
  title: string;
  status: QuotationStatusEnum;
  currency_code: string;
  customer_name: string;
  customer_email: string;
  subtotal: number;
  discount_amount: number;
  tax_rate_percent: number;
  tax_amount: number;
  grand_total: number;
  valid_until: string | null;
  customer_notes: string | null;
  internal_notes: string | null;
  terms_and_conditions: string | null;
  customer_response_note: string | null;
}

interface LineRow {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
  line_total: number;
}

export function StaffQuotationDetailClient({ quotationId }: { quotationId: string }) {
  const [quotation, setQuotation] = React.useState<QuotationDetail | null>(null);
  const [lines, setLines] = React.useState<LineRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [msg, setMsg] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`/api/quotations/${quotationId}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) setError(j?.error?.message ?? "Unable to load quotation.");
      else {
        setQuotation(j.data.quotation);
        setLines(j.data.lineItems ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [quotationId]);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  async function transition(nextStatus: QuotationStatusEnum) {
    setBusy(true);
    setError(null);
    setMsg(null);
    try {
      const r = await fetch(`/api/quotations/${quotationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) setError(j?.error?.message ?? "Transition failed.");
      else {
        setMsg(`Quotation updated to ${QUOTATION_STATUS_LABELS[nextStatus]}.`);
        await load();
      }
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
        Loading quotation...
      </Card>
    );
  }
  if (!quotation) return <Card className="p-6 text-sm text-error-foreground">{error ?? "Not found."}</Card>;

  const allowedNext = ALLOWED_QUOTATION_TRANSITIONS[quotation.status] ?? [];

  return (
    <div className="space-y-6">
      <Card className="space-y-6 p-6 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-gold-foreground">
                {quotation.reference_code}
              </span>
              <Badge variant={getQuotationStatusBadgeVariant(quotation.status)}>
                {QUOTATION_STATUS_LABELS[quotation.status]}
              </Badge>
            </div>
            <h2 className="font-display text-2xl font-bold text-foreground">
              {quotation.title}
            </h2>
            <p className="text-xs text-muted-foreground">
              {quotation.customer_name} ({quotation.customer_email})
              {quotation.valid_until ? ` • Valid until ${quotation.valid_until}` : ""}
            </p>
          </div>
          <Button asChild variant="outline">
            <a href={`/api/quotations/${quotation.id}/pdf`}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PDF
            </a>
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                <th className="py-2 pr-4">Description</th>
                <th className="px-2 py-2 text-right">Qty</th>
                <th className="px-2 py-2">Unit</th>
                <th className="px-2 py-2 text-right">Price</th>
                <th className="py-2 pl-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lines.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 pr-4">{l.description}</td>
                  <td className="px-2 py-3 text-right font-mono">{l.quantity}</td>
                  <td className="px-2 py-3 text-muted-foreground">{l.unit}</td>
                  <td className="px-2 py-3 text-right font-mono">
                    {formatCurrency(Number(l.unit_price), quotation.currency_code)}
                  </td>
                  <td className="py-3 pl-2 text-right font-mono font-semibold">
                    {formatCurrency(Number(l.line_total), quotation.currency_code)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ml-auto max-w-xs space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-mono">{formatCurrency(Number(quotation.subtotal), quotation.currency_code)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Discount</span>
            <span className="font-mono">{formatCurrency(Number(quotation.discount_amount), quotation.currency_code)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tax ({quotation.tax_rate_percent}%)</span>
            <span className="font-mono">{formatCurrency(Number(quotation.tax_amount), quotation.currency_code)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 font-display text-base font-bold">
            <span>Grand Total</span>
            <span className="font-mono text-gold-foreground">
              {formatCurrency(Number(quotation.grand_total), quotation.currency_code)}
            </span>
          </div>
        </div>

        {quotation.internal_notes && (
          <div className="rounded-[var(--radius-md)] border border-warning/30 bg-warning-soft p-4 text-xs text-warning-foreground">
            <p className="mb-1 font-semibold">Internal Staff Notes (Never Shown to Customer)</p>
            <p>{quotation.internal_notes}</p>
          </div>
        )}

        {quotation.customer_response_note && (
          <div className="rounded-[var(--radius-md)] border border-border bg-secondary/50 p-4 text-xs">
            <p className="mb-1 font-semibold text-foreground">Customer Response Note</p>
            <p className="text-muted-foreground">{quotation.customer_response_note}</p>
          </div>
        )}
      </Card>

      {msg && (
        <div role="status" className="flex items-center gap-2 rounded-[var(--radius-md)] border border-success/35 bg-success-soft p-3 text-xs text-foreground">
          <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
          <span>{msg}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {allowedNext.length > 0 && (
        <Card className="space-y-3 p-6">
          <h3 className="font-display text-base font-semibold text-foreground">
            Approval &amp; Status Workflow
          </h3>
          <div className="flex flex-wrap gap-2">
            {allowedNext.map((st) => (
              <Button
                key={st}
                type="button"
                size="sm"
                disabled={busy}
                variant={st === "approved" || st === "sent" ? "primary" : "outline"}
                onClick={() => void transition(st)}
              >
                {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                Mark as {QUOTATION_STATUS_LABELS[st]}
              </Button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
