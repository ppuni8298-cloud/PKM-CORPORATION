import { z } from "zod";

export const enquiryCategorySchema = z.enum([
  "general",
  "service",
  "product",
  "event",
  "catering",
  "property",
  "wholesale",
  "technical_support",
  "other",
]);

export const preferredContactMethodSchema = z.enum([
  "email",
  "phone",
  "whatsapp",
]);

export const enquiryStatusSchema = z.enum([
  "new",
  "reviewing",
  "responded",
  "quoted",
  "closed",
  "spam",
  "archived",
]);

export const leadStatusSchema = z.enum([
  "new",
  "contacted",
  "qualified",
  "follow_up_required",
  "proposal_sent",
  "negotiation",
  "converted",
  "lost",
  "closed",
]);

export const leadPrioritySchema = z.enum(["low", "medium", "high", "urgent"]);

export const quotationStatusSchema = z.enum([
  "draft",
  "pending_approval",
  "approved",
  "sent",
  "viewed",
  "accepted",
  "rejected",
  "expired",
  "cancelled",
]);

export const discountTypeSchema = z.enum(["none", "fixed", "percent"]);

export const updateEnquiryStatusSchema = z.object({
  status: enquiryStatusSchema,
});

export const createLeadSchema = z.object({
  enquiryId: z.string().uuid().optional().nullable(),
  division: z.enum([
    "technologies",
    "events",
    "catering",
    "realty",
    "fashion-wholesale",
  ]),
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.email().max(160),
  customerPhone: z.string().trim().max(30).optional().nullable(),
  requestedItem: z.string().trim().max(180).optional().nullable(),
  leadSource: z.string().trim().min(2).max(80).default("website_enquiry"),
  priority: leadPrioritySchema.default("medium"),
  estimatedValue: z.number().finite().min(0).max(99999999999).optional().nullable(),
  followUpDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Follow-up date must be YYYY-MM-DD.")
    .optional()
    .nullable(),
  internalSummary: z.string().trim().max(2000).optional().nullable(),
  assignedTo: z.string().uuid().optional().nullable(),
});

export const updateLeadSchema = z.object({
  status: leadStatusSchema.optional(),
  priority: leadPrioritySchema.optional(),
  assignedTo: z.string().uuid().optional().nullable(),
  estimatedValue: z.number().finite().min(0).max(99999999999).optional().nullable(),
  followUpDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable(),
  internalSummary: z.string().trim().max(2000).optional().nullable(),
});

export const addLeadNoteSchema = z.object({
  content: z.string().trim().min(2, "Note cannot be empty.").max(2000),
});

export const quotationLineItemSchema = z.object({
  description: z.string().trim().min(2, "Line item description is required.").max(300),
  quantity: z.number().finite().positive("Quantity must be greater than zero.").max(1000000),
  unit: z.string().trim().min(1).max(40).default("unit"),
  unitPrice: z.number().finite().min(0, "Unit price cannot be negative.").max(99999999999),
});

export const createQuotationSchema = z.object({
  enquiryId: z.string().uuid().optional().nullable(),
  leadId: z.string().uuid().optional().nullable(),
  quotationRequestId: z.string().uuid().optional().nullable(),
  division: z.enum([
    "technologies",
    "events",
    "catering",
    "realty",
    "fashion-wholesale",
  ]),
  customerProfileId: z.string().uuid().optional().nullable(),
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.email().max(160),
  customerPhone: z.string().trim().max(30).optional().nullable(),
  customerCompany: z.string().trim().max(120).optional().nullable(),
  title: z.string().trim().min(3, "Quotation title is required.").max(160),
  currencyCode: z.string().trim().length(3).default("INR"),
  discountType: discountTypeSchema.default("none"),
  discountValue: z.number().finite().min(0).max(99999999999).default(0),
  taxRatePercent: z.number().finite().min(0).max(100).default(0),
  validUntil: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Validity date must be YYYY-MM-DD.")
    .optional()
    .nullable(),
  termsAndConditions: z.string().trim().max(4000).optional().nullable(),
  customerNotes: z.string().trim().max(2000).optional().nullable(),
  internalNotes: z.string().trim().max(2000).optional().nullable(),
  lineItems: z
    .array(quotationLineItemSchema)
    .min(1, "Add at least one line item.")
    .max(50, "Maximum 50 line items per quotation."),
});

export const updateQuotationActionSchema = z.object({
  status: quotationStatusSchema,
  internalNotes: z.string().trim().max(2000).optional().nullable(),
});

export const customerQuotationResponseSchema = z.object({
  decision: z.enum(["accepted", "rejected"]),
  note: z.string().trim().max(1000).optional(),
});
