import { z } from "zod";

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(128, "Password must be 128 characters or fewer.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[0-9]/, "Password must include at least one number.");

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120, "Full name must be 120 characters or fewer."),
    email: z
      .string()
      .trim()
      .min(1, "Email address is required.")
      .email("Please enter a valid email address.")
      .max(180, "Email address is too long."),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password."),
    acceptTerms: z.literal(true, {
      message: "You must accept the Terms of Use and Privacy Policy to register.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(120, "Display name must be 120 characters or fewer."),
  customerType: z.enum(["individual", "business"]),
  companyName: z
    .string()
    .trim()
    .max(120, "Company name must be 120 characters or fewer.")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .max(24, "Phone number is too long.")
    .refine(
      (val) => !val || /^[+0-9()\s-]{7,24}$/.test(val),
      "Please enter a valid phone number."
    )
    .optional()
    .or(z.literal("")),
  addressLine: z
    .string()
    .trim()
    .max(240, "Address must be 240 characters or fewer.")
    .optional()
    .or(z.literal("")),
  city: z
    .string()
    .trim()
    .max(80, "City name is too long.")
    .optional()
    .or(z.literal("")),
  state: z
    .string()
    .trim()
    .max(80, "State name is too long.")
    .optional()
    .or(z.literal("")),
  postalCode: z
    .string()
    .trim()
    .max(20, "Postal code is too long.")
    .refine(
      (val) => !val || /^[A-Za-z0-9\s-]{3,20}$/.test(val),
      "Please enter a valid postal code."
    )
    .optional()
    .or(z.literal("")),
});

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Too weak" | "Weak" | "Fair" | "Strong" | "Very strong";
  checks: {
    length: boolean;
    lowercase: boolean;
    uppercase: boolean;
    number: boolean;
    symbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    length: password.length >= 8,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  let points = 0;
  if (checks.length) points++;
  if (checks.lowercase && checks.uppercase) points++;
  if (checks.number) points++;
  if (checks.symbol || password.length >= 12) points++;

  const score = Math.min(4, points) as 0 | 1 | 2 | 3 | 4;
  const labels: Record<0 | 1 | 2 | 3 | 4, PasswordStrength["label"]> = {
    0: "Too weak",
    1: "Weak",
    2: "Fair",
    3: "Strong",
    4: "Very strong",
  };

  return { score, label: labels[score], checks };
}
