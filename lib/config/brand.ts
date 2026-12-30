export type DivisionId =
  | "technologies"
  | "events"
  | "catering"
  | "realty"
  | "fashion-wholesale";

export interface DivisionConfig {
  id: DivisionId;
  name: string;
  shortName: string;
  category: string;
  description: string;
  iconName: "cpu" | "sparkles" | "utensils-crossed" | "building-2" | "shirt";
  /** CSS custom property holding the division accent colour */
  accentToken: string;
  /** CSS custom property holding the subtle division surface tint */
  accentSoftToken: string;
  /** CSS custom property holding accessible foreground text colour for badges */
  accentTextToken: string;
  /** Future route path reserved for later phases */
  futureHref: string;
  /** Placeholder poster path reserved for division media */
  posterPath: string;
  /** Video asset path reserved for approved division video */
  videoSources?: {
    webm?: string;
    mp4?: string;
  };
  capabilities: string[];
}

export const BRAND_CONFIG = {
  companyName: "PKM CORPORATIONS",
  shortName: "PKM",
  tagline: "ONE BRAND. MULTIPLE SOLUTIONS.",
  location: "Bengaluru, Karnataka, India",
  copyrightHolder: "PKM CORPORATIONS",
  /** Reference image stored untouched for provenance */
  referenceImagePath: "/brand/pkm-reference-original.jpg",
  /**
   * Note: Online payments are strictly excluded across the entire platform.
   * All business workflows operate through direct contact, call, WhatsApp,
   * enquiry, and quotation channels.
   */
  communicationModel: [
    "Direct Contact",
    "Phone Call",
    "WhatsApp",
    "Business Enquiry",
    "Formal Quotation",
  ],
  audiences: ["Individual Customers", "Business & Enterprise Clients"],
} as const;

export const DIVISIONS: readonly DivisionConfig[] = [
  {
    id: "technologies",
    name: "PKM Technologies",
    shortName: "Technologies",
    category: "Website Development & Software Solutions",
    description:
      "Enterprise web platforms, custom software engineering, cloud readiness, and digital transformation systems.",
    iconName: "cpu",
    accentToken: "var(--division-tech)",
    accentSoftToken: "var(--division-tech-soft)",
    accentTextToken: "var(--division-tech-text)",
    futureHref: "/divisions/technologies",
    posterPath: "/images/divisions/technologies-poster.svg",
    capabilities: [
      "Web Platforms & Corporate Portals",
      "Custom Software & Workflow Systems",
      "UI/UX Engineering & Design Systems",
    ],
  },
  {
    id: "events",
    name: "PKM Events",
    shortName: "Events",
    category: "Event Management",
    description:
      "Corporate summits, brand launches, cultural celebrations, and end-to-end production experiences.",
    iconName: "sparkles",
    accentToken: "var(--division-events)",
    accentSoftToken: "var(--division-events-soft)",
    accentTextToken: "var(--division-events-text)",
    futureHref: "/divisions/events",
    posterPath: "/images/divisions/events-poster.svg",
    capabilities: [
      "Corporate Conferences & Launches",
      "Private & Cultural Celebrations",
      "Stage, Lighting & Vendor Coordination",
    ],
  },
  {
    id: "catering",
    name: "PKM Catering",
    shortName: "Catering",
    category: "Catering Services",
    description:
      "Refined culinary service for corporate hospitality, grand banquets, institutional dining, and private gatherings.",
    iconName: "utensils-crossed",
    accentToken: "var(--division-catering)",
    accentSoftToken: "var(--division-catering-soft)",
    accentTextToken: "var(--division-catering-text)",
    futureHref: "/divisions/catering",
    posterPath: "/images/divisions/catering-poster.svg",
    capabilities: [
      "Executive Corporate Hospitality",
      "Wedding & Grand Banquet Dining",
      "Custom Multi-Cuisine Menu Planning",
    ],
  },
  {
    id: "realty",
    name: "PKM Realty",
    shortName: "Realty",
    category: "Real Estate Services",
    description:
      "Residential, commercial, and advisory real estate solutions built around transparency and long-term value.",
    iconName: "building-2",
    accentToken: "var(--division-realty)",
    accentSoftToken: "var(--division-realty-soft)",
    accentTextToken: "var(--division-realty-text)",
    futureHref: "/divisions/realty",
    posterPath: "/images/divisions/realty-poster.svg",
    capabilities: [
      "Residential & Commercial Listings",
      "Property Advisory & Site Visits",
      "Investment & Leasing Consultation",
    ],
  },
  {
    id: "fashion-wholesale",
    name: "PKM Fashion & Wholesale",
    shortName: "Fashion & Wholesale",
    category: "Apparel, Retail & Wholesale Supply",
    description:
      "Curated fashion apparel, tailored corporate wear, and dependable wholesale supply for retailers and businesses.",
    iconName: "shirt",
    accentToken: "var(--division-fashion)",
    accentSoftToken: "var(--division-fashion-soft)",
    accentTextToken: "var(--division-fashion-text)",
    futureHref: "/divisions/fashion-wholesale",
    posterPath: "/images/divisions/fashion-wholesale-poster.svg",
    capabilities: [
      "Retail Fashion & Menswear Collections",
      "Bulk & Wholesale Apparel Supply",
      "Corporate Uniforms & Custom Orders",
    ],
  },
] as const;

export function getDivisionById(id: DivisionId): DivisionConfig {
  const match = DIVISIONS.find((division) => division.id === id);
  if (!match) {
    throw new Error(`Unknown PKM division id: ${id}`);
  }
  return match;
}
