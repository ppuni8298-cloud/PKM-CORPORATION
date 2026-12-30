import type {
  CatalogueCategory,
  FashionProductRecord,
  PropertyRecord,
} from "./types";

const REALTY_IMG = {
  main: "/images/divisions/realty-poster.svg",
  res: "/images/divisions/gallery/realty-residential.svg",
  comm: "/images/divisions/gallery/realty-commercial.svg",
};

export const PROPERTY_CATEGORIES: readonly CatalogueCategory[] = [
  { id: "all", label: "All Categories" },
  { id: "Residential", label: "Residential" },
  { id: "Commercial", label: "Commercial" },
  { id: "Apartments", label: "Apartments" },
  { id: "Independent Houses", label: "Independent Houses" },
  { id: "Villas", label: "Villas" },
  { id: "Plots and Land", label: "Plots & Land" },
  { id: "Office Spaces", label: "Office Spaces" },
  { id: "Rental Properties", label: "Rental Properties" },
] as const;

/**
 * IMPORTANT: Zero real property listings, addresses, prices, ownership claims,
 * or RERA numbers are fabricated. These three records exist strictly as
 * clearly badged ILLUSTRATIVE SCHEMA DEMOS showing how verified listings
 * will appear once connected to Supabase in a future phase.
 */
export const PROPERTY_LISTINGS: readonly PropertyRecord[] = [
  {
    kind: "property",
    slug: "demo-residential-apartment-schema",
    divisionId: "realty",
    title: "Illustrative Residential Apartment Template",
    category: "Apartments",
    propertyType: "Apartments",
    transactionType: "buy",
    location: "Location placeholder (Bengaluru region — not a real listing)",
    shortDescription:
      "Demonstrates the residential apartment detail structure, verification badge, and enquiry flow. Not an available property.",
    description:
      "This clearly labeled sample schema record demonstrates how verified residential apartment listings will be presented once PKM Realty publishes live verified inventory. No real address, ownership claim, price, or RERA number is represented here.",
    images: [
      { src: REALTY_IMG.res, alt: "Illustrative residential apartment architecture placeholder", caption: "Illustrative demo placeholder — not a real property" },
      { src: REALTY_IMG.main, alt: "Skyline visual placeholder", caption: "Sample gallery slot" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "unverified",
    defaultEnquiryIntent: "buy",
    isIllustrative: true,
    area: { value: 0, unit: "sq. ft." },
    features: [
      "Supports verified area, bedrooms, bathrooms & floor metadata",
      "Supports verified price only after legal/owner confirmation",
      "Dedicated verification & K-RERA compliance badge slot",
    ],
    complianceNote:
      "DEMO RECORD ONLY — NOT FOR SALE. Real listings require independent title verification and applicable Karnataka RERA (K-RERA) verification before publication.",
    relatedSlugs: ["demo-commercial-office-schema", "demo-residential-plot-schema"],
  },
  {
    kind: "property",
    slug: "demo-commercial-office-schema",
    divisionId: "realty",
    title: "Illustrative Commercial Office Space Template",
    category: "Office Spaces",
    propertyType: "Office Spaces",
    transactionType: "lease",
    location: "Location placeholder (Commercial corridor — not a real listing)",
    shortDescription:
      "Demonstrates commercial leasing metadata, area units, and business enquiry routing. Not an available space.",
    description:
      "Sample schema preview illustrating how PKM Realty structures commercial office and workspace leasing listings when verified inventory is added via the backend in later phases.",
    images: [
      { src: REALTY_IMG.comm, alt: "Illustrative commercial office architecture placeholder", caption: "Illustrative demo placeholder — not a real property" },
      { src: REALTY_IMG.main, alt: "Commercial building placeholder", caption: "Sample gallery slot" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "pending-verification",
    defaultEnquiryIntent: "rent",
    isIllustrative: true,
    area: { value: 0, unit: "sq. ft." },
    features: [
      "Supports lease/rental terms and fit-out status fields",
      "Business occupancy & parking specification slots",
      "Direct leasing advisory enquiry pre-fill",
    ],
    complianceNote:
      "DEMO RECORD ONLY — NOT AVAILABLE FOR LEASE. Actual commercial terms and documentation must be independently verified.",
    relatedSlugs: ["demo-residential-apartment-schema", "demo-residential-plot-schema"],
  },
  {
    kind: "property",
    slug: "demo-residential-plot-schema",
    divisionId: "realty",
    title: "Illustrative Plot & Land Advisory Template",
    category: "Plots and Land",
    propertyType: "Plots and Land",
    transactionType: "buy",
    location: "Location placeholder (Outskirts — not a real listing)",
    shortDescription:
      "Demonstrates land/plot dimensions, verification workflow, and consultation enquiry fields. Not a real plot.",
    description:
      "Sample placeholder demonstrating how residential or commercial land opportunities will be displayed once verified against title, conversion, and applicable regulatory documents.",
    images: [
      { src: REALTY_IMG.main, alt: "Illustrative land plot advisory placeholder", caption: "Illustrative demo placeholder — not a real property" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "unverified",
    defaultEnquiryIntent: "consultation",
    isIllustrative: true,
    area: { value: 0, unit: "sq. yd." },
    features: [
      "Supports plot area units (sq. ft., sq. yd., acres)",
      "Clear legal & title verification reminder banner",
      "Direct requirement enquiry without online payments",
    ],
    complianceNote:
      "DEMO RECORD ONLY — NOT AN ACTUAL PLOT LISTING. Buyers must independently verify land titles, approvals, and Karnataka RERA status where applicable.",
    relatedSlugs: ["demo-residential-apartment-schema", "demo-commercial-office-schema"],
  },
] as const;

const FASHION_IMG = {
  main: "/images/divisions/fashion-wholesale-poster.svg",
  women: "/images/divisions/gallery/fashion-women.svg",
  wholesale: "/images/divisions/gallery/fashion-wholesale.svg",
};

export const FASHION_CATEGORIES: readonly CatalogueCategory[] = [
  { id: "all", label: "All Categories" },
  { id: "Men's Clothing", label: "Men's Clothing" },
  { id: "Women's Clothing", label: "Women's Clothing" },
  { id: "Casual Wear", label: "Casual Wear" },
  { id: "Formal Wear", label: "Formal Wear" },
  { id: "Ethnic Wear", label: "Ethnic Wear" },
  { id: "Traditional Wear", label: "Traditional Wear" },
  { id: "Western Wear", label: "Western Wear" },
  { id: "Wholesale Collections", label: "Wholesale Collections" },
  { id: "Bulk Apparel Supply", label: "Bulk Apparel Supply" },
] as const;

/**
 * Clearly badged ILLUSTRATIVE catalogue entries—NO invented stock counts,
 * brands, prices, or live availability claims. Catalogue & enquiry only.
 */
export const FASHION_PRODUCTS: readonly FashionProductRecord[] = [
  {
    kind: "fashion-product",
    slug: "illustrative-mens-formal-tailoring",
    divisionId: "fashion-wholesale",
    title: "Tailored Formal Menswear Set (Illustrative)",
    category: "Formal Wear",
    collection: "men",
    styleGroup: "Men's Clothing",
    shortDescription:
      "Illustrative preview for crisp business shirts, trousers, and tailored formal silhouettes.",
    description:
      "Demonstrates the PKM Fashion & Wholesale product detail layout for men's formal apparel. Fabric choices, sizing availability, and pricing are confirmed directly upon enquiry—no live stock or brand is claimed.",
    images: [
      { src: FASHION_IMG.main, alt: "Illustrative tailored menswear placeholder", caption: "Illustrative preview only" },
      { src: FASHION_IMG.wholesale, alt: "Illustrative assortment placeholder", caption: "Wholesale & retail enquiry supported" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "retail",
    isIllustrative: true,
    wholesaleEnquiryAvailable: true,
    retailEnquiryAvailable: true,
    fabricNote: "Exact fabric blends, sizing runs, and availability confirmed on direct enquiry.",
    relatedSlugs: ["illustrative-mens-casual-collection", "illustrative-wholesale-mens-assortment"],
  },
  {
    kind: "fashion-product",
    slug: "illustrative-mens-casual-collection",
    divisionId: "fashion-wholesale",
    title: "Everyday Casual Menswear Line (Illustrative)",
    category: "Casual Wear",
    collection: "men",
    styleGroup: "Men's Clothing",
    shortDescription:
      "Illustrative catalogue item representing smart-casual shirts, polos, and relaxed weekend wear.",
    description:
      "Sample presentation entry for everyday men's apparel inquiries covering individual retail requests and retailer restocking discussions.",
    images: [
      { src: FASHION_IMG.main, alt: "Illustrative casual menswear placeholder", caption: "Illustrative preview only" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "retail",
    isIllustrative: true,
    wholesaleEnquiryAvailable: true,
    retailEnquiryAvailable: true,
    fabricNote: "Sizes, colours, and finishes verified directly during consultation.",
    relatedSlugs: ["illustrative-mens-formal-tailoring", "illustrative-mens-ethnic-kurtas"],
  },
  {
    kind: "fashion-product",
    slug: "illustrative-mens-ethnic-kurtas",
    divisionId: "fashion-wholesale",
    title: "Festive & Ethnic Menswear Range (Illustrative)",
    category: "Ethnic Wear",
    collection: "men",
    styleGroup: "Men's Clothing",
    shortDescription:
      "Illustrative preview for festive kurtas, traditional sets, and occasionwear enquiries.",
    description:
      "Demonstrates how seasonal festive and ethnic menswear categories are displayed for direct retail or boutique bulk enquiries without online checkout.",
    images: [
      { src: FASHION_IMG.main, alt: "Illustrative ethnic menswear placeholder", caption: "Illustrative preview only" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "retail",
    isIllustrative: true,
    wholesaleEnquiryAvailable: true,
    retailEnquiryAvailable: true,
    fabricNote: "Seasonal colours and embroidery options confirmed upon enquiry.",
    relatedSlugs: ["illustrative-womens-traditional-wear", "illustrative-mens-casual-collection"],
  },
  {
    kind: "fashion-product",
    slug: "illustrative-womens-western-wear",
    divisionId: "fashion-wholesale",
    title: "Contemporary Western Womenswear (Illustrative)",
    category: "Western Wear",
    collection: "women",
    styleGroup: "Women's Clothing",
    shortDescription:
      "Illustrative showcase for modern silhouettes, smart tops, dresses, and versatile separates.",
    description:
      "Clearly marked illustrative preview representing women's contemporary Western apparel options for retail browsing and boutique wholesale enquiries.",
    images: [
      { src: FASHION_IMG.women, alt: "Illustrative women's western wear placeholder", caption: "Illustrative preview only" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "retail",
    isIllustrative: true,
    wholesaleEnquiryAvailable: true,
    retailEnquiryAvailable: true,
    fabricNote: "Verified sizing and colours provided directly by our division team.",
    relatedSlugs: ["illustrative-womens-casual-edit", "illustrative-womens-traditional-wear"],
  },
  {
    kind: "fashion-product",
    slug: "illustrative-womens-traditional-wear",
    divisionId: "fashion-wholesale",
    title: "Traditional & Occasion Womenswear (Illustrative)",
    category: "Traditional Wear",
    collection: "women",
    styleGroup: "Women's Clothing",
    shortDescription:
      "Illustrative preview for elegant traditional and festive women's ensembles.",
    description:
      "Sample entry showing how traditional women's fashion collections are presented cleanly with direct enquiry routing and zero fabricated pricing.",
    images: [
      { src: FASHION_IMG.women, alt: "Illustrative women's traditional wear placeholder", caption: "Illustrative preview only" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "retail",
    isIllustrative: true,
    wholesaleEnquiryAvailable: true,
    retailEnquiryAvailable: true,
    fabricNote: "Patterns, weaves, and lengths confirmed directly during enquiry.",
    relatedSlugs: ["illustrative-mens-ethnic-kurtas", "illustrative-womens-western-wear"],
  },
  {
    kind: "fashion-product",
    slug: "illustrative-womens-casual-edit",
    divisionId: "fashion-wholesale",
    title: "Everyday Womenswear Essentials (Illustrative)",
    category: "Women's Clothing",
    collection: "women",
    styleGroup: "Women's Clothing",
    shortDescription:
      "Illustrative preview for comfortable daily apparel designed for effortless wear.",
    description:
      "Placeholder product card showing our clean catalogue-and-enquiry format for women's everyday fashion lines.",
    images: [
      { src: FASHION_IMG.women, alt: "Illustrative women's everyday apparel placeholder", caption: "Illustrative preview only" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "retail",
    isIllustrative: true,
    wholesaleEnquiryAvailable: true,
    retailEnquiryAvailable: true,
    fabricNote: "Availability and colourways shared on request.",
    relatedSlugs: ["illustrative-womens-western-wear", "illustrative-wholesale-womens-assortment"],
  },
  {
    kind: "fashion-product",
    slug: "illustrative-wholesale-mens-assortment",
    divisionId: "fashion-wholesale",
    title: "Wholesale Men's Assortment Pack (Illustrative)",
    category: "Wholesale Collections",
    collection: "men",
    styleGroup: "Wholesale",
    shortDescription:
      "Illustrative B2B wholesale entry tailored for boutiques, retailers, and regional storefronts.",
    description:
      "Demonstrates how wholesale buyers request curated men's apparel assortments via direct quotation. Minimum quantities and pricing are shared individually.",
    images: [
      { src: FASHION_IMG.wholesale, alt: "Illustrative wholesale menswear pack placeholder", caption: "B2B wholesale enquiry format" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "wholesale",
    isIllustrative: true,
    wholesaleEnquiryAvailable: true,
    retailEnquiryAvailable: false,
    fabricNote: "MOQ, assortment ratios, and wholesale pricing confirmed directly on enquiry.",
    relatedSlugs: ["illustrative-bulk-corporate-supply", "illustrative-wholesale-womens-assortment"],
  },
  {
    kind: "fashion-product",
    slug: "illustrative-wholesale-womens-assortment",
    divisionId: "fashion-wholesale",
    title: "Wholesale Women's Boutique Pack (Illustrative)",
    category: "Wholesale Collections",
    collection: "women",
    styleGroup: "Wholesale",
    shortDescription:
      "Illustrative B2B wholesale catalogue format designed for women's fashion retailers.",
    description:
      "Structured enquiry entry allowing boutique owners and resellers to request seasonal women's wholesale collections directly.",
    images: [
      { src: FASHION_IMG.wholesale, alt: "Illustrative wholesale women's pack placeholder", caption: "B2B wholesale enquiry format" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "wholesale",
    isIllustrative: true,
    wholesaleEnquiryAvailable: true,
    retailEnquiryAvailable: false,
    fabricNote: "Assortment ratios and lead times discussed directly with the wholesale team.",
    relatedSlugs: ["illustrative-wholesale-mens-assortment", "illustrative-bulk-corporate-supply"],
  },
  {
    kind: "fashion-product",
    slug: "illustrative-bulk-corporate-supply",
    divisionId: "fashion-wholesale",
    title: "Bulk Apparel & B2B Custom Supply (Illustrative)",
    category: "Bulk Apparel Supply",
    collection: "unisex",
    styleGroup: "B2B / Bulk",
    shortDescription:
      "Illustrative bulk order entry for organizations, events, and institutional apparel requirements.",
    description:
      "Enables businesses and event organizers to request custom volume quotes without carts, checkout, or unverified inventory claims.",
    images: [
      { src: FASHION_IMG.wholesale, alt: "Illustrative bulk apparel supply placeholder", caption: "Bulk order enquiry format" },
      { src: FASHION_IMG.main, alt: "Tailored corporate wear placeholder", caption: "Volume coordination" },
    ],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "bulk",
    isIllustrative: true,
    wholesaleEnquiryAvailable: true,
    retailEnquiryAvailable: false,
    fabricNote: "Fabric samples, sizing distribution, and delivery schedules finalized on quotation.",
    relatedSlugs: ["illustrative-wholesale-mens-assortment", "illustrative-mens-formal-tailoring"],
  },
] as const;
