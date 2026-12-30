"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
} from "lucide-react";
import { DIVISIONS, type DivisionId } from "@/lib/config/brand";
import {
  validateEnquiryInput,
  type EnquiryDivisionOption,
  type EnquiryFieldErrors,
  type EnquiryIntent,
  type EnquirySubmissionReceipt,
} from "@/lib/enquiry/types";
import { submitEnquiry } from "@/lib/enquiry/submit";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/ui/states";

const INTENT_LABELS: Record<EnquiryIntent, string> = {
  quotation: "Request a Quotation",
  consultation: "Consultation",
  "event-planning": "Event Planning Enquiry",
  "custom-menu": "Custom Menu Enquiry",
  buy: "Buy Enquiry",
  rent: "Rent / Lease Enquiry",
  retail: "Retail Enquiry",
  wholesale: "Wholesale Enquiry",
  bulk: "Bulk Order Enquiry",
};

export interface QuotationRequestFormProps {
  defaultDivision: DivisionId;
  defaultItemName?: string;
  defaultItemSlug?: string;
  defaultIntent?: EnquiryIntent;
  requirementsLabel?: string;
  requirementsPlaceholder?: string;
  showBudgetRange?: boolean;
  heading?: string;
  description?: string;
}

export function QuotationRequestForm({
  defaultDivision,
  defaultItemName,
  defaultItemSlug,
  defaultIntent = "quotation",
  requirementsLabel = "Quantity / Event / Property Requirements",
  requirementsPlaceholder = "Optional: guest count, order quantity, preferred location, or timeline...",
  showBudgetRange = true,
  heading = "Request a Quotation",
  description = "All enquiries are reviewed directly by the PKM team. Zero online payments or checkout steps are involved.",
}: QuotationRequestFormProps) {
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [division, setDivision] =
    React.useState<EnquiryDivisionOption>(defaultDivision);
  const [itemName, setItemName] = React.useState(defaultItemName ?? "");
  const [intent, setIntent] = React.useState<EnquiryIntent>(defaultIntent);
  const [requirements, setRequirements] = React.useState("");
  const [budgetRange, setBudgetRange] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [errors, setErrors] = React.useState<EnquiryFieldErrors>({});
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [receipt, setReceipt] = React.useState<EnquirySubmissionReceipt | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateEnquiryInput({
      fullName,
      email,
      phone,
      division,
      itemName,
      itemSlug: defaultItemSlug,
      enquiryIntent: intent,
      requirements,
      budgetRange,
      message,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const result = await submitEnquiry(validation.sanitized);
      if (!result.ok || !result.receipt) {
        setSubmitError(result.error ?? "Unable to generate local preview receipt.");
        return;
      }
      setReceipt(result.receipt);
    } catch {
      setSubmitError("Unexpected error preparing local quotation preview.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setDivision(defaultDivision);
    setItemName(defaultItemName ?? "");
    setIntent(defaultIntent);
    setRequirements("");
    setBudgetRange("");
    setMessage("");
    setErrors({});
    setSubmitError(null);
    setReceipt(null);
  };

  return (
    <Card id="quotation" className="scroll-mt-24 p-6 sm:p-8">
      {receipt ? (
        <div role="status" aria-live="polite" className="space-y-5">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-success/35 bg-success-soft text-success">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <Badge variant="warning" className="mb-2">
                Demo / Local Preview Receipt
              </Badge>
              <h3 className="font-display text-lg font-semibold text-foreground">
                Quotation Request Validated Locally (Not Delivered)
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {receipt.note}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 rounded-[var(--radius-lg)] border border-border bg-background-secondary p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground uppercase">Demo Reference</dt>
              <dd className="mt-0.5 font-mono font-semibold text-foreground">
                {receipt.referenceId}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground uppercase">Enquiry Type</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {receipt.enquiryIntent ? INTENT_LABELS[receipt.enquiryIntent] : "General"}
              </dd>
            </div>
            {receipt.itemName && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground uppercase">Catalogue Item</dt>
                <dd className="mt-0.5 text-foreground">{receipt.itemName}</dd>
              </div>
            )}
            {receipt.requirements && (
              <div>
                <dt className="text-xs text-muted-foreground uppercase">Requirements</dt>
                <dd className="mt-0.5 text-foreground">{receipt.requirements}</dd>
              </div>
            )}
            {receipt.budgetRange && (
              <div>
                <dt className="text-xs text-muted-foreground uppercase">Budget Range</dt>
                <dd className="mt-0.5 text-foreground">{receipt.budgetRange}</dd>
              </div>
            )}
          </dl>

          <Button variant="primary" onClick={reset}>
            Prepare Another Request
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-semibold text-card-foreground">
              {heading}
            </h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>

          <div className="rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft px-4 py-3 text-xs leading-relaxed text-warning-foreground">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                <strong>Local Preview Only:</strong> Production backend
                delivery is not yet connected. Submitting validates fields and
                generates an honest local receipt.
              </p>
            </div>
          </div>

          {submitError && (
            <ErrorState
              title="Submission Error"
              description={submitError}
              className="py-4"
            />
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="q-name" className="text-xs font-semibold text-foreground">
                Customer Name <span className="text-error">*</span>
              </label>
              <Input
                id="q-name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                }}
                placeholder="Your full name"
                aria-invalid={Boolean(errors.fullName)}
              />
              {errors.fullName && (
                <p className="text-xs font-medium text-error">{errors.fullName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="q-email" className="text-xs font-semibold text-foreground">
                Email Address <span className="text-error">*</span>
              </label>
              <Input
                id="q-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && (
                <p className="text-xs font-medium text-error">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label htmlFor="q-phone" className="text-xs font-semibold text-foreground">
                Phone <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="q-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                }}
                placeholder="Optional phone"
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone && (
                <p className="text-xs font-medium text-error">{errors.phone}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="q-division" className="text-xs font-semibold text-foreground">
                Division <span className="text-error">*</span>
              </label>
              <Select
                value={division}
                onValueChange={(v) => setDivision(v as EnquiryDivisionOption)}
              >
                <SelectTrigger id="q-division">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General Corporate</SelectItem>
                  {DIVISIONS.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="q-intent" className="text-xs font-semibold text-foreground">
                Enquiry Type
              </label>
              <Select
                value={intent}
                onValueChange={(v) => setIntent(v as EnquiryIntent)}
              >
                <SelectTrigger id="q-intent">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(INTENT_LABELS) as EnquiryIntent[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {INTENT_LABELS[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="q-item" className="text-xs font-semibold text-foreground">
                Catalogue Item / Service
              </label>
              <Input
                id="q-item"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Selected service, product, or general enquiry"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="q-req" className="text-xs font-semibold text-foreground">
                {requirementsLabel}
              </label>
              <Input
                id="q-req"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder={requirementsPlaceholder}
              />
            </div>
          </div>

          {showBudgetRange && (
            <div className="space-y-1.5">
              <label htmlFor="q-budget" className="text-xs font-semibold text-foreground">
                Indicative Budget Range{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="q-budget"
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                placeholder="Optional — share only if you wish to guide scoping"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="q-message" className="text-xs font-semibold text-foreground">
              Additional Message <span className="text-error">*</span>
            </label>
            <Textarea
              id="q-message"
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
              }}
              placeholder="Share details so the right PKM team can prepare a tailored response..."
              aria-invalid={Boolean(errors.message)}
            />
            {errors.message ? (
              <p className="text-xs font-medium text-error">{errors.message}</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Minimum 15 characters ({message.trim().length}/2000)
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <Button type="submit" size="lg" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
                  Validating...
                </>
              ) : (
                <>
                  Submit Quotation Preview
                  <Send className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
