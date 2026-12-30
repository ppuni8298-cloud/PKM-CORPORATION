"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Paperclip,
  Phone,
  Send,
  X,
} from "lucide-react";
import { BRAND_CONFIG, DIVISIONS } from "@/lib/config/brand";
import {
  validateEnquiryInput,
  type EnquiryDivisionOption,
  type EnquiryFieldErrors,
} from "@/lib/enquiry/types";
import {
  CONTACT_METHOD_LABELS,
  ENQUIRY_CATEGORY_LABELS,
} from "@/lib/phase7/constants";
import type {
  EnquiryCategoryEnum,
  PreferredContactMethodEnum,
} from "@/lib/supabase/types";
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

export interface ContactSectionProps {
  selectedDivision: EnquiryDivisionOption;
  onDivisionChange: (division: EnquiryDivisionOption) => void;
}

const DIVISION_LABELS: Record<EnquiryDivisionOption, string> = {
  general: "General Corporate Enquiry",
  technologies: "PKM Technologies",
  events: "PKM Events",
  catering: "PKM Catering",
  realty: "PKM Realty",
  "fashion-wholesale": "PKM Fashion & Wholesale",
};

interface LiveReceipt {
  referenceCode: string;
  division: EnquiryDivisionOption;
  fullName: string;
  email: string;
  category: EnquiryCategoryEnum;
  preferredContact: PreferredContactMethodEnum;
  attachmentName?: string;
}

/**
 * Live Contact & Business Enquiry Section (Phase 7).
 *
 * Submits directly to Supabase via `POST /api/enquiries` with enquiry category,
 * preferred contact method, optional supporting attachment (`POST /api/attachments`),
 * and honeypot spam protection. Never fakes delivery or fabricates contacts.
 */
