"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
import { Button } from "@/components/ui/button";

export interface GoogleSignInButtonProps {
  nextPath?: string;
  label?: string;
  onError?: (message: string) => void;
}

/**
 * Initiates Supabase Auth Google OAuth using SSR-compatible PKCE flow.
 * Does NOT invent OAuth credentials — surfaces an honest error if Google
 * provider is not yet enabled in Supabase Dashboard.
 */
export function GoogleSignInButton({
  nextPath = "/account",
  label = "Continue with Google",
  onError,
}: GoogleSignInButtonProps) {
  const [pending, setPending] = React.useState(false);

  async function handleGoogleSignIn() {
    setPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        onError?.(
          "Authentication service is not configured yet. Please check environment settings."
        );
        setPending(false);
        return;
      }

      const safeNext = getSafeRedirectPath(nextPath, "/account");
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        const lower = error.message.toLowerCase();
        if (lower.includes("not enabled") || lower.includes("provider")) {
          onError?.(
            "Google sign-in is not yet enabled in this Supabase project. Please configure Google OAuth credentials first or use email and password."
          );
        } else {
          onError?.("Unable to start Google sign-in right now. Please try email and password.");
        }
        setPending(false);
      }
    } catch {
      onError?.("Unable to connect to Google sign-in right now.");
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 w-full justify-center gap-2.5 font-medium"
      onClick={handleGoogleSignIn}
      disabled={pending}
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fill="#4285F4"
            d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.1-6.7-4.93H1.29v3.1A12 12 0 0 0 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.3 14.32A7.2 7.2 0 0 1 4.92 12c0-.8.14-1.58.38-2.32v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.42l4.01-3.1z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.29 6.58l4.01 3.1C6.24 6.85 8.88 4.75 12 4.75z"
          />
        </svg>
      )}
      <span>{pending ? "Connecting to Google..." : label}</span>
    </Button>
  );
}
