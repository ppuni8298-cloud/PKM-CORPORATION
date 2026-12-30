import { apiError, apiOk } from "@/lib/api/response";
import { getDivisionCatalogue } from "@/lib/repositories/catalogue.repository";
import {
  catalogueQuerySchema,
  divisionSlugSchema,
} from "@/lib/validation/schemas";

export async function GET(
  request: Request,
  context: { params: Promise<{ division: string }> }
) {
  const { division } = await context.params;
  const divisionCheck = divisionSlugSchema.safeParse(division);

  if (!divisionCheck.success) {
    return apiError("UNKNOWN_DIVISION", "Invalid PKM division slug.", 404);
  }

  const url = new URL(request.url);
  const queryCheck = catalogueQuerySchema.safeParse({
    search: url.searchParams.get("search") ?? undefined,
    category: url.searchParams.get("category") ?? undefined,
    limit: url.searchParams.get("limit") ?? undefined,
    offset: url.searchParams.get("offset") ?? undefined,
  });

  if (!queryCheck.success) {
    return apiError(
      "INVALID_QUERY",
      "Invalid catalogue query parameters.",
      400,
      queryCheck.error.flatten().fieldErrors
    );
  }

  const data = await getDivisionCatalogue(divisionCheck.data, queryCheck.data);
  return apiOk(data, 200);
}
