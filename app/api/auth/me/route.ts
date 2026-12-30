import { apiOk } from "@/lib/api/response";
import { getVerifiedSession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

/**
 * Lightweight authenticated status check for header navigation.
 * Never returns tokens, secrets, or sensitive internal identifiers.
 */
export async function GET() {
  const session = await getVerifiedSession();
  if (!session) {
    return apiOk({ authenticated: false, user: null }, 200);
  }

  return apiOk(
    {
      authenticated: true,
      user: {
        fullName: session.profile.fullName,
        email: session.profile.email,
        role: session.profile.role,
        avatarUrl: session.profile.avatarUrl,
      },
    },
    200
  );
}
