"use client";

import * as React from "react";
import { Loader2, AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { forgotPasswordSchema } from "@/lib/auth/validation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [fieldError, setFieldError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setFieldError(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? "Invalid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setErrorMsg("Authentication service is not configured yet.");
        setSubmitting(false);
        return;
      }

      const redirectTo = `${window.location.origin}/auth/callback?next=/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(
        parsed.data.email,
        { redirectTo }
      );

      if (error) {
        if (error.message.toLowerCase().includes("rate limit")) {
          setErrorMsg(
            "Too many reset requests right now. Please wait a few minutes and try again."
          );
          setSubmitting(false);
          return;
        }
      }

      // Always show a generic confirmation to prevent account enumeration.
      setSent(true);
      setSubmitting(false);
    } catch {
      setErrorMsg("A network error occurred. Please try again.");
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-success/30 bg-success-soft text-success">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Check Your Inbox
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            If an account exists for <strong className="text-foreground">{email}</strong>,
            a password recovery link has been sent. The link will guide you
            securely to create a new password.
          </p>
        </div>
        <div
          role="status"
          className="flex items-start gap-2 rounded-[var(--radius-md)] border border-border bg-secondary/60 p-3 text-left text-[0.72rem] text-muted-foreground"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <span>
            For your security, recovery links expire automatically. Remember to
            check your spam or junk folder if the email does not arrive shortly.
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => {
            setSent(false);
            setEmail("");
          }}
        >
          Send to another email
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="forgot-email"
          className="text-xs font-medium text-foreground"
        >
          Registered email address
        </label>
        <Input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(fieldError)}
          aria-describedby={fieldError ? "forgot-email-err" : undefined}
          required
        />
        {fieldError && (
          <p id="forgot-email-err" className="text-xs text-error-foreground">
            {fieldError}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        className="h-11 w-full"
        disabled={submitting}
      >
        {submitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {submitting ? "Sending recovery link..." : "Send Recovery Link"}
      </Button>
    </form>
  );
}
