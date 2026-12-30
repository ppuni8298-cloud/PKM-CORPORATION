import { z } from "zod";
import { apiError, apiOk } from "@/lib/api/response";
import { authorizeDivisionManager } from "@/lib/phase10/auth";
import { writeActivityLog } from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

const createItemSchema = z.object({
  kind: z.enum(["service", "product", "property"]),
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/),
  shortDescription: z.string().trim().min(5).max(300).optional(),
  description: z.string().trim().min(10).max(3000),
  skuReference: z.string().trim().max(80).optional().nullable(),
  fashionCollection: z.enum(["men", "women", "unisex"]).optional().nullable(),
  dietary: z.enum(["veg", "non_veg", "customizable"]).optional().nullable(),
  isIllustrative: z.boolean().optional(),
  propertyType: z.string().trim().max(80).optional(),
  transactionType: z.enum(["buy", "rent", "lease"]).optional(),
  locationLabel: z.string().trim().max(180).optional(),
  reraRegistrationNumber: z.string().trim().max(120).optional().nullable(),
});

const patchItemSchema = z.object({
  kind: z.enum(["service", "product", "property"]),
  id: z.string().uuid(),
  listingStatus: z.enum(["draft", "enquiry_only", "illustrative", "active", "archived"]).optional(),
  verificationStatus: z.enum(["not_applicable", "unverified", "pending_verification", "verified", "rejected"]).optional(),
  locationLabel: z.string().trim().min(2).max(180).optional(),
  reraRegistrationNumber: z.string().trim().max(120).optional().nullable(),
});

const MATERIAL_PROPERTY_FIELDS = [
  "locationLabel",
  "reraRegistrationNumber",
] as const;

export async function GET(
  _request: Request,
  context: { params: Promise<{ division: string }> }
) {
  const { division } = await context.params;
  const auth = await authorizeDivisionManager(division);
  if (!auth.ok) return apiError(auth.code, auth.message, auth.status);

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { divisionId, config } = auth.ctx;

  const [servicesRes, productsRes, propertiesRes] = await Promise.all([
    config.supportedKinds.includes("service")
      ? admin
          .from("services")
          .select("id,slug,title,short_description,listing_status,verification_status,is_illustrative,created_at")
          .eq("division_id", divisionId)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),
    config.supportedKinds.includes("product")
      ? admin
          .from("products")
          .select("id,slug,title,sku_reference,fashion_collection,dietary,listing_status,verification_status,is_illustrative,wholesale_enquiry_available,retail_enquiry_available,created_at")
          .eq("division_id", divisionId)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),
    config.supportedKinds.includes("property")
      ? admin
          .from("properties")
          .select("id,slug,title,property_type,transaction_type,location_label,rera_registration_number,listing_status,verification_status,created_at")
          .eq("division_id", divisionId)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(100)
      : Promise.resolve({ data: [] }),
  ]);

  return apiOk(
    {
      services: servicesRes.data ?? [],
      products: productsRes.data ?? [],
      properties: propertiesRes.data ?? [],
      supportedKinds: config.supportedKinds,
      canVerifyProperties: auth.ctx.canVerifyProperties,
    },
    200
  );
}

