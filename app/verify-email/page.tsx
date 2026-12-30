import * as React from "react";
import type { Metadata } from "next";
import { AuthShell, VerifyEmailCard } from "@/components/auth";

export const metadata: Metadata = {
  title: "Verify Email",
  description: "Confirm your email address to activate your PKM CORPORATIONS account.",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  return (
    <AuthShell
      eyebrow="Email Verification"
      title="Confirm Your Email Address"
      description="Complete verification to activate your account securely."
    >
      <React.Suspense
        fallback={
          <div className="py-8 text-center text-xs text-muted-foreground">
            Loading verification details...
          </div>
        }
      >
        <VerifyEmailCard />
      </React.Suspense>
    </AuthShell>
  );
}
