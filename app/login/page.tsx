import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, LoginForm } from "@/components/auth";
import { BRAND_CONFIG } from "@/lib/config/brand";

export const metadata: Metadata = {
  title: "Sign In",
  description: `Sign in securely to your ${BRAND_CONFIG.companyName} account.`,
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Account Access"
      title="Welcome Back"
      description={`Sign in to your ${BRAND_CONFIG.companyName} account to manage your profile and access authorized services.`}
      footer={
        <>
          New to {BRAND_CONFIG.companyName}?{" "}
          <Link
            href="/register"
            className="font-semibold text-primary hover:underline"
          >
            Create a customer account
          </Link>
        </>
      }
    >
      <React.Suspense
        fallback={
          <div className="py-10 text-center text-xs text-muted-foreground">
            Loading sign-in form...
          </div>
        }
      >
        <LoginForm />
      </React.Suspense>
    </AuthShell>
  );
}
