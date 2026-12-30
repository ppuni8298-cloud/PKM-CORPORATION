import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { AuthShell } from "@/components/auth";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Authentication Link Error",
  description: "The authentication or verification link could not be completed.",
  robots: { index: false, follow: false },
};

const REASON_MESSAGES: Record<string, { title: string; body: string }> = {
  cancelled: {
    title: "Sign-In Cancelled",
    body: "You cancelled the sign-in request before completion. You can try again anytime.",
  },
  invalid_or_expired: {
    title: "Link Invalid or Expired",
    body: "This verification or password recovery link has expired or has already been used. Request a fresh link to proceed.",
  },
  missing_code: {
    title: "Missing Authentication Code",
    body: "No valid authorization code was received in the callback URL.",
  },
  invalid_link: {
    title: "Unsupported Authentication Link",
    body: "The confirmation link type is not recognized. Please request a new email.",
  },
  oauth_error: {
    title: "Provider Sign-In Error",
    body: "We could not complete sign-in with the external provider. Please confirm provider configuration or sign in with email and password.",
  },
  unconfigured: {
    title: "Authentication Unavailable",
    body: "Authentication environment variables are not configured yet.",
  },
};

export default async function AuthCodeErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const info =
    (reason && REASON_MESSAGES[reason]) || REASON_MESSAGES.invalid_or_expired;

  return (
    <AuthShell
      eyebrow="Authentication Notice"
      title={info.title}
      description="No session was created for your security."
    >
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-warning/30 bg-warning/10 text-warning">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {info.body}
        </p>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button asChild variant="primary" className="flex-1">
            <Link href="/login">Back to Sign In</Link>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link href="/forgot-password">Reset Password</Link>
          </Button>
        </div>
      </div>
    </AuthShell>
  );
}
