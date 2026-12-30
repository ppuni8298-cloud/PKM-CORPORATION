"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Send,
} from "lucide-react";
import {
  DIVISIONS,
  getDivisionById,
  type DivisionConfig,
  type DivisionId,
} from "@/lib/config/brand";
import {
  validateEnquiryInput,
  type EnquiryDivisionOption,
  type EnquiryFieldErrors,
  type EnquirySubmissionReceipt,
} from "@/lib/enquiry/types";
import { submitEnquiry } from "@/lib/enquiry/submit";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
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

export interface DivisionEnquirySectionProps {
  division: DivisionConfig;
  heading: string;
  description: string;
  placeholder: string;
  relatedDivisions: readonly DivisionId[];
}

export function DivisionEnquirySection({
  division,
  heading,
  description,
  placeholder,
  relatedDivisions,
}: DivisionEnquirySectionProps) {
  const [selectedDivision, setSelectedDivision] =
    React.useState<EnquiryDivisionOption>(division.id);
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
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
      division: selectedDivision,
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
        setSubmitError(result.error ?? "Could not generate preview receipt.");
        return;
      }
      setReceipt(result.receipt);
    } catch {
      setSubmitError("Unexpected error preparing local enquiry preview.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setMessage("");
    setErrors({});
    setSubmitError(null);
    setReceipt(null);
    setSelectedDivision(division.id);
  };

  return (
    <Section id="enquiry" tone="secondary" spacing="lg">
      <Container className="space-y-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left intro + sibling links */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-3">
              <p
                className="font-display text-[0.72rem] font-semibold tracking-[0.2em] uppercase"
                style={{ color: division.accentTextToken }}
              >
                Direct Division Enquiry
              </p>
              <h2
                className="font-display font-bold tracking-tight text-foreground"
                style={{ fontSize: "var(--text-h2)" }}
              >
                {heading}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                {description}
              </p>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-warning/35 bg-warning-soft p-4 text-xs leading-relaxed text-warning-foreground">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  <strong>Demo / Local Preview Mode:</strong> Enquiries are
                  validated locally and are not sent to a live server or
                  database. Zero online payments or checkout flows exist.
                </p>
              </div>
            </div>

            <div className="space-y-3 rounded-[var(--radius-lg)] border border-border bg-card p-5">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Explore Related PKM Divisions
              </p>
              <ul className="space-y-2">
                {relatedDivisions.map((relId) => {
                  const rel = getDivisionById(relId);
                  return (
                    <li key={rel.id}>
                      <Link
                        href={rel.futureHref}
                        className="flex items-center justify-between rounded-[var(--radius-md)] border border-border px-3.5 py-2.5 text-sm transition-colors hover:border-border-strong hover:bg-accent"
                      >
                        <span className="flex items-center gap-2.5 font-medium text-foreground">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: rel.accentToken }}
                            aria-hidden="true"
                          />
                          {rel.name}
                        </span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Right enquiry form */}
          <Card className="p-6 sm:p-8 lg:col-span-7">
            {receipt ? (
              <div role="status" aria-live="polite" className="space-y-5 py-3">
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-success/35 bg-success-soft text-success">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <Badge variant="warning" className="mb-2">
                      Demo / Local Preview Receipt
                    </Badge>
                    <h3 className="font-display text-lg font-semibold text-foreground">
                      Enquiry Validated Locally (Not Delivered)
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {receipt.note}
                    </p>
                  </div>
                </div>
                <div className="rounded-[var(--radius-md)] border border-border bg-background-secondary p-4 text-sm">
                  <p className="text-xs text-muted-foreground uppercase">
                    Demo Reference
                  </p>
                  <p className="mt-0.5 font-mono font-semibold text-foreground">
                    {receipt.referenceId}
                  </p>
                </div>
                <Button variant="primary" onClick={reset}>
                  Submit Another Enquiry
                </Button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-4"
                aria-label={`${division.name} enquiry form`}
              >
                {submitError && (
                  <ErrorState
                    title="Submission Error"
                    description={submitError}
                    className="py-4"
                  />
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor={`name-${division.id}`}
                      className="text-xs font-semibold text-foreground"
                    >
                      Full Name <span className="text-error">*</span>
                    </label>
                    <Input
                      id={`name-${division.id}`}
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
                    <label
                      htmlFor={`email-${division.id}`}
                      className="text-xs font-semibold text-foreground"
                    >
                      Email Address <span className="text-error">*</span>
                    </label>
                    <Input
                      id={`email-${division.id}`}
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor={`phone-${division.id}`}
                      className="text-xs font-semibold text-foreground"
                    >
                      Phone Number <span className="font-normal text-muted-foreground">(optional)</span>
                    </label>
                    <Input
                      id={`phone-${division.id}`}
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                      }}
                      placeholder="Optional contact number"
                      aria-invalid={Boolean(errors.phone)}
                    />
                    {errors.phone && (
                      <p className="text-xs font-medium text-error">{errors.phone}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor={`division-${division.id}`}
                      className="text-xs font-semibold text-foreground"
                    >
                      Division <span className="text-error">*</span>
                    </label>
                    <Select
                      value={selectedDivision}
                      onValueChange={(val) =>
                        setSelectedDivision(val as EnquiryDivisionOption)
                      }
                    >
                      <SelectTrigger id={`division-${division.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">
                          General Corporate Enquiry
                        </SelectItem>
                        {DIVISIONS.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={`message-${division.id}`}
                    className="text-xs font-semibold text-foreground"
                  >
                    Requirement / Message <span className="text-error">*</span>
                  </label>
                  <Textarea
                    id={`message-${division.id}`}
                    rows={4}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                    }}
                    placeholder={placeholder}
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

                <div className="flex justify-end pt-2">
                  <Button type="submit" size="lg" variant="primary" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
                        Validating...
                      </>
                    ) : (
                      <>
                        Submit Enquiry Preview
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      </Container>
    </Section>
  );
}
