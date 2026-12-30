import { apiError, apiOk } from "@/lib/api/response";
import { persistQuotationRequest } from "@/lib/repositories/enquiry.repository";
import { checkRateLimit, getClientRateKey } from "@/lib/security/rate-limit";
import { quotationSubmissionSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientRateKey(request, "quotations:post"), 15, 5 * 60 * 1000);
  if (!rl.allowed) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: { code: "RATE_LIMITED", message: "Too many quotation requests. Please wait before trying again." },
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

  const parsed = quotationSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_FAILED",
      "Please correct the highlighted fields and try again.",
      400,
      parsed.error.flatten().fieldErrors
    );
  }

  const result = await persistQuotationRequest(parsed.data);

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
