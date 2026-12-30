import { z } from "zod";
import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedUser } from "@/lib/auth/session";
import { isMissingPhase7TableError } from "@/lib/repositories/phase7.helpers";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const saveItemSchema = z.object({
  divisionSlug: z.enum([
    "technologies",
    "events",
    "catering",
    "realty",
    "fashion-wholesale",
  ]),
  itemType: z.enum(["service", "product", "property", "menu_item"]),
  itemSlug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9-]+$/),
  itemTitle: z.string().trim().min(2).max(180),
  itemRoute: z
    .string()
    .trim()
    .max(240)
    .refine((v) => v.startsWith("/divisions/"), "Must be a local division path."),
  notes: z.string().trim().max(500).optional(),
});

export async function GET() {
  const user = await getVerifiedUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data, error } = await supabase
    .from("customer_saved_items")
    .select("id,division_slug,item_type,item_slug,item_title,item_route,notes,created_at")
    .eq("customer_profile_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    if (isMissingPhase7TableError(error)) {
      return apiOk({ items: [], total: 0, migrationPending: true }, 200);
    }
    return apiError("FETCH_FAILED", "Unable to load saved items.", 500);
  }

  return apiOk(
    { items: data ?? [], total: data?.length ?? 0, migrationPending: false },
    200
  );
}

export async function POST(request: Request) {
  const user = await getVerifiedUser();
  if (!user) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = saveItemSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "VALIDATION_FAILED",
      "Please provide valid item details.",
      400,
      parsed.error.flatten().fieldErrors
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { data, error } = await supabase
    .from("customer_saved_items")
    .upsert(
      {
        customer_profile_id: user.id,
        division_slug: parsed.data.divisionSlug,
        item_type: parsed.data.itemType,
        item_slug: parsed.data.itemSlug,
        item_title: parsed.data.itemTitle,
        item_route: parsed.data.itemRoute,
        notes: parsed.data.notes ?? null,
      },
      {
        onConflict: "customer_profile_id,division_slug,item_type,item_slug",
        ignoreDuplicates: true,
      }
    )
    .select("*")
    .maybeSingle();

  if (error) {
    if (isMissingPhase7TableError(error)) {
      return apiError(
        "MIGRATION_PENDING",
        "Saved items require applying migration 20261230000300_phase8_saved_items.sql.",
        503
      );
    }
    return apiError("SAVE_FAILED", "Unable to save item right now.", 500);
  }

  // When ignoreDuplicates skips an existing row, RETURNING yields null; fetch owner's existing row cleanly.
  if (!data) {
    const { data: existing, error: lookupError } = await supabase
      .from("customer_saved_items")
      .select("id,division_slug,item_type,item_slug,item_title,item_route,notes,created_at")
      .eq("customer_profile_id", user.id)
      .eq("division_slug", parsed.data.divisionSlug)
      .eq("item_type", parsed.data.itemType)
      .eq("item_slug", parsed.data.itemSlug)
      .maybeSingle();

    if (lookupError || !existing) {
      return apiError("SAVE_FAILED", "Unable to confirm saved item.", 500);
    }

    return apiOk({ item: existing, alreadySaved: true }, 200);
  }

  return apiOk({ item: data, alreadySaved: false }, 201);
}
