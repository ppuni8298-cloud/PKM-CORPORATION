import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession, getVerifiedUser } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { persistEnquiry } from "@/lib/repositories/enquiry.repository";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientRateKey } from "@/lib/security/rate-limit";
import { enquirySubmissionSchema } from "@/lib/validation/schemas";
import type { EnquiryStatus } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

/**
 * GET /api/enquiries
 * - Customers: ONLY their own enquiries (`customer_profile_id = auth.uid()`).
 * - Division Managers: ONLY enquiries for their assigned `division_id`.
 * - Super Admin / Operations Admin / Security Auditor: All enquiries.
 * - Unauthenticated: HTTP 401.
 */
export async function GET(request: Request) {
  const session = await getVerifiedSession();
  if (!session) {
    return apiError("UNAUTHORIZED", "Authentication required.", 401);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);
  }

  const url = new URL(request.url);
  const statusFilter = url.searchParams.get("status")?.trim();
  const divisionSlug = url.searchParams.get("division")?.trim();
  const search = url.searchParams.get("search")?.trim().toLowerCase();
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") ?? 50)));

  let query = admin
    .from("enquiries")
    .select(
      "id,reference_code,division_id,customer_profile_id,customer_type,enquiry_intent,status,full_name,email,phone,requirements,budget_range,message,source_path,attachment_media_id,created_at,updated_at"
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(limit);

  const role = session.profile.role;
  const isCentral = hasAnyAppRole(role, [
    "super_admin",
    "operations_admin",
    "security_auditor",
  ]);

  if (!isCentral) {
    if (role === "division_manager" && session.profile.assignedDivisionId) {
      query = query.eq("division_id", session.profile.assignedDivisionId);
    } else {
      query = query.eq("customer_profile_id", session.user.id);
    }
  }

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter as EnquiryStatus);
  }

  if (divisionSlug && divisionSlug !== "all" && isCentral) {
    const { data: divRow } = await admin
      .from("divisions")
      .select("id")
      .eq("slug", divisionSlug)
      .maybeSingle();
    if (divRow) {
      query = query.eq("division_id", divRow.id);
    }
  }

  const { data, error } = await query;
  if (error) {
    return apiError("FETCH_FAILED", "Unable to load enquiries.", 500);
  }

  const filtered = (data ?? []).filter((row) => {
    if (!search) return true;
    return (
      row.reference_code.toLowerCase().includes(search) ||
      row.full_name.toLowerCase().includes(search) ||
      row.email.toLowerCase().includes(search) ||
      row.message.toLowerCase().includes(search)
    );
  });

  return apiOk({ items: filtered, total: filtered.length }, 200);
}

/**
 * POST /api/enquiries
 * Public or authenticated submission. Automatically associates
 * `customer_profile_id` when a verified session exists.
 */
export async function POST(request: Request) {
  const rl = checkRateLimit(getClientRateKey(request, "enquiries:post"), 15, 5 * 60 * 1000);
  if (!rl.allowed) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: { code: "RATE_LIMITED", message: "Too many enquiry submissions. Please wait before trying again." },
      }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": String(rl.retryAfterSeconds),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = enquirySubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_FAILED",
      "Please correct the highlighted fields and try again.",
      400,
      parsed.error.flatten().fieldErrors
    );
  }

  const user = await getVerifiedUser();
  const result = await persistEnquiry(parsed.data, user?.id ?? null);

  if (result.status === "unconfigured") {
    return apiError("SUPABASE_UNCONFIGURED", result.message, 503);
  }
  if (result.status === "error") {
    return apiError("PERSISTENCE_FAILED", result.message, 500);
  }

  return apiOk(
    {
      referenceCode: result.referenceCode,
      persistenceMode: result.persistenceMode,
      message: result.message,
    },
    result.status === "persisted" ? 201 : 200
  );
}
