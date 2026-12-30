/**
 * PKM CORPORATIONS — Phase 10 Division Manager Workspace Configuration
 * Client-safe metadata for the five official PKM divisions.
 */

export type OfficialDivisionSlug =
  | "technologies"
  | "events"
  | "catering"
  | "realty"
  | "fashion-wholesale";

export interface DivisionWorkspaceConfig {
  slug: OfficialDivisionSlug;
  name: string;
  shortName: string;
  tagline: string;
  publicRoute: string;
  catalogueRoute: string;
  catalogueLabel: string;
  primaryKind: "service" | "product" | "property";
  supportedKinds: ReadonlyArray<"service" | "product" | "property">;
  accentClass: string;
  accentDotClass: string;
  focusAreas: readonly string[];
  workflowLabels: {
    enquiries: string;
    leads: string;
    tasks: string;
  };
  complianceNote?: string;
}

export const OFFICIAL_DIVISION_SLUGS: readonly OfficialDivisionSlug[] = [
  "technologies",
  "events",
  "catering",
  "realty",
  "fashion-wholesale",
] as const;

export const DIVISION_WORKSPACES: Record<OfficialDivisionSlug, DivisionWorkspaceConfig> = {
  technologies: {
    slug: "technologies",
    name: "PKM Technologies",
    shortName: "Technologies",
    tagline: "Digital Transformation, Web, Software & Cloud Solutions",
    publicRoute: "/divisions/technologies",
    catalogueRoute: "/divisions/technologies/catalogue",
    catalogueLabel: "Technology Services",
    primaryKind: "service",
    supportedKinds: ["service"],
    accentClass: "border-primary/35 bg-primary/10 text-primary",
    accentDotClass: "bg-primary",
    focusAreas: [
      "Client website & web app enquiries",
      "Technical service requests & architecture scoping",
      "Project-related lead tracking & proposals",
      "Software maintenance & cloud consulting catalogue",
    ],
    workflowLabels: {
      enquiries: "Client & Technical Enquiries",
      leads: "Project Lead Pipeline",
      tasks: "Technical Scoping & Follow-Ups",
    },
  },
  events: {
    slug: "events",
    name: "PKM Events",
    shortName: "Events",
    tagline: "Corporate Events, Weddings, Conferences & Production",
    publicRoute: "/divisions/events",
    catalogueRoute: "/divisions/events/catalogue",
    catalogueLabel: "Event Services",
    primaryKind: "service",
    supportedKinds: ["service"],
    accentClass: "border-gold/40 bg-gold-soft text-gold-foreground",
    accentDotClass: "bg-gold",
    focusAreas: [
      "Corporate, wedding & institutional event enquiries",
      "Event requirement capture & venue coordination",
      "Planning task & milestone tracking",
      "Event service catalogue & custom quotations",
    ],
    workflowLabels: {
      enquiries: "Event Enquiries & Briefs",
      leads: "Event Bookings Pipeline",
      tasks: "Event Planning Checklist",
    },
  },
  catering: {
    slug: "catering",
    name: "PKM Catering",
    shortName: "Catering",
    tagline: "Wedding, Corporate, Buffet & Customised Culinary Services",
    publicRoute: "/divisions/catering",
    catalogueRoute: "/divisions/catering/catalogue",
    catalogueLabel: "Catering & Menus",
    primaryKind: "service",
    supportedKinds: ["service", "product"],
    accentClass: "border-warning/40 bg-warning-soft text-warning-foreground",
    accentDotClass: "bg-warning",
    focusAreas: [
      "Menu, buffet & bulk catering enquiries",
      "Dietary & guest-count requirement tracking",
      "Event catering service tasks & follow-ups",
      "Illustrative vs. confirmed menu item management",
    ],
    workflowLabels: {
      enquiries: "Menu & Catering Enquiries",
      leads: "Catering Order Pipeline",
      tasks: "Service Preparation Tasks",
    },
    complianceNote:
      "Do not publish unverified prices, hygiene certifications, or confirmed menu availability.",
  },
  realty: {
    slug: "realty",
    name: "PKM Realty",
    shortName: "Realty",
    tagline: "Residential, Commercial, Land & Advisory Real Estate",
    publicRoute: "/divisions/realty",
    catalogueRoute: "/divisions/realty/properties",
    catalogueLabel: "Properties & RERA",
    primaryKind: "property",
    supportedKinds: ["property", "service"],
    accentClass: "border-success/40 bg-success-soft text-success-foreground",
    accentDotClass: "bg-success",
    focusAreas: [
      "Residential & commercial property requirements",
      "Property verification workflow & audit reset",
      "Karnataka RERA compliance verification checks",
      "Buy, sell, rent & lease advisory enquiries",
    ],
    workflowLabels: {
      enquiries: "Property Requirement Enquiries",
      leads: "Property Advisory Pipeline",
      tasks: "Verification & Site Follow-Ups",
    },
    complianceNote:
      "Karnataka RERA Compliance: Division managers cannot self-verify or publish unverified properties. Material edits automatically reset verified listings to pending_verification.",
  },
  "fashion-wholesale": {
    slug: "fashion-wholesale",
    name: "PKM Fashion & Wholesale",
    shortName: "Fashion & Wholesale",
    tagline: "Men's & Women's Apparel, Retail & Bulk Wholesale Supply",
    publicRoute: "/divisions/fashion-wholesale",
    catalogueRoute: "/divisions/fashion-wholesale/catalogue",
    catalogueLabel: "Apparel & Wholesale",
    primaryKind: "product",
    supportedKinds: ["product"],
    accentClass: "border-info/40 bg-info-soft text-info-foreground",
    accentDotClass: "bg-info",
    focusAreas: [
      "Men's & women's apparel catalogue curation",
      "Wholesale, B2B bulk & retail enquiry tracking",
      "SKU, size & colour availability notes",
      "Supplier & customer quotation coordination",
    ],
    workflowLabels: {
      enquiries: "Wholesale & Retail Enquiries",
      leads: "B2B & Retail Lead Pipeline",
      tasks: "Cataloguing & Enquiry Tasks",
    },
    complianceNote:
      "Catalogue & enquiry model only — strictly no shopping cart, checkout, or online payment processing. Label illustrative items honestly.",
  },
};

export function isOfficialDivisionSlug(value: string): value is OfficialDivisionSlug {
  return OFFICIAL_DIVISION_SLUGS.includes(value as OfficialDivisionSlug);
}

export function getDivisionWorkspaceConfig(slug: string): DivisionWorkspaceConfig | null {
  return isOfficialDivisionSlug(slug) ? DIVISION_WORKSPACES[slug] : null;
}
