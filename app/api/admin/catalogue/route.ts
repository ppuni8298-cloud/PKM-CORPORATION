import { z } from "zod";
import { apiError, apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";
import { hasAnyAppRole } from "@/lib/auth/roles";
import { resolveDivisionIdBySlug, writeActivityLog } from "@/lib/repositories/phase7.helpers";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

const createCatalogueSchema = z.object({
  kind: z.enum(["service", "product", "property"]),
  divisionSlug: z.enum([
    "technologies",
    "events",
    "catering",
    "realty",
    "fashion-wholesale",
  ]),
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().min(2).max(160).regex(/^[a-z0-9-]+$/),
  shortDescription: z.string().trim().min(5).max(300).optional(),
  description: z.string().trim().min(10).max(3000),
  propertyType: z.string().trim().max(80).optional(),
  transactionType: z.enum(["buy", "rent", "lease"]).optional(),
  locationLabel: z.string().trim().max(180).optional(),
  reraRegistrationNumber: z.string().trim().max(120).optional().nullable(),
});

const patchCatalogueSchema = z.object({
  kind: z.enum(["service", "product", "property"]),
  id: z.string().uuid(),
  listingStatus: z.enum(["draft", "enquiry_only", "illustrative", "active", "archived"]).optional(),
  verificationStatus: z.enum(["not_applicable", "unverified", "pending_verification", "verified", "rejected"]).optional(),
});

export async function GET(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (
    !hasAnyAppRole(session.profile.role, [
      "super_admin",
      "operations_admin",
      "verification_admin",
      "security_auditor",
    ])
  ) {
    return apiError("FORBIDDEN", "Central administrator access required.", 403);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const kind = new URL(request.url).searchParams.get("kind") ?? "all";
  const [servicesRes, productsRes, propertiesRes] = await Promise.all([
    kind === "all" || kind === "service"
      ? admin.from("services").select("id,division_id,slug,title,listing_status,verification_status,created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(100)
      : Promise.resolve({ data: [] }),
    kind === "all" || kind === "product"
      ? admin.from("products").select("id,division_id,slug,title,listing_status,verification_status,created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(100)
      : Promise.resolve({ data: [] }),
    kind === "all" || kind === "property"
      ? admin.from("properties").select("id,division_id,slug,title,property_type,transaction_type,location_label,rera_registration_number,listing_status,verification_status,created_at").is("deleted_at", null).order("created_at", { ascending: false }).limit(100)
      : Promise.resolve({ data: [] }),
  ]);

  return apiOk(
    {
      services: servicesRes.data ?? [],
      products: productsRes.data ?? [],
      properties: propertiesRes.data ?? [],
    },
    200
  );
}

export async function POST(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  if (!hasAnyAppRole(session.profile.role, ["super_admin", "operations_admin"])) {
    return apiError("FORBIDDEN", "Central administrator access required.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = createCatalogueSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("VALIDATION_FAILED", "Check catalogue fields.", 400, parsed.error.flatten().fieldErrors);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  const divisionId = await resolveDivisionIdBySlug(parsed.data.divisionSlug);
  if (!divisionId) return apiError("INVALID_DIVISION", "Division not found.", 400);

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
      })
      .select("id,slug,title,listing_status")
      .single();
    if (error || !data) return apiError("CREATE_FAILED", "Unable to create service (slug may already exist).", 400);
    await writeActivityLog({ actorId: session.user.id, actorRole: session.profile.role, divisionId, action: "service_created", entityType: "service", entityId: data.id });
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
        listing_status: "draft",
        is_illustrative: false,
      })
      .select("id,slug,title,listing_status")
      .single();
    if (error || !data) return apiError("CREATE_FAILED", "Unable to create product (slug may already exist).", 400);
    await writeActivityLog({ actorId: session.user.id, actorRole: session.profile.role, divisionId, action: "product_created", entityType: "product", entityId: data.id });
    return apiOk({ item: data }, 201);
  }

  // Property always starts unverified + draft (Karnataka RERA & verification workflow)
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
  await writeActivityLog({ actorId: session.user.id, actorRole: session.profile.role, divisionId, action: "property_created", entityType: "property", entityId: data.id });
  return apiOk({ item: data }, 201);
}

export async function PATCH(request: Request) {
  const session = await getVerifiedSession();
  if (!session) return apiError("UNAUTHORIZED", "Authentication required.", 401);

  const role = session.profile.role;
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin", "verification_admin"])) {
    return apiError("FORBIDDEN", "Insufficient privileges.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("INVALID_JSON", "Invalid JSON.", 400);
  }

  const parsed = patchCatalogueSchema.safeParse(body);
  if (!parsed.success) return apiError("VALIDATION_FAILED", "Invalid update.", 400);

  const admin = createSupabaseAdminClient();
  if (!admin) return apiError("SUPABASE_UNCONFIGURED", "Supabase is not configured.", 503);

  if (parsed.data.kind === "property") {
    const canVerify = hasAnyAppRole(role, ["super_admin", "verification_admin"]);
    if (parsed.data.verificationStatus !== undefined && !canVerify) {
      return apiError("FORBIDDEN", "Only verification_admin or super_admin may change property verification.", 403);
    }

    const { data: existing } = await admin
      .from("properties")
      .select("id,division_id,verification_status,listing_status")
      .eq("id", parsed.data.id)
      .maybeSingle();

    if (!existing) return apiError("NOT_FOUND", "Property not found.", 404);

    const effectiveVerification = parsed.data.verificationStatus ?? existing.verification_status;
    if (parsed.data.listingStatus === "active" && effectiveVerification !== "verified") {
      return apiError(
        "VERIFICATION_REQUIRED",
        "A property must be verified (including applicable Karnataka RERA review) before publishing as active.",
        400
      );
    }

    const patch: Database["public"]["Tables"]["properties"]["Update"] = {};
    if (parsed.data.listingStatus !== undefined) patch.listing_status = parsed.data.listingStatus;
    if (parsed.data.verificationStatus !== undefined) {
      patch.verification_status = parsed.data.verificationStatus;
      if (parsed.data.verificationStatus === "verified") {
        patch.verified_by = session.user.id;
        patch.verified_at = new Date().toISOString();
      } else {
        patch.verified_by = null;
        patch.verified_at = null;
      }
    }

    const { error } = await admin.from("properties").update(patch).eq("id", parsed.data.id);
    if (error) return apiError("UPDATE_FAILED", "Unable to update property.", 500);

    await writeActivityLog({
      actorId: session.user.id,
      actorRole: role,
      divisionId: existing.division_id,
      action: "property_status_updated",
      entityType: "property",
      entityId: parsed.data.id,
      metadata: { listingStatus: parsed.data.listingStatus, verificationStatus: parsed.data.verificationStatus },
    });
    return apiOk({ updated: true }, 200);
  }

  const table = parsed.data.kind === "service" ? "services" : "products";
  if (!hasAnyAppRole(role, ["super_admin", "operations_admin"])) {
    return apiError("FORBIDDEN", "Only central admins may publish services/products.", 403);
  }
  if (!parsed.data.listingStatus) {
    return apiError("VALIDATION_FAILED", "listingStatus is required for service or product updates.", 400);
  }

  const { error } = await admin
    .from(table)
    .update({ listing_status: parsed.data.listingStatus })
    .eq("id", parsed.data.id);
  if (error) return apiError("UPDATE_FAILED", "Unable to update item.", 500);

  await writeActivityLog({
    actorId: session.user.id,
    actorRole: role,
    action: `${parsed.data.kind}_status_updated`,
    entityType: parsed.data.kind,
    entityId: parsed.data.id,
    metadata: { listingStatus: parsed.data.listingStatus },
  });
  return apiOk({ updated: true }, 200);
}
