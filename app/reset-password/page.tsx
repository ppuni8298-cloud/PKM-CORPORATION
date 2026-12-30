import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, ResetPasswordForm } from "@/components/auth";

export const metadata: Metadata = {
  title: "Set New Password",
  description: "Choose a strong new password for your PKM CORPORATIONS account.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      eyebrow="Secure Recovery"
      title="Create a New Password"
      description="Enter and confirm a strong new password to regain access to your account."
      footer={
        <Link
          href="/login"
          className="font-medium text-muted-foreground hover:text-foreground hover:underline"
        >
          Return to Sign In
        </Link>
      }
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
