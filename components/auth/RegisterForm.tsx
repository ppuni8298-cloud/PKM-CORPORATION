"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/auth/validation";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [acceptTerms, setAcceptTerms] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsed = registerSchema.safeParse({
      fullName,
      email,
      password,
      confirmPassword,
      acceptTerms,
    });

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

      const emailRedirectTo = `${window.location.origin}/auth/callback?next=/account`;

      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo,
          // Standard display name only; NEVER transmit role or division claims.
          data: {
            full_name: parsed.data.fullName,
          },
        },
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes("already registered") || msg.includes("already exists")) {
          setFormError(
            "An account with this email address already exists. Please sign in or reset your password."
          );
        } else if (msg.includes("password")) {
          setFormError("Please choose a stronger password meeting all requirements.");
        } else if (msg.includes("rate limit")) {
          setFormError(
            "Too many registration attempts right now. Please wait a few minutes and try again."
          );
        } else {
          setFormError("Unable to create your account right now. Please try again.");
        }
        setSubmitting(false);
        return;
      }

      // Supabase returns empty identities array when email obfuscation hides duplicate sign-up
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setFormError(
          "An account with this email address may already exist. Please sign in or use Forgot Password."
        );
        setSubmitting(false);
        return;
      }

      if (data.session) {
        router.replace("/account");
        router.refresh();
        return;
      }

      router.replace(
        `/verify-email?email=${encodeURIComponent(parsed.data.email)}`
      );
    } catch {
      setFormError("A network error occurred. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <GoogleSignInButton
        label="Sign up with Google"
        nextPath="/account"
        onError={setFormError}
      />

      <div className="relative flex items-center py-0.5">
        <Divider />
        <span className="absolute left-1/2 -translate-x-1/2 bg-card px-3 text-[0.7rem] font-medium tracking-wider text-muted-foreground uppercase">
          or register with email
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label
            htmlFor="register-name"
            className="text-xs font-medium text-foreground"
          >
            Full name
          </label>
          <Input
            id="register-name"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={
              fieldErrors.fullName ? "register-name-err" : undefined
            }
            required
          />
          {fieldErrors.fullName && (
            <p id="register-name-err" className="text-xs text-error-foreground">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="text-xs font-medium text-foreground"
          >
            Email address
          </label>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "register-email-err" : undefined
            }
            required
          />
          {fieldErrors.email && (
            <p id="register-email-err" className="text-xs text-error-foreground">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-password"
            className="text-xs font-medium text-foreground"
          >
            Password
          </label>
          <div className="relative">
            <Input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "register-password-err" : undefined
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
            <p id="register-password-err" className="text-xs text-error-foreground">
              {fieldErrors.password}
            </p>
          )}
          <PasswordStrengthMeter password={password} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-confirm"
            className="text-xs font-medium text-foreground"
          >
            Confirm password
          </label>
          <Input
            id="register-confirm"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            aria-describedby={
              fieldErrors.confirmPassword ? "register-confirm-err" : undefined
            }
            required
          />
          {fieldErrors.confirmPassword && (
            <p id="register-confirm-err" className="text-xs text-error-foreground">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-start gap-2.5">
            <Checkbox
              id="register-terms"
              checked={acceptTerms}
              onCheckedChange={(checked) => setAcceptTerms(checked === true)}
              aria-invalid={Boolean(fieldErrors.acceptTerms)}
            />
            <label
              htmlFor="register-terms"
              className="text-xs leading-relaxed text-muted-foreground"
            >
              I agree to the{" "}
              <Link
                href="/terms"
                className="font-medium text-foreground underline underline-offset-2 hover:text-primary"
              >
                Terms of Use
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="font-medium text-foreground underline underline-offset-2 hover:text-primary"
              >
                Privacy Policy
              </Link>
              .
            </label>
          </div>
          {fieldErrors.acceptTerms && (
            <p className="text-xs text-error-foreground">{fieldErrors.acceptTerms}</p>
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
          {submitting ? "Creating account..." : "Create Customer Account"}
        </Button>
      </form>
    </div>
  );
}
