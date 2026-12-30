import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, RegisterForm } from "@/components/auth";
import { BRAND_CONFIG } from "@/lib/config/brand";

export const metadata: Metadata = {
  title: "Create Account",
  description: `Register a customer account with ${BRAND_CONFIG.companyName}.`,
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Customer Registration"
      title="Create Your Account"
      description="Register with your email or Google account to establish your unified PKM customer profile."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