/**
 * POST /api/manager/[division]/catalogue
 * Strictly forces `division_id = auth.ctx.divisionId` (never trusts client division IDs).
 * Realty properties ALWAYS start as `draft` + `unverified`.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ division: string }> }
) {
  const { division } = await context.params;
  const auth = await authorizeDivisionManager(division);
  if (!auth.ok) return apiError(auth.code, auth.message, auth.status);

  if (!auth.ctx.canMutateDivisionData) {
    return apiError("FORBIDDEN", "Read-only role cannot create catalogue items.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = createItemSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_FAILED", "Please check catalogue fields.", 400, parsed.error.flatten().fieldErrors);
  }

  if (!auth.ctx.config.supportedKinds.includes(parsed.data.kind)) {
    return apiError("INVALID_KIND", `${parsed.data.kind} is not supported inside ${auth.ctx.divisionName}.`, 400);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { divisionId, session } = auth.ctx;

  if (parsed.data.kind === "service") {
    const { data, error } = await admin
      .from("services")
      .insert({
        division_id: divisionId,
        slug: parsed.data.slug,
        title: parsed.data.title,
        short_description: parsed.data.shortDescription ?? parsed.data.description.slice(0, 160),
        description: parsed.data.description,
        listing_status: "draft",
        is_illustrative: parsed.data.isIllustrative ?? false,
      })
      .select("id,slug,title,listing_status")
      .single();

    if (error || !data) return apiError("CREATE_FAILED", "Unable to create service (slug may already exist).", 400);
    await writeActivityLog({
      actorId: session.user.id,
      actorRole: session.profile.role,
      divisionId,
      action: "service_created",
      entityType: "service",
      entityId: data.id,
    });
    return apiOk({ item: data }, 201);
  }

  if (parsed.data.kind === "product") {
    const { data, error } = await admin
      .from("products")
      .insert({
        division_id: divisionId,
        slug: parsed.data.slug,
        title: parsed.data.title,
        short_description: parsed.data.shortDescription ?? parsed.data.description.slice(0, 160),
        description: parsed.data.description,
        sku_reference: parsed.data.skuReference ?? null,
        fashion_collection: parsed.data.fashionCollection ?? null,
        dietary: parsed.data.dietary ?? null,
        listing_status: "draft",
        is_illustrative: parsed.data.isIllustrative ?? false,
      })
      .select("id,slug,title,listing_status")
      .single();

    if (error || !data) return apiError("CREATE_FAILED", "Unable to create product (slug may already exist).", 400);
    await writeActivityLog({
      actorId: session.user.id,
      actorRole: session.profile.role,
      divisionId,
      action: "product_created",
      entityType: "product",
      entityId: data.id,
    });
    return apiOk({ item: data }, 201);
  }

  // Realty property ALWAYS starts draft + unverified
  const { data, error } = await admin
    .from("properties")
    .insert({
      division_id: divisionId,
      slug: parsed.data.slug,
      title: parsed.data.title,
      property_type: parsed.data.propertyType ?? "Residential",
      transaction_type: parsed.data.transactionType ?? "buy",
      location_label: parsed.data.locationLabel ?? "Bengaluru",
      description: parsed.data.description,
      rera_registration_number: parsed.data.reraRegistrationNumber ?? null,
      listing_status: "draft",
      verification_status: "unverified",
      is_illustrative: false,
    })
    .select("id,slug,title,listing_status,verification_status")
    .single();

  if (error || !data) return apiError("CREATE_FAILED", "Unable to create property (slug may already exist).", 400);
  await writeActivityLog({
    actorId: session.user.id,
    actorRole: session.profile.role,
    divisionId,
    action: "property_created",
    entityType: "property",
    entityId: data.id,
  });
  return apiOk({ item: data }, 201);
}

/**
 * PATCH /api/manager/[division]/catalogue
 * Strictly checks item ownership (`division_id === auth.ctx.divisionId`).
 * Blocks `division_manager` from self-verifying properties or publishing unverified listings.
 */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ division: string }> }
) {
  const { division } = await context.params;
  const auth = await authorizeDivisionManager(division);
  if (!auth.ok) return apiError(auth.code, auth.message, auth.status);

  if (!auth.ctx.canMutateDivisionData && !auth.ctx.canVerifyProperties) {
    return apiError("FORBIDDEN", "Insufficient privileges to modify catalogue items.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = patchItemSchema.safeParse(body);
  if (!parsed.success) return apiError("VALIDATION_FAILED", "Invalid catalogue update.", 400);

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const { divisionId, session, canVerifyProperties } = auth.ctx;

  if (parsed.data.kind === "property") {
    const { data: existing } = await admin
      .from("properties")
      .select("id,division_id,verification_status,listing_status,location_label,rera_registration_number")
      .eq("id", parsed.data.id)
      .eq("division_id", divisionId)
      .maybeSingle();

    if (!existing) return apiError("NOT_FOUND", "Property not found in this division.", 404);

    if (parsed.data.verificationStatus !== undefined && !canVerifyProperties) {
      return apiError(
        "FORBIDDEN",
        "Division managers cannot self-verify or alter property verification status. Only verification_admin or super_admin may verify.",
        403
      );
    }

    const materialChanged = MATERIAL_PROPERTY_FIELDS.some((key) => {
      if (parsed.data[key] === undefined) return false;
      const col = key === "locationLabel" ? existing.location_label : existing.rera_registration_number;
      return (parsed.data[key] ?? null) !== (col ?? null);
    });

    const patch: Database["public"]["Tables"]["properties"]["Update"] = {};
    if (parsed.data.locationLabel !== undefined) patch.location_label = parsed.data.locationLabel;
    if (parsed.data.reraRegistrationNumber !== undefined) {
      patch.rera_registration_number = parsed.data.reraRegistrationNumber;
    }

    let effectiveVerification = parsed.data.verificationStatus ?? existing.verification_status;
    if (materialChanged && existing.verification_status === "verified" && !canVerifyProperties) {
      patch.verification_status = "pending_verification";
      patch.verified_by = null;
      patch.verified_at = null;
      patch.listing_status = "draft";
      effectiveVerification = "pending_verification";
    } else if (parsed.data.verificationStatus !== undefined && canVerifyProperties) {
      patch.verification_status = parsed.data.verificationStatus;
      if (parsed.data.verificationStatus === "verified") {
        patch.verified_by = session.user.id;
        patch.verified_at = new Date().toISOString();
      } else {
        patch.verified_by = null;
        patch.verified_at = null;
      }
    }

    if (parsed.data.listingStatus === "active" && effectiveVerification !== "verified") {
      return apiError(
        "VERIFICATION_REQUIRED",
        "Property must be verified (including applicable Karnataka RERA review) before publishing as active.",
        400
      );
    }
    if (parsed.data.listingStatus !== undefined && !patch.listing_status) {
      patch.listing_status = parsed.data.listingStatus;
    }

    const { error } = await admin
      .from("properties")
      .update(patch)
      .eq("id", parsed.data.id)
      .eq("division_id", divisionId);

    if (error) return apiError("UPDATE_FAILED", "Unable to update property.", 500);

    await writeActivityLog({
      actorId: session.user.id,
      actorRole: session.profile.role,
      divisionId,
      action: "property_status_updated",
      entityType: "property",
      entityId: parsed.data.id,
      metadata: { fields: Object.keys(patch), materialReset: materialChanged && !canVerifyProperties },
    });

    return apiOk({ updated: true, effectiveVerification }, 200);
  }

  if (!auth.ctx.canMutateDivisionData) {
    return apiError("FORBIDDEN", "Insufficient privileges to update services/products.", 403);
  }
  if (!parsed.data.listingStatus) {
    return apiError("VALIDATION_FAILED", "listingStatus is required.", 400);
  }

  const table = parsed.data.kind === "service" ? "services" : "products";
  const { data: existing } = await admin
    .from(table)
    .select("id")
    .eq("id", parsed.data.id)
    .eq("division_id", divisionId)
    .maybeSingle();

  if (!existing) return apiError("NOT_FOUND", "Item not found in this division.", 404);

  const { error } = await admin
    .from(table)
    .update({ listing_status: parsed.data.listingStatus })
    .eq("id", parsed.data.id)
    .eq("division_id", divisionId);

  if (error) return apiError("UPDATE_FAILED", "Unable to update item.", 500);

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: session.profile.role,
    divisionId,
    action: `${parsed.data.kind}_status_updated`,
    entityType: parsed.data.kind,
    entityId: parsed.data.id,
    metadata: { listingStatus: parsed.data.listingStatus },
  });

  return apiOk({ updated: true }, 200);
}
