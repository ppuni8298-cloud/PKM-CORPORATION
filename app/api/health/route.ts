import { apiOk } from "@/lib/api/response";
import { checkSupabaseHealth } from "@/lib/supabase/health";

export const dynamic = "force-dynamic";

/**
 * Safe backend health endpoint. Never exposes URLs, credentials, or raw errors.
 */
export async function GET() {
  const report = await checkSupabaseHealth();
  return apiOk(report, 200);
}
