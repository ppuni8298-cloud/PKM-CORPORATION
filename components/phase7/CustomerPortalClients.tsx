"use client";

import * as React from "react";
import Link from "next/link";
import {
  Download,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/ui/states";
import {
  ENQUIRY_STATUS_LABELS,
  QUOTATION_STATUS_LABELS,
  getEnquiryStatusBadgeVariant,
  getQuotationStatusBadgeVariant,
} from "@/lib/phase7/constants";
import { formatCurrency } from "@/lib/phase7/calculations";
import type { EnquiryStatus, QuotationStatusEnum } from "@/lib/supabase/types";

interface CustomerEnquiry {
  id: string;
  reference_code: string;
  enquiry_intent: string;
  status: EnquiryStatus;
  full_name: string;
  email: string;
  message: string;
  created_at: string;
}

export function CustomerEnquiriesClient() {
  const [items, setItems] = React.useState<CustomerEnquiry[]>([]);
  const [search, setSearch] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetch("/api/enquiries", { cache: "no-store" })
      .then(async (r) => ({ ok: r.ok, json: await r.json() }))
      .then(({ ok, json }) => {
        if (!ok || !json.ok) {
          setError(json?.error?.message ?? "Unable to load your enquiries.");
        } else {
          setItems(json.data.items ?? []);
        }
      })
      .catch(() => setError("Network error loading enquiries."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter(
    (e) =>
      !search.trim() ||
      e.reference_code.toLowerCase().includes(search.toLowerCase()) ||
      e.message.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference or message..."
            className="pl-9"
          />
        </div>
        <Button asChild size="sm" variant="primary">
          <Link href="/#contact">Submit New Enquiry</Link>
        </Button>
      </div>

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading your enquiries...
        </Card>
      ) : error ? (
        <Card className="p-6 text-sm text-error-foreground">{error}</Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No enquiries found"
          description="Enquiries you submit while signed in appear here with live reference numbers and status tracking."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card key={item.id} className="space-y-2.5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold text-foreground">
                  {item.reference_code}
                </span>
                <Badge variant={getEnquiryStatusBadgeVariant(item.status)}>
                  {ENQUIRY_STATUS_LABELS[item.status] ?? item.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{item.message}</p>
              <p className="text-xs text-muted-foreground">
                Submitted {new Date(item.created_at).toLocaleString("en-IN")}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

interface QuotationSummary {
  id: string;
  reference_code: string;
  title: string;
  status: QuotationStatusEnum;
  currency_code: string;
  grand_total: number;
  valid_until: string | null;
  created_at: string;
}

export function CustomerQuotationsClient() {
  const [items, setItems] = React.useState<QuotationSummary[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetch("/api/quotations/manage", { cache: "no-store" })
      .then(async (r) => ({ ok: r.ok, json: await r.json() }))
      .then(({ ok, json }) => {
        if (!ok || !json.ok) {
          setError(json?.error?.message ?? "Unable to load quotations.");
        } else {
          setItems(json.data.items ?? []);
        }
      })
      .catch(() => setError("Network error loading quotations."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
        Loading quotations...
      </Card>
    );
  }
  if (error) {
    return (
      <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-4 text-xs text-warning-foreground">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{error}</span>
      </div>
    );
  }
  if (items.length === 0) {
    return (
      <EmptyState
        title="No quotations shared yet"
        description="Formal quotations sent by PKM CORPORATIONS to your account will appear here for review and PDF download."
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((q) => (
        <Card
          key={q.id}
          className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-gold-foreground">
                {q.reference_code}
              </span>
              <Badge variant={getQuotationStatusBadgeVariant(q.status)}>
                {QUOTATION_STATUS_LABELS[q.status]}
              </Badge>
            </div>
            <h3 className="font-display text-base font-semibold text-foreground">
              {q.title}
            </h3>
            <p className="text-xs text-muted-foreground">
              Total: <strong className="text-foreground">{formatCurrency(Number(q.grand_total), q.currency_code)}</strong>
              {q.valid_until ? ` • Valid until ${q.valid_until}` : ""}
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
              <Link href={`/account/quotations/${q.id}`}>Review</Link>
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

interface QuotationDetailData {
  id: string;
  reference_code: string;
  title: string;
  status: QuotationStatusEnum;
  currency_code: string;
  customer_name: string;
  customer_email: string;
  customer_company: string | null;
  subtotal: number;
  discount_amount: number;
  tax_rate_percent: number;
  tax_amount: number;
  grand_total: number;
  valid_until: string | null;
  terms_and_conditions: string | null;
  customer_notes: string | null;
  customer_response_note: string | null;
  created_at: string;
}

interface LineRow {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
  line_total: number;
}

export function CustomerQuotationDetailClient({ quotationId }: { quotationId: string }) {
  const [quotation, setQuotation] = React.useState<QuotationDetailData | null>(null);
  const [lines, setLines] = React.useState<LineRow[]>([]);
  const [note, setNote] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`/api/quotations/${quotationId}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j?.error?.message ?? "Unable to load quotation.");
      } else {
        setQuotation(j.data.quotation);
        setLines(j.data.lineItems ?? []);
      }
    } catch {
      setError("Network error.");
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

  async function respond(decision: "accepted" | "rejected") {
    setSubmitting(true);
    setError(null);
    setFeedback(null);
    try {
      const r = await fetch(`/api/quotations/${quotationId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, note: note.trim() || undefined }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j?.error?.message ?? "Unable to record your response.");
      } else {
        setFeedback(`Quotation marked as ${decision}. Our team has been notified.`);
        await load();
      }
    } finally {
      setSubmitting(false);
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
  if (!quotation) {
    return <Card className="p-6 text-sm text-error-foreground">{error ?? "Not found."}</Card>;
  }

  const canRespond = ["sent", "viewed"].includes(quotation.status);

  return (
    <div className="space-y-6">
      <Card className="space-y-6 p-6 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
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
              Issued {quotation.created_at.slice(0, 10)}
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
                <th className="px-2 py-2 text-right">Unit Price</th>
                <th className="py-2 pl-2 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lines.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 pr-4 text-foreground">{l.description}</td>
                  <td className="px-2 py-3 text-right font-mono">{l.quantity}</td>
                  <td className="px-2 py-3 text-muted-foreground">{l.unit}</td>
                  <td className="px-2 py-3 text-right font-mono">
                    {formatCurrency(Number(l.unit_price), quotation.currency_code)}
                  </td>
                  <td className="py-3 pl-2 text-right font-mono font-medium text-foreground">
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
          {Number(quotation.discount_amount) > 0 && (
            <div className="flex justify-between text-success">
              <span>Discount</span>
              <span className="font-mono">
                - {formatCurrency(Number(quotation.discount_amount), quotation.currency_code)}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tax ({quotation.tax_rate_percent}%)</span>
            <span className="font-mono">{formatCurrency(Number(quotation.tax_amount), quotation.currency_code)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 font-display text-base font-bold text-foreground">
            <span>Grand Total</span>
            <span className="font-mono">{formatCurrency(Number(quotation.grand_total), quotation.currency_code)}</span>
          </div>
        </div>

        {quotation.customer_notes && (
          <div className="rounded-[var(--radius-md)] border border-border bg-secondary/50 p-4 text-xs text-muted-foreground">
            <p className="mb-1 font-semibold text-foreground">Notes</p>
            <p>{quotation.customer_notes}</p>
          </div>
        )}

        {quotation.terms_and_conditions && (
          <div className="rounded-[var(--radius-md)] border border-border bg-background-secondary p-4 text-xs text-muted-foreground">
            <p className="mb-1 font-semibold text-foreground">Terms &amp; Conditions</p>
            <p>{quotation.terms_and_conditions}</p>
          </div>
        )}

        <p className="rounded-[var(--radius-md)] border border-gold/30 bg-gold-soft px-4 py-3 text-xs text-gold-foreground">
          <strong>Business Quotation Notice:</strong> This is a business quotation — not a payment request or online checkout. Please contact PKM CORPORATIONS directly to proceed.
        </p>
      </Card>

      {feedback && (
        <div role="status" className="flex items-start gap-2 rounded-[var(--radius-md)] border border-success/35 bg-success-soft p-3 text-xs text-foreground">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground">
          {error}
        </div>
      )}

      {canRespond && (
        <Card className="space-y-4 p-6">
          <h3 className="font-display text-base font-semibold text-foreground">
            Respond to This Quotation
          </h3>
          <Textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional comment or clarification request for the PKM team..."
          />
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="primary"
              disabled={submitting}
              onClick={() => void respond("accepted")}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Accept Quotation
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => void respond("rejected")}
              className="text-error-foreground hover:bg-error-soft"
            >
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Decline Quotation
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
