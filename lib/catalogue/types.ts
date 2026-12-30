import type { DivisionId } from "@/lib/config/brand";
import type { EnquiryIntent } from "@/lib/enquiry/types";

export type ListingStatus =
  | "enquiry-only"
  | "illustrative"
  | "verified-active"
  | "coming-soon";

export type VerificationStatus =
  | "not-applicable"
  | "unverified"
  | "pending-verification"
  | "verified";

export interface CatalogueImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface CatalogueCategory {
  id: string;
  label: string;
  description?: string;
}

export interface BaseCatalogueRecord {
  slug: string;
  divisionId: DivisionId;
  title: string;
  category: string;
  shortDescription: string;
  description: string;
  images: readonly CatalogueImage[];
  listingStatus: ListingStatus;
  verificationStatus: VerificationStatus;
  defaultEnquiryIntent: EnquiryIntent;
  isIllustrative?: boolean;
  tags?: readonly string[];
}

export interface TechServiceRecord extends BaseCatalogueRecord {
  kind: "tech-service";
  features: readonly string[];
  deliverables: readonly string[];
  suitableFor: readonly string[];
  developmentApproach: readonly string[];
  relatedSlugs: readonly string[];
}

export interface EventServiceRecord extends BaseCatalogueRecord {
  kind: "event-service";
  planningCapabilities: readonly string[];
  arrangements: readonly string[];
  highlights: readonly string[];
  suitableEventTypes: readonly string[];
  customisationNote: string;
  relatedSlugs: readonly string[];
}

export type DietaryLabel = "veg" | "non-veg" | "customizable";

export interface CateringServiceRecord extends BaseCatalogueRecord {
  kind: "catering-service";
  highlights: readonly string[];
  serviceFormats: readonly string[];
  suitableFor: readonly string[];
  customisationNote: string;
  relatedSlugs: readonly string[];
}

export interface CateringMenuItemRecord extends BaseCatalogueRecord {
  kind: "catering-menu-item";
  cuisine: string;
  dietary: DietaryLabel;
  courseType: string;
  customisationNote: string;
  relatedSlugs: readonly string[];
}

export type PropertyTransactionType = "buy" | "rent" | "lease";

export interface PropertyRecord extends BaseCatalogueRecord {
  kind: "property";
  propertyType: string;
  transactionType: PropertyTransactionType;
  location: string;
  area?: {
    value: number;
    unit: "sq. ft." | "sq. yd." | "acres";
  };
  bedrooms?: number;
  bathrooms?: number;
  /** Strictly undefined unless backed by a real verified listing */
  verifiedPriceLabel?: string;
  features: readonly string[];
  complianceNote: string;
  relatedSlugs: readonly string[];
}

export type FashionCollection = "men" | "women" | "unisex";

export interface FashionProductRecord extends BaseCatalogueRecord {
  kind: "fashion-product";
  collection: FashionCollection;
  styleGroup: string;
  /** Undefined when not yet verified from real inventory */
  verifiedSizes?: readonly string[];
  /** Undefined when not yet verified from real inventory */
  verifiedColors?: readonly string[];
  skuReference?: string;
  wholesaleEnquiryAvailable: boolean;
  retailEnquiryAvailable: boolean;
  fabricNote: string;
  relatedSlugs: readonly string[];
}

export type AnyCatalogueRecord =
  | TechServiceRecord
  | EventServiceRecord
  | CateringServiceRecord
  | CateringMenuItemRecord
  | PropertyRecord
  | FashionProductRecord;

export const DIVISION_CATALOGUE_ROUTES: Record<DivisionId, string> = {
  technologies: "/divisions/technologies/catalogue",
  events: "/divisions/events/catalogue",
  catering: "/divisions/catering/catalogue",
  realty: "/divisions/realty/properties",
  "fashion-wholesale": "/divisions/fashion-wholesale/catalogue",
};
