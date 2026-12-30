import type { DivisionId } from "@/lib/config/brand";

export type EnquiryDivisionOption = DivisionId | "general";

export type EnquiryIntent =
  | "quotation"
  | "consultation"
  | "event-planning"
  | "custom-menu"
  | "buy"
  | "rent"
  | "retail"
  | "wholesale"
  | "bulk";

export interface EnquiryFormValues {
  fullName: string;
  email: string;
  phone: string;
  division: EnquiryDivisionOption;
  message: string;
  /** Optional Phase 4 catalogue/quotation metadata */
  itemName?: string;
  itemSlug?: string;
  enquiryIntent?: EnquiryIntent;
  requirements?: string;
  budgetRange?: string;
}

export type EnquiryFieldErrors = Partial<Record<keyof EnquiryFormValues, string>>;

export interface EnquiryValidationResult {
  valid: boolean;
  errors: EnquiryFieldErrors;
  sanitized: EnquiryFormValues;
}

export interface EnquirySubmissionReceipt {
  referenceId: string;
  mode: "demo-local";
  submittedAt: string;
  division: EnquiryDivisionOption;
  fullName: string;
  email: string;
  phone: string;
  itemName?: string;
  enquiryIntent?: EnquiryIntent;
  requirements?: string;
  budgetRange?: string;
  note: string;
}

export interface EnquirySubmissionResult {
  ok: boolean;
  receipt?: EnquirySubmissionReceipt;
  error?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_DIVISIONS: ReadonlySet<string> = new Set([
  "general",
  "technologies",
  "events",
  "catering",
  "realty",
  "fashion-wholesale",
]);

/**
 * Pure client/server-safe validation for corporate and catalogue enquiries.
 */
export function validateEnquiryInput(
  values: EnquiryFormValues
): EnquiryValidationResult {
  const sanitized: EnquiryFormValues = {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    division: VALID_DIVISIONS.has(values.division) ? values.division : "general",
    message: values.message.trim(),
    itemName: values.itemName?.trim() || undefined,
    itemSlug: values.itemSlug?.trim() || undefined,
    enquiryIntent: values.enquiryIntent,
    requirements: values.requirements?.trim() || undefined,
    budgetRange: values.budgetRange?.trim() || undefined,
  };

  const errors: EnquiryFieldErrors = {};

  if (sanitized.fullName.length < 2) {
    errors.fullName = "Please enter your full name (at least 2 characters).";
  } else if (sanitized.fullName.length > 120) {
    errors.fullName = "Name must be 120 characters or fewer.";
  }

  if (!sanitized.email) {
    errors.email = "Please provide an email address.";
  } else if (!EMAIL_PATTERN.test(sanitized.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (sanitized.phone) {
    const digitsOnly = sanitized.phone.replace(/\D/g, "");
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      errors.phone =
        "Please enter a valid phone number (7 to 15 digits) or leave this field blank.";
    }
  }

  if (!VALID_DIVISIONS.has(sanitized.division)) {
    errors.division = "Please select a valid business division.";
  }

  if (sanitized.message.length < 15) {
    errors.message =
      "Please share a brief description of your requirement (at least 15 characters).";
  } else if (sanitized.message.length > 2000) {
    errors.message = "Message must be 2,000 characters or fewer.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}
