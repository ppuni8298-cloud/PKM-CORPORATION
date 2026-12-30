import type {
  EnquiryCategoryEnum,
  EnquiryStatus,
  LeadPriorityEnum,
  LeadStatusEnum,
  PreferredContactMethodEnum,
  QuotationStatusEnum,
} from "@/lib/supabase/types";

export const ENQUIRY_CATEGORY_LABELS: Record<EnquiryCategoryEnum, string> = {
  general: "General Enquiry",
  service: "Service Enquiry",
  product: "Product Enquiry",
  event: "Event Enquiry",
  catering: "Catering Enquiry",
  property: "Property Enquiry",
  wholesale: "Wholesale Enquiry",
  technical_support: "Technical Support",
  other: "Other",
};

export const CONTACT_METHOD_LABELS: Record<PreferredContactMethodEnum, string> = {
  email: "Email",
  phone: "Phone Call",
  whatsapp: "WhatsApp",
};

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  reviewing: "Reviewing",
  responded: "Responded",
  quoted: "Quoted",
  closed: "Closed",
  spam: "Spam",
  archived: "Archived",
};

export const LEAD_STATUS_LABELS: Record<LeadStatusEnum, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  follow_up_required: "Follow-up Required",
  proposal_sent: "Proposal Sent",
  negotiation: "Negotiation",
  converted: "Converted",
  lost: "Lost",
  closed: "Closed",
};

export const LEAD_PRIORITY_LABELS: Record<LeadPriorityEnum, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export const QUOTATION_STATUS_LABELS: Record<QuotationStatusEnum, string> = {
  draft: "Draft",
  pending_approval: "Pending Approval",
  approved: "Approved",
  sent: "Sent",
  viewed: "Viewed",
  accepted: "Accepted",
  rejected: "Rejected",
  expired: "Expired",
  cancelled: "Cancelled",
};

export const CUSTOMER_VISIBLE_QUOTATION_STATUSES: readonly QuotationStatusEnum[] = [
  "sent",
  "viewed",
  "accepted",
  "rejected",
  "expired",
  "cancelled",
] as const;

export const ALLOWED_QUOTATION_TRANSITIONS: Record<
  QuotationStatusEnum,
  readonly QuotationStatusEnum[]
> = {
  draft: ["pending_approval", "approved", "cancelled"],
  pending_approval: ["approved", "draft", "cancelled"],
  approved: ["sent", "cancelled", "draft"],
  sent: ["viewed", "accepted", "rejected", "expired", "cancelled"],
  viewed: ["accepted", "rejected", "expired", "cancelled"],
  accepted: ["cancelled"],
  rejected: ["draft", "cancelled"],
  expired: ["draft", "cancelled"],
  cancelled: ["draft"],
};

export type BadgeTone =
  | "default"
  | "primary"
  | "gold"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "outline";

export function getLeadStatusBadgeVariant(status: LeadStatusEnum): BadgeTone {
  switch (status) {
    case "new":
      return "info";
    case "contacted":
    case "qualified":
      return "primary";
    case "follow_up_required":
    case "negotiation":
      return "warning";
    case "proposal_sent":
      return "gold";
    case "converted":
      return "success";
    case "lost":
      return "error";
    case "closed":
      return "default";
  }
}

export function getLeadPriorityBadgeVariant(priority: LeadPriorityEnum): BadgeTone {
  switch (priority) {
    case "low":
      return "default";
    case "medium":
      return "info";
    case "high":
      return "warning";
    case "urgent":
      return "error";
  }
}

export function getQuotationStatusBadgeVariant(
  status: QuotationStatusEnum
): BadgeTone {
  switch (status) {
    case "draft":
      return "default";
    case "pending_approval":
      return "warning";
    case "approved":
      return "info";
    case "sent":
    case "viewed":
      return "gold";
    case "accepted":
      return "success";
    case "rejected":
    case "cancelled":
      return "error";
    case "expired":
      return "outline";
  }
}

export function getEnquiryStatusBadgeVariant(status: EnquiryStatus): BadgeTone {
  switch (status) {
    case "new":
      return "info";
    case "reviewing":
      return "warning";
    case "responded":
      return "primary";
    case "quoted":
      return "gold";
    case "closed":
    case "archived":
      return "default";
    case "spam":
      return "error";
  }
}
