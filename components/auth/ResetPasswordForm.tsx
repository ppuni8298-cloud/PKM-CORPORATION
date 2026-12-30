"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle, ShieldAlert } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { resetPasswordSchema } from "@/lib/auth/validation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

export function ResetPasswordForm() {
  const router = useRouter();
  const [checking, setChecking] = React.useState(true);
  const [hasValidSession, setHasValidSession] = React.useState(false);

  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    let active = true;
    async function verifyRecoveryState() {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        if (active) {
          setHasValidSession(false);
          setChecking(false);
        }
        return;
      }

      const { data, error } = await supabase.auth.getUser();
      if (active) {
        setHasValidSession(!error && Boolean(data?.user));
        setChecking(false);
      }
    }
    void verifyRecoveryState();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      const nextErrs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrs[key]) nextErrs[key] = issue.message;
      }
      setFieldErrors(nextErrs);
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setFormError("Authentication service is not configured yet.");
        setSubmitting(false);
        return;
      }

      const { error } = await supabase.auth.updateUser({
        password: parsed.data.password,
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes("same password")) {
          setFormError("Please choose a new password different from your previous password.");
        } else if (msg.includes("session") || msg.includes("expired")) {
          setFormError(
            "Your recovery link has expired. Please request a new password reset email."
          );
          setHasValidSession(false);
        } else {
          setFormError("Unable to update password right now. Please try again.");
        }
        setSubmitting(false);
        return;
      }

      await supabase.auth.signOut();
      router.replace("/login?notice=password-updated");
      router.refresh();
    } catch {
      setFormError("A network error occurred. Please try again.");
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-gold" aria-hidden="true" />
        <span>Verifying recovery session...</span>
      </div>
    );
  }

  if (!hasValidSession) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-warning/30 bg-warning-soft text-warning">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h2 className="font-display text-lg font-semibold text-foreground">
            Recovery Link Invalid or Expired
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            For security, password reset links expire quickly and can only be
            used once. Request a fresh link to continue.
          </p>
        </div>
        <Button asChild variant="primary" className="w-full">
          <Link href="/forgot-password">Request New Reset Link</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="reset-password"
          className="text-xs font-medium text-foreground"
        >
          New password
        </label>
        <div className="relative">
          <Input
            id="reset-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Enter a strong new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "reset-password-err" : undefined
            }
            className="pr-11"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {fieldErrors.password && (
          <p id="reset-password-err" className="text-xs text-error-foreground">
            {fieldErrors.password}
          </p>
        )}
        <PasswordStrengthMeter password={password} />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="reset-confirm"
          className="text-xs font-medium text-foreground"
        >
          Confirm new password
        </label>
        <Input
          id="reset-confirm"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          aria-invalid={Boolean(fieldErrors.confirmPassword)}
          aria-describedby={
            fieldErrors.confirmPassword ? "reset-confirm-err" : undefined
          }
          required
        />
        {fieldErrors.confirmPassword && (
          <p id="reset-confirm-err" className="text-xs text-error-foreground">
            {fieldErrors.confirmPassword}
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
        {submitting ? "Updating password..." : "Update Password"}
      </Button>
    </form>
  );
}