export function ContactSection({
  selectedDivision,
  onDivisionChange,
}: ContactSectionProps) {
  const fileRef = React.useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [category, setCategory] = React.useState<EnquiryCategoryEnum>("general");
  const [preferredContact, setPreferredContact] =
    React.useState<PreferredContactMethodEnum>("email");
  const [message, setMessage] = React.useState("");
  const [website, setWebsite] = React.useState(""); // invisible honeypot
  const [attachment, setAttachment] = React.useState<File | null>(null);

  const [errors, setErrors] = React.useState<EnquiryFieldErrors>({});
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [receipt, setReceipt] = React.useState<LiveReceipt | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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
      let attachmentMediaId: string | undefined;
      if (attachment) {
        const fd = new FormData();
        fd.append("file", attachment);
        fd.append("division", selectedDivision);
        const upRes = await fetch("/api/attachments", {
          method: "POST",
          body: fd,
        });
        const upJson = await upRes.json();
        if (!upRes.ok || !upJson.ok) {
          setSubmitError(
            upJson?.error?.message ?? "Unable to upload supporting attachment."
          );
          setIsSubmitting(false);
          return;
        }
        attachmentMediaId = upJson.data.attachmentMediaId;
      }

      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: validation.sanitized.fullName,
          email: validation.sanitized.email,
          phone: validation.sanitized.phone || undefined,
          division: selectedDivision,
          enquiryCategory: category,
          preferredContactMethod: preferredContact,
          attachmentMediaId,
          message: validation.sanitized.message,
          sourcePath: typeof window !== "undefined" ? window.location.pathname : "/",
          website,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.ok || !json.data?.referenceCode) {
        setSubmitError(
          json?.error?.message ??
            "Unable to record your enquiry right now. Please try again later."
        );
        return;
      }

      setReceipt({
        referenceCode: json.data.referenceCode,
        division: selectedDivision,
        fullName: validation.sanitized.fullName,
        email: validation.sanitized.email,
        category,
        preferredContact,
        attachmentName: attachment?.name,
      });
    } catch {
      setSubmitError(
        "A network error occurred while submitting your enquiry. Nothing was recorded."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setCategory("general");
    setPreferredContact("email");
    setMessage("");
    setWebsite("");
    setAttachment(null);
    setErrors({});
    setSubmitError(null);
    setReceipt(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Section id="contact" tone="secondary" spacing="lg">
      <Container className="space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="pkm-eyebrow">Contact &amp; Enquiries</p>
          <h2
            className="font-display font-bold tracking-tight text-foreground"
            style={{ fontSize: "var(--text-h1)" }}
          >
            Start a Direct Business Conversation
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            Share your requirement with the relevant PKM division to receive a
            live reference number and tailored quotation. All business
            arrangements happen directly—no online payments are collected.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <Card className="p-6 sm:p-7">
              <Badge variant="gold" className="mb-4">
                Communication Channels
              </Badge>
              <h3 className="font-display text-lg font-semibold text-card-foreground">
                Direct Enquiry &amp; Quotation Model
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Official corporate telephone, email, and WhatsApp contact
                details will be published here once finalized. No placeholder or
                unverified contact numbers are displayed.
              </p>

              <ul className="mt-6 space-y-4 border-t border-border pt-5 text-sm">
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-border bg-background-secondary text-gold-foreground">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">Location</p>
                    <p className="text-muted-foreground">{BRAND_CONFIG.location}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-border bg-background-secondary text-muted-foreground">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">Phone Call</p>
                    <p className="text-muted-foreground">To be published upon launch configuration</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-border bg-background-secondary text-muted-foreground">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">Corporate Email</p>
                    <p className="text-muted-foreground">To be published upon launch configuration</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-border bg-background-secondary text-muted-foreground">
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-medium text-foreground">WhatsApp</p>
                    <p className="text-muted-foreground">To be configured in a future phase</p>
                  </div>
                </li>
              </ul>
            </Card>

            <Card className="p-5 text-xs leading-relaxed text-muted-foreground">
              Signed-in customers can track their submitted enquiries and view
              formal quotations inside{" "}
              <Link href="/account/enquiries" className="font-semibold text-primary hover:underline">
                My Account
              </Link>
              . Automated email confirmations require SMTP configuration.
            </Card>
          </div>

          <Card className="p-6 sm:p-8 lg:col-span-7">
            {receipt ? (
              <div role="status" aria-live="polite" className="space-y-6 py-4">
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-success/35 bg-success-soft text-success">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <Badge variant="success" className="mb-2">
                      Recorded in Supabase
                    </Badge>
                    <h3 className="font-display text-xl font-semibold text-foreground">
                      Enquiry Received
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      Your enquiry has been securely recorded with a unique
                      reference number. Keep this reference for follow-up.
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 gap-3 rounded-[var(--radius-lg)] border border-border bg-background-secondary p-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-muted-foreground uppercase">Reference Number</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-gold-foreground">
                      {receipt.referenceCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground uppercase">Division</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {DIVISION_LABELS[receipt.division]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground uppercase">Category</dt>
                    <dd className="mt-0.5 text-foreground">
                      {ENQUIRY_CATEGORY_LABELS[receipt.category]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground uppercase">Preferred Contact</dt>
                    <dd className="mt-0.5 text-foreground">
                      {CONTACT_METHOD_LABELS[receipt.preferredContact]}
                    </dd>
                  </div>
                  {receipt.attachmentName && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-muted-foreground uppercase">Attachment</dt>
                      <dd className="mt-0.5 text-foreground">{receipt.attachmentName}</dd>
                    </div>
                  )}
                </dl>

                <div className="flex flex-wrap gap-3">
                  <Button variant="primary" onClick={handleReset}>
                    Submit Another Enquiry
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/account/enquiries">Track My Enquiries</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5"
                aria-label="PKM CORPORATIONS business enquiry form"
              >
                <div>
                  <h3 className="font-display text-xl font-semibold text-card-foreground">
                    Request Information or Quotation
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Fields marked with <span className="text-error">*</span> are required.
                  </p>
                </div>

                {/* Invisible spam-protection honeypot */}
                <div aria-hidden="true" className="hidden">
                  <label htmlFor="enquiry-website">Website</label>
                  <input
                    id="enquiry-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                {submitError && (
                  <ErrorState
                    title="Submission Failed"
                    description={submitError}
                    className="py-5"
                  />
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-name" className="text-xs font-semibold text-foreground">
                      Full Name <span className="text-error">*</span>
                    </label>
                    <Input
                      id="enquiry-name"
                      autoComplete="name"
                      placeholder="Your full name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                      }}
                    />
                    {errors.fullName && (
                      <p className="text-xs font-medium text-error">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-email" className="text-xs font-semibold text-foreground">
                      Email Address <span className="text-error">*</span>
                    </label>
                    <Input
                      id="enquiry-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                      }}
                    />
                    {errors.email && (
                      <p className="text-xs font-medium text-error">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-phone" className="text-xs font-semibold text-foreground">
                      Phone Number <span className="font-normal text-muted-foreground">(optional)</span>
                    </label>
                    <Input
                      id="enquiry-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Optional contact number"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                      }}
                    />
                    {errors.phone && (
                      <p className="text-xs font-medium text-error">{errors.phone}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-division" className="text-xs font-semibold text-foreground">
                      Business Division <span className="text-error">*</span>
                    </label>
                    <Select
                      value={selectedDivision}
                      onValueChange={(v) => onDivisionChange(v as EnquiryDivisionOption)}
                    >
                      <SelectTrigger id="enquiry-division">
                        <SelectValue placeholder="Select a division" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General Corporate Enquiry</SelectItem>
                        {DIVISIONS.map((d) => (
                          <SelectItem key={d.id} value={d.id}>
                            {d.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-category" className="text-xs font-semibold text-foreground">
                      Enquiry Category
                    </label>
                    <select
                      id="enquiry-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as EnquiryCategoryEnum)}
                      className="flex h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm text-foreground"
                    >
                      {Object.entries(ENQUIRY_CATEGORY_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-contact-method" className="text-xs font-semibold text-foreground">
                      Preferred Contact Method
                    </label>
                    <select
                      id="enquiry-contact-method"
                      value={preferredContact}
                      onChange={(e) =>
                        setPreferredContact(e.target.value as PreferredContactMethodEnum)
                      }
                      className="flex h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-sm text-foreground"
                    >
                      {Object.entries(CONTACT_METHOD_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="enquiry-message" className="text-xs font-semibold text-foreground">
                    Requirement / Message <span className="text-error">*</span>
                  </label>
                  <Textarea
                    id="enquiry-message"
                    rows={5}
                    placeholder="Briefly describe your requirement, timeline, or the division service you are interested in..."
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                    }}
                  />
                  <div className="flex items-center justify-between gap-3">
                    {errors.message ? (
                      <p className="text-xs font-medium text-error">{errors.message}</p>
                    ) : (
                      <span className="text-xs text-muted-foreground">Minimum 15 characters</span>
                    )}
                    <span className="font-mono text-xs text-muted-foreground">
                      {message.trim().length}/2000
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-secondary/40 px-3.5 py-2.5 text-xs">
                  <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
                    <Paperclip className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {attachment ? attachment.name : "Optional supporting file (PDF, JPG, PNG, DOC, max 10 MB)"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                      className="sr-only"
                      onChange={(e) => setAttachment(e.target.files?.[0] ?? null)}
                      aria-label="Attach supporting document"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => fileRef.current?.click()}
                    >
                      {attachment ? "Replace" : "Attach"}
                    </Button>
                    {attachment && (
                      <button
                        type="button"
                        aria-label="Remove attachment"
                        onClick={() => {
                          setAttachment(null);
                          if (fileRef.current) fileRef.current.value = "";
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-muted-foreground">
                    Stored securely in Supabase. Zero payment data collected.
                  </p>
                  <Button type="submit" size="lg" variant="primary" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Enquiry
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
