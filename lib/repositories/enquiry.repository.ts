import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  mapIntentToDbEnum,
  type ValidatedEnquiryPayload,
  type ValidatedQuotationPayload,
} from "@/lib/validation/schemas";
import {
  emitInAppNotifications,
  findStaffRecipientsForDivision,
} from "./phase7.helpers";

export type PersistenceResult =
  | {
      status: "persisted";
      persistenceMode: "supabase";
      referenceCode: string;
      message: string;
    }
  | {
      status: "spam-ignored";
      persistenceMode: "none";
      referenceCode: string;
      message: string;
    }
  | {
      status: "unconfigured";
      persistenceMode: "unconfigured";
      message: string;
    }
  | {
      status: "error";
      persistenceMode: "supabase";
      message: string;
    };

/**
 * Resolves a division slug to its UUID without trusting user-supplied UUIDs.
 */
async function resolveDivisionId(
  admin: NonNullable<ReturnType<typeof createSupabaseAdminClient>>,
  slug: string
): Promise<string | null> {
  if (slug === "general") return null;
  const { data } = await admin
    .from("divisions")
    .select("id")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  return data?.id ?? null;
}

export async function persistEnquiry(
  payload: ValidatedEnquiryPayload,
  authenticatedCustomerProfileId?: string | null
): Promise<PersistenceResult> {
  // Silent honeypot sink — bots get a benign generic reply without storing junk.
  if (payload.website && payload.website.trim().length > 0) {
    return {
      status: "spam-ignored",
      persistenceMode: "none",
      referenceCode: "PKM-IGNORED",
      message: "Request received.",
    };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      status: "unconfigured",
      persistenceMode: "unconfigured",
      message:
        "Supabase backend credentials are not configured yet. No enquiry was stored or delivered.",
    };
  }

  try {
    const divisionId = await resolveDivisionId(admin, payload.division);

    const baseInsert = {
      customer_profile_id: authenticatedCustomerProfileId ?? null,
      division_id: divisionId,
      customer_type: payload.customerType,
      enquiry_intent: mapIntentToDbEnum(payload.enquiryIntent),
      status: "new" as const,
      full_name: payload.fullName,
      email: payload.email,
      phone: payload.phone ?? null,
      requirements: payload.requirements ?? null,
      budget_range: payload.budgetRange ?? null,
      message: payload.message,
      source_path: payload.sourcePath ?? null,
      attachment_media_id: payload.attachmentMediaId ?? null,
      honeypot_triggered: false,
    };

    const withPhase7 = {
      ...baseInsert,
      enquiry_category: payload.enquiryCategory ?? "general",
      preferred_contact_method: payload.preferredContactMethod ?? "email",
    };

    let { data: enquiry, error } = await admin
      .from("enquiries")
      .insert(withPhase7)
      .select("id, reference_code")
      .single();

    // Gracefully fall back if Phase 7 migration columns aren't applied yet
    if (error && (error.code === "42703" || error.code === "PGRST204")) {
      const retry = await admin
        .from("enquiries")
        .insert(baseInsert)
        .select("id, reference_code")
        .single();
      enquiry = retry.data;
      error = retry.error;
    }

    if (error || !enquiry) {
      return {
        status: "error",
        persistenceMode: "supabase",
        message: "Unable to record your enquiry right now. Please try again later.",
      };
    }

    if (payload.itemName) {
      await admin.from("enquiry_items").insert({
        enquiry_id: enquiry.id,
        item_title_snapshot: payload.itemName,
        item_slug_snapshot: payload.itemSlug ?? null,
        quantity_note: payload.requirements ?? null,
      });
    }

    const recipients = await findStaffRecipientsForDivision(divisionId);
    await emitInAppNotifications({
      recipientUserIds: recipients,
      divisionId,
      eventType: "new_enquiry",
      title: `New Enquiry ${enquiry.reference_code}`,
      body: `${payload.fullName} submitted a ${payload.division} enquiry.`,
      entityType: "enquiry",
      entityId: enquiry.id,
      actionHref: "/admin/enquiries",
    });

    return {
      status: "persisted",
      persistenceMode: "supabase",
      referenceCode: enquiry.reference_code,
      message: "Your enquiry has been securely recorded.",
    };
  } catch {
    return {
      status: "error",
      persistenceMode: "supabase",
      message: "Unable to record your enquiry right now.",
    };
  }
}

export async function persistQuotationRequest(
  payload: ValidatedQuotationPayload
): Promise<PersistenceResult> {
  if (payload.website && payload.website.trim().length > 0) {
    return {
      status: "spam-ignored",
      persistenceMode: "none",
      referenceCode: "PKM-IGNORED",
      message: "Request received.",
    };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      status: "unconfigured",
      persistenceMode: "unconfigured",
      message:
        "Supabase backend credentials are not configured yet. No quotation request was stored or delivered.",
    };
  }

  try {
    const divisionId = await resolveDivisionId(admin, payload.division);

    const { data: reqRow, error } = await admin
      .from("quotation_requests")
      .insert({
        division_id: divisionId,
        customer_type: payload.customerType,
        enquiry_intent: mapIntentToDbEnum(payload.enquiryIntent),
        status: "new",
        requested_by_name: payload.fullName,
        requested_by_email: payload.email,
        requested_by_phone: payload.phone ?? null,
        requirements: payload.requirements ?? null,
        budget_range: payload.budgetRange ?? null,
        notes: payload.message,
      })
      .select("id, reference_code")
      .single();

    if (error || !reqRow) {
      return {
        status: "error",
        persistenceMode: "supabase",
        message: "Unable to record your quotation request right now.",
      };
    }

    const itemRows =
      payload.items && payload.items.length > 0
        ? payload.items.map((item) => ({
            quotation_request_id: reqRow.id,
            item_title_snapshot: item.title,
            item_slug_snapshot: item.slug ?? null,
            quantity_note: item.quantityNote ?? payload.requirements ?? null,
          }))
        : payload.itemName
          ? [
              {
                quotation_request_id: reqRow.id,
                item_title_snapshot: payload.itemName,
                item_slug_snapshot: payload.itemSlug ?? null,
                quantity_note: payload.requirements ?? null,
              },
            ]
          : [];

    if (itemRows.length > 0) {
      await admin.from("quotation_request_items").insert(itemRows);
    }

    return {
      status: "persisted",
      persistenceMode: "supabase",
      referenceCode: reqRow.reference_code,
      message: "Your quotation request has been securely recorded.",
    };
  } catch {
    return {
      status: "error",
      persistenceMode: "supabase",
      message: "Unable to record your quotation request right now.",
    };
  }
}
