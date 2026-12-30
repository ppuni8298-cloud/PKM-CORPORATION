import { z } from "zod";

export const divisionSlugSchema = z.enum([
  "technologies",
  "events",
  "catering",
  "realty",
  "fashion-wholesale",
]);

export const enquiryDivisionSchema = z.enum([
  "general",
  "technologies",
  "events",
  "catering",
  "realty",
  "fashion-wholesale",
]);

export const enquiryIntentSchema = z.enum([
  "quotation",
  "consultation",
  "event-planning",
  "custom-menu",
  "buy",
  "rent",
  "lease",
  "retail",
  "wholesale",
  "bulk",
]);

export const customerTypeSchema = z.enum(["individual", "business"]);

const optionalPhoneSchema = z
  .string()
  .trim()
  .max(30)
  .optional()
  .transform((val) => (val ? val : undefined))
  .refine(
    (val) => {
      if (!val) return true;
      const digits = val.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15;
    },
    { message: "Phone number must contain 7 to 15 digits." }
  );

export const enquirySubmissionSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters.").max(120),
  email: z.email("Please provide a valid email address.").max(160),
  phone: optionalPhoneSchema,
  division: enquiryDivisionSchema.default("general"),
  customerType: customerTypeSchema.default("individual"),
  enquiryIntent: enquiryIntentSchema.default("quotation"),
  enquiryCategory: z
    .enum([
      "general",
      "service",
      "product",
      "event",
      "catering",
      "property",
      "wholesale",
      "technical_support",
      "other",
    ])
    .optional(),
  preferredContactMethod: z.enum(["email", "phone", "whatsapp"]).optional(),
  attachmentMediaId: z.string().uuid().optional(),
  itemName: z.string().trim().max(180).optional(),
  itemSlug: z
    .string()
    .trim()
    .max(160)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  requirements: z.string().trim().max(500).optional(),
  budgetRange: z.string().trim().max(120).optional(),
  message: z
    .string()
    .trim()
    .min(15, "Please describe your requirement (at least 15 characters).")
    .max(2000, "Message must be 2,000 characters or fewer."),
  sourcePath: z.string().trim().max(240).optional(),
  /** Invisible spam-protection honeypot field — must stay empty for real users */
  website: z.string().max(200).optional(),
});

export type ValidatedEnquiryPayload = z.infer<typeof enquirySubmissionSchema>;

export const quotationSubmissionSchema = enquirySubmissionSchema.extend({
  items: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(180),
        slug: z
          .string()
          .trim()
          .max(160)
          .regex(/^[a-z0-9-]+$/)
          .optional(),
        quantityNote: z.string().trim().max(120).optional(),
      })
    )
    .max(20)
    .optional(),
});

export type ValidatedQuotationPayload = z.infer<typeof quotationSubmissionSchema>;

export const catalogueQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const mediaUploadSchema = z.object({
  bucketId: z.enum([
    "company-assets",
    "division-assets",
    "catalogue-images",
    "property-images",
    "customer-documents",
    "enquiry-attachments",
  ]),
  filename: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().min(3).max(120),
  byteSize: z.number().int().positive().max(10 * 1024 * 1024),
  altText: z.string().trim().max(240).optional(),
});

export function mapIntentToDbEnum(intent: z.infer<typeof enquiryIntentSchema>) {
  switch (intent) {
    case "event-planning":
      return "event_planning" as const;
    case "custom-menu":
      return "custom_menu" as const;
    default:
      return intent;
  }
}
