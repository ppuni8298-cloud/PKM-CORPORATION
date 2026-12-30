import {
  validateEnquiryInput,
  type EnquiryFormValues,
  type EnquirySubmissionResult,
} from "./types";

/**
 * Enquiry & Quotation Submission Boundary (Demo / Local Preview Only).
 *
 * Production Supabase persistence and corporate delivery channels are NOT
 * configured yet. This boundary always returns an honest local receipt
 * and never claims a message was sent or stored remotely.
 */
export async function submitEnquiry(
  input: EnquiryFormValues
): Promise<EnquirySubmissionResult> {
  const validation = validateEnquiryInput(input);
  if (!validation.valid) {
    return {
      ok: false,
      error: "Please correct the highlighted fields and try again.",
    };
  }

  await new Promise((resolve) => setTimeout(resolve, 400));

  const now = new Date();
  const stamp = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();

  return {
    ok: true,
    receipt: {
      referenceId: `PKM-DEMO-${stamp}-${suffix}`,
      mode: "demo-local",
      submittedAt: now.toISOString(),
      division: validation.sanitized.division,
      fullName: validation.sanitized.fullName,
      email: validation.sanitized.email,
      phone: validation.sanitized.phone,
      itemName: validation.sanitized.itemName,
      enquiryIntent: validation.sanitized.enquiryIntent,
      requirements: validation.sanitized.requirements,
      budgetRange: validation.sanitized.budgetRange,
      note: "Local preview confirmation only. No message was transmitted or saved to a live backend database because production Supabase and corporate contact channels are not yet configured.",
    },
  };
}
