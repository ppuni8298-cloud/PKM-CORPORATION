/**
 * PKM CORPORATIONS — Typed Supabase PostgreSQL Database Definitions
 *
 * Mirrors migrations:
 *   - 20261229000100_initial_schema.sql
 *   - 20261229000200_rls_security.sql
 *   - 20261229000300_storage_buckets.sql
 *
 * Strictly NO payment, Razorpay, Stripe, UPI, card, cart, checkout, or
 * transaction tables exist.
 *
 * Once a live Supabase project is linked, regenerate this file via:
 *   supabase gen types typescript --project-id <id> > lib/supabase/types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppRole =
  | "super_admin"
  | "operations_admin"
  | "verification_admin"
  | "security_auditor"
  | "analytics_viewer"
  | "division_manager"
  | "customer";

export type CustomerType = "individual" | "business";
export type ListingStatus =
  | "draft"
  | "enquiry_only"
  | "illustrative"
  | "active"
  | "archived";
export type VerificationStatus =
  | "not_applicable"
  | "unverified"
  | "pending_verification"
  | "verified"
  | "rejected";
export type EnquiryStatus =
  | "new"
  | "reviewing"
  | "responded"
  | "quoted"
  | "closed"
  | "spam"
  | "archived";
export type EnquiryIntentEnum =
  | "quotation"
  | "consultation"
  | "event_planning"
  | "custom_menu"
  | "buy"
  | "rent"
  | "lease"
  | "retail"
  | "wholesale"
  | "bulk";
export type PropertyTransactionTypeEnum = "buy" | "rent" | "lease";
export type FashionCollectionEnum = "men" | "women" | "unisex";
export type DietaryLabelEnum = "veg" | "non_veg" | "customizable";

export type EnquiryCategoryEnum =
  | "general"
  | "service"
  | "product"
  | "event"
  | "catering"
  | "property"
  | "wholesale"
  | "technical_support"
  | "other";

export type PreferredContactMethodEnum = "email" | "phone" | "whatsapp";

export type LeadStatusEnum =
  | "new"
  | "contacted"
  | "qualified"
  | "follow_up_required"
  | "proposal_sent"
  | "negotiation"
  | "converted"
  | "lost"
  | "closed";

export type LeadPriorityEnum = "low" | "medium" | "high" | "urgent";

export type QuotationStatusEnum =
  | "draft"
  | "pending_approval"
  | "approved"
  | "sent"
  | "viewed"
  | "accepted"
  | "rejected"
  | "expired"
  | "cancelled";

export type DiscountTypeEnum = "none" | "fixed" | "percent";

export type StorageBucketId =
  | "company-assets"
  | "division-assets"
  | "catalogue-images"
  | "property-images"
  | "customer-documents"
  | "enquiry-attachments";

type TableDef<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      company_settings: TableDef<{
        id: string;
        singleton_key: string;
        company_name: string;
        tagline: string;
        headquarters_location: string;
        public_phone: string | null;
        public_email: string | null;
        public_whatsapp: string | null;
        enquiry_mode: "direct_quotation";
        created_at: string;
        updated_at: string;
      }>;
      divisions: TableDef<{
        id: string;
        slug: string;
        name: string;
        short_name: string;
        category_label: string;
        description: string;
        icon_name: string;
        accent_token: string;
        sort_order: number;
        is_active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      division_settings: TableDef<{
        id: string;
        division_id: string;
        catalogue_route: string;
        contact_phone: string | null;
        contact_email: string | null;
        contact_whatsapp: string | null;
        accepts_public_enquiries: boolean;
        requires_verification_badge: boolean;
        compliance_notice: string | null;
        seo_title: string | null;
        seo_description: string | null;
        created_at: string;
        updated_at: string;
      }>;
      media_metadata: TableDef<{
        id: string;
        bucket_id: StorageBucketId;
        object_path: string;
        original_filename: string;
        mime_type: string;
        byte_size: number;
        alt_text: string | null;
        caption: string | null;
        division_id: string | null;
        is_public: boolean;
        uploaded_by: string | null;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      service_categories: TableDef<{
        id: string;
        division_id: string;
        slug: string;
        name: string;
        description: string | null;
        sort_order: number;
        is_active: boolean;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      services: TableDef<{
        id: string;
        division_id: string;
        category_id: string | null;
        slug: string;
        title: string;
        short_description: string;
        description: string;
        features: Json;
        deliverables: Json;
        highlights: Json;
        suitable_for: Json;
        approach_steps: Json;
        default_enquiry_intent: EnquiryIntentEnum;
        listing_status: ListingStatus;
        verification_status: VerificationStatus;
        is_illustrative: boolean;
        customisation_note: string | null;
        sort_order: number;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      product_categories: TableDef<{
        id: string;
        division_id: string;
        slug: string;
        name: string;
        description: string | null;
        sort_order: number;
        is_active: boolean;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      products: TableDef<{
        id: string;
        division_id: string;
        category_id: string | null;
        slug: string;
        title: string;
        short_description: string;
        description: string;
        sku_reference: string | null;
        fashion_collection: FashionCollectionEnum | null;
        style_group: string | null;
        verified_sizes: Json | null;
        verified_colors: Json | null;
        fabric_note: string | null;
        wholesale_enquiry_available: boolean;
        retail_enquiry_available: boolean;
        cuisine: string | null;
        dietary: DietaryLabelEnum | null;
        course_type: string | null;
        default_enquiry_intent: EnquiryIntentEnum;
        listing_status: ListingStatus;
        verification_status: VerificationStatus;
        is_illustrative: boolean;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      properties: TableDef<{
        id: string;
        division_id: string;
        slug: string;
        title: string;
        property_type: string;
        transaction_type: PropertyTransactionTypeEnum;
        location_label: string;
        city: string;
        state: string;
        description: string;
        area_value: number | null;
        area_unit: "sq. ft." | "sq. yd." | "acres" | null;
        bedrooms: number | null;
        bathrooms: number | null;
        verified_price_label: string | null;
        rera_registration_number: string | null;
        features: Json;
        compliance_note: string | null;
        listing_status: ListingStatus;
        verification_status: VerificationStatus;
        verified_by: string | null;
        verified_at: string | null;
        is_illustrative: boolean;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      property_media: TableDef<{
        id: string;
        property_id: string;
        media_id: string;
        sort_order: number;
        is_primary: boolean;
        created_at: string;
      }>;
      catalogue_media: TableDef<{
        id: string;
        service_id: string | null;
        product_id: string | null;
        media_id: string;
        sort_order: number;
        is_primary: boolean;
        created_at: string;
      }>;
      customer_profiles: TableDef<{
        id: string;
        role: AppRole;
        assigned_division_id: string | null;
        customer_type: CustomerType;
        full_name: string;
        company_name: string | null;
        phone: string | null;
        avatar_path: string | null;
        address_line: string | null;
        city: string | null;
        state: string | null;
        postal_code: string | null;
        is_active: boolean;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      enquiries: TableDef<{
        id: string;
        reference_code: string;
        customer_profile_id: string | null;
        division_id: string | null;
        customer_type: CustomerType;
        enquiry_intent: EnquiryIntentEnum;
        enquiry_category?: EnquiryCategoryEnum;
        preferred_contact_method?: PreferredContactMethodEnum;
        status: EnquiryStatus;
        full_name: string;
        email: string;
        phone: string | null;
        requirements: string | null;
        budget_range: string | null;
        message: string;
        source_path: string | null;
        attachment_media_id: string | null;
        honeypot_triggered: boolean;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      enquiry_items: TableDef<{
        id: string;
        enquiry_id: string;
        service_id: string | null;
        product_id: string | null;
        property_id: string | null;
        item_title_snapshot: string;
        item_slug_snapshot: string | null;
        quantity_note: string | null;
        created_at: string;
      }>;
      quotation_requests: TableDef<{
        id: string;
        reference_code: string;
        enquiry_id: string | null;
        customer_profile_id: string | null;
        division_id: string | null;
        customer_type: CustomerType;
        enquiry_intent: EnquiryIntentEnum;
        status: EnquiryStatus;
        requested_by_name: string;
        requested_by_email: string;
        requested_by_phone: string | null;
        requirements: string | null;
        budget_range: string | null;
        notes: string;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      quotation_request_items: TableDef<{
        id: string;
        quotation_request_id: string;
        service_id: string | null;
        product_id: string | null;
        property_id: string | null;
        item_title_snapshot: string;
        item_slug_snapshot: string | null;
        quantity_note: string | null;
        specifications: Json;
        created_at: string;
      }>;
      system_activity_logs: TableDef<{
        id: string;
        actor_id: string | null;
        actor_role: AppRole | null;
        division_id: string | null;
        action: string;
        entity_type: string;
        entity_id: string | null;
        metadata: Json;
        created_at: string;
      }>;
      leads: TableDef<{
        id: string;
        reference_code: string;
        enquiry_id: string | null;
        division_id: string | null;
        customer_profile_id: string | null;
        customer_name: string;
        customer_email: string;
        customer_phone: string | null;
        requested_item: string | null;
        lead_source: string;
        priority: LeadPriorityEnum;
        status: LeadStatusEnum;
        assigned_to: string | null;
        estimated_value: number | null;
        currency_code: string;
        follow_up_date: string | null;
        internal_summary: string | null;
        created_by: string | null;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      lead_activities: TableDef<{
        id: string;
        lead_id: string;
        actor_id: string | null;
        activity_type:
          | "created"
          | "note"
          | "status_change"
          | "assignment"
          | "follow_up"
          | "quotation_linked";
        content: string;
        metadata: Json;
        created_at: string;
      }>;
      quotations: TableDef<{
        id: string;
        reference_code: string;
        enquiry_id: string | null;
        lead_id: string | null;
        quotation_request_id: string | null;
        division_id: string | null;
        customer_profile_id: string | null;
        customer_name: string;
        customer_email: string;
        customer_phone: string | null;
        customer_company: string | null;
        title: string;
        status: QuotationStatusEnum;
        currency_code: string;
        discount_type: DiscountTypeEnum;
        discount_value: number;
        tax_rate_percent: number;
        subtotal: number;
        discount_amount: number;
        taxable_amount: number;
        tax_amount: number;
        grand_total: number;
        valid_until: string | null;
        terms_and_conditions: string | null;
        customer_notes: string | null;
        internal_notes: string | null;
        customer_response_note: string | null;
        responded_at: string | null;
        approved_by: string | null;
        approved_at: string | null;
        sent_at: string | null;
        viewed_at: string | null;
        created_by: string | null;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
      }>;
      quotation_line_items: TableDef<{
        id: string;
        quotation_id: string;
        sort_order: number;
        description: string;
        quantity: number;
        unit: string;
        unit_price: number;
        line_total: number;
        created_at: string;
      }>;
      notifications: TableDef<{
        id: string;
        recipient_user_id: string;
        division_id: string | null;
        event_type:
          | "new_enquiry"
          | "lead_assigned"
          | "follow_up_due"
          | "quotation_created"
          | "quotation_approved"
          | "quotation_sent"
          | "quotation_responded";
        title: string;
        body: string;
        entity_type: string | null;
        entity_id: string | null;
        action_href: string | null;
        is_read: boolean;
        read_at: string | null;
        created_at: string;
      }>;
      customer_saved_items: TableDef<{
        id: string;
        customer_profile_id: string;
        division_slug:
          | "technologies"
          | "events"
          | "catering"
          | "realty"
          | "fashion-wholesale";
        item_type: "service" | "product" | "property" | "menu_item";
        item_slug: string;
        item_title: string;
        item_route: string;
        notes: string | null;
        created_at: string;
      }>;
    };
    Views: Record<string, never>;
    Functions: {
      current_app_role: { Args: Record<string, never>; Returns: AppRole | null };
      current_division_id: { Args: Record<string, never>; Returns: string | null };
      current_division_slug: { Args: Record<string, never>; Returns: string | null };
      has_any_role: { Args: { allowed: AppRole[] }; Returns: boolean };
      can_manage_division: { Args: { target_division_id: string }; Returns: boolean };
      generate_reference_code: { Args: { prefix: string }; Returns: string };
    };
    Enums: {
      app_role: AppRole;
      customer_type: CustomerType;
      listing_status: ListingStatus;
      verification_status: VerificationStatus;
      enquiry_status: EnquiryStatus;
      enquiry_intent: EnquiryIntentEnum;
      property_transaction_type: PropertyTransactionTypeEnum;
      fashion_collection: FashionCollectionEnum;
      dietary_label: DietaryLabelEnum;
    };
    CompositeTypes: Record<string, never>;
  };
}

export interface SupabaseConfigurationStatus {
  configured: boolean;
  keyMode: "publishable" | "anon" | "unconfigured";
  phase: "backend-foundation";
  message: string;
}
