"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MailCheck, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function VerifyEmailCard() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";

  const [email, setEmail] = React.useState(initialEmail);
  const [resending, setResending] = React.useState(false);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  async function handleResend(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);

    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setResending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setErrorMsg("Authentication service is not configured yet.");
        setResending(false);
        return;
      }

      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
        },
      });

      if (error && error.message.toLowerCase().includes("rate limit")) {
        setErrorMsg("Please wait a moment before requesting another email.");
        setResending(false);
        return;
      }

      setStatusMsg(
        "If an unverified account matches this email, a fresh verification link has been sent."
      );
      setResending(false);
    } catch {
      setErrorMsg("Unable to resend verification email right now.");
      setResending(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="text-center space-y-2.5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold-soft text-gold-foreground">
          <MailCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-display text-lg font-semibold text-foreground">
          Verification Email Sent
        </h2>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {initialEmail ? (
            <>
              We sent a confirmation link to{" "}
              <strong className="text-foreground">{initialEmail}</strong>. Open
              the link in that email to activate your account and sign in.
            </>
          ) : (
            "Please open the confirmation link sent to your email address to activate your PKM CORPORATIONS account."
          )}
        </p>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-success/30 bg-success-soft p-3 text-xs text-foreground"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleResend} className="space-y-3 border-t border-border pt-4">
        <label
          htmlFor="verify-resend-email"
          className="block text-xs font-medium text-foreground"
        >
          Didn&apos;t receive the email? Resend verification link
        </label>
        <Input
          id="verify-resend-email"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Button
          type="submit"
          variant="outline"
          className="w-full"
          disabled={resending}
        >
          {resending && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          {resending ? "Sending..." : "Resend Verification Email"}
        </Button>
      </form>

      <div className="pt-1 text-center">
        <Link
          href="/login"
          className="text-xs font-medium text-primary hover:underline"
        >
          Return to Sign In
        </Link>
      </div>
    </div>
  );
}
