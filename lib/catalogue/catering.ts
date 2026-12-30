import type {
  CatalogueCategory,
  CateringMenuItemRecord,
  CateringServiceRecord,
} from "./types";

const CATER_IMG = {
  main: "/images/divisions/catering-poster.svg",
  banquet: "/images/divisions/gallery/catering-banquet.svg",
  dining: "/images/divisions/gallery/catering-dining.svg",
};

export const CATERING_CATEGORIES: readonly CatalogueCategory[] = [
  { id: "all", label: "All Services" },
  { id: "Wedding Catering", label: "Wedding Catering" },
  { id: "Corporate Catering", label: "Corporate Catering" },
  { id: "Birthday Catering", label: "Birthday Catering" },
  { id: "Party Catering", label: "Party Catering" },
  { id: "Institutional Catering", label: "Institutional" },
  { id: "Traditional Indian Cuisine", label: "Traditional Indian" },
  { id: "Buffet Services", label: "Buffet Services" },
  { id: "Customised Menus", label: "Customised Menus" },
  { id: "Bulk Catering", label: "Bulk Catering" },
] as const;

export const CATERING_CUISINES: readonly string[] = [
  "all",
  "South Indian Traditional",
  "North Indian Classic",
  "Indo-Fusion & Snacks",
  "Desserts & Beverages",
] as const;

export const CATERING_SERVICES_CATALOGUE: readonly CateringServiceRecord[] = [
  {
    kind: "catering-service",
    slug: "wedding-catering",
    divisionId: "catering",
    title: "Wedding Catering",
    category: "Wedding Catering",
    shortDescription:
      "Multi-session hospitality dining coordinated thoughtfully for ceremonies, receptions, and family feasts.",
    description:
      "Tailored banquet and traditional dining arrangements shaped around regional preferences, guest count, and ceremony schedules—without fixed unverified packages.",
    images: [
      { src: CATER_IMG.main, alt: "Wedding catering banquet placeholder", caption: "Warm banquet hospitality styling" },
      { src: CATER_IMG.banquet, alt: "Traditional dining spread placeholder", caption: "Orderly multi-course service" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "custom-menu",
    highlights: ["Multi-session scheduling", "Custom dietary planning", "Coordinated banquet service"],
    serviceFormats: ["Traditional Seated", "Buffet Layout", "Live Counter Coordination"],
    suitableFor: ["Weddings", "Engagements", "Receptions"],
    customisationNote: "Exact dishes, serving styles, and quotations are finalized directly during consultation.",
    relatedSlugs: ["traditional-indian-cuisine", "buffet-services", "customised-menus"],
  },
  {
    kind: "catering-service",
    slug: "corporate-catering",
    divisionId: "catering",
    title: "Corporate Catering",
    category: "Corporate Catering",
    shortDescription:
      "Timely, neatly presented dining service for conferences, board meetings, client receptions, and office milestones.",
    description:
      "Structured hospitality designed to blend seamlessly into professional schedules with balanced options and clean turnaround.",
    images: [
      { src: CATER_IMG.dining, alt: "Corporate catering setup placeholder", caption: "Organized executive buffet flow" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "quotation",
    highlights: ["Punctual delivery windows", "Neat executive presentation", "Balanced menu curation"],
    serviceFormats: ["Executive Buffet", "Working Lunch Boxes", "Tea & Refreshment Breaks"],
    suitableFor: ["Conferences", "Team Lunches", "Client Receptions"],
    customisationNote: "Tailored for single-day briefings or multi-day corporate calendars.",
    relatedSlugs: ["buffet-services", "institutional-catering", "bulk-catering"],
  },
  {
    kind: "catering-service",
    slug: "birthday-catering",
    divisionId: "catering",
    title: "Birthday Catering",
    category: "Birthday Catering",
    shortDescription:
      "Flexible, crowd-friendly dining spreads suited for family and milestone birthday gatherings.",
    description:
      "Thoughtfully balanced starter, main course, and dessert coordination tailored to guest age groups and venue type.",
    images: [
      { src: CATER_IMG.banquet, alt: "Birthday catering placeholder", caption: "Warm family hospitality" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "custom-menu",
    highlights: ["Guest-friendly options", "Flexible timing", "Neat setup & cleanup coordination"],
    serviceFormats: ["Buffet Service", "Snack & Dessert Counters", "Family Table Service"],
    suitableFor: ["Kids Birthdays", "Milestone Birthdays", "Home Gatherings"],
    customisationNote: "Menus are finalized around guest preferences and dietary requests.",
    relatedSlugs: ["party-catering", "customised-menus", "buffet-services"],
  },
  {
    kind: "catering-service",
    slug: "party-catering",
    divisionId: "catering",
    title: "Party Catering",
    category: "Party Catering",
    shortDescription:
      "Curated appetizers, mains, and desserts for private evenings, anniversaries, and social celebrations.",
    description:
      "Calm, courteous hospitality coordination keeping guests comfortable and serving lines orderly throughout the gathering.",
    images: [
      { src: CATER_IMG.main, alt: "Party catering service placeholder", caption: "Evening social hosting" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "custom-menu",
    highlights: ["Balanced starter-to-dessert flow", "Adaptable venue layouts", "Attentive replenishment"],
    serviceFormats: ["Passed Snacks & Buffet", "Compact Social Spread", "Themed Custom Counters"],
    suitableFor: ["Anniversaries", "Reunions", "Housewarmings"],
    customisationNote: "No fixed online pricing; quotes depend on menu scope and guest count.",
    relatedSlugs: ["birthday-catering", "customised-menus", "traditional-indian-cuisine"],
  },
  {
    kind: "catering-service",
    slug: "institutional-catering",
    divisionId: "catering",
    title: "Institutional Catering",
    category: "Institutional Catering",
    shortDescription:
      "Dependable scheduled meal service for colleges, organizations, workshops, and large community programs.",
    description:
      "Focused on consistent portion planning, timely serving turnover, and orderly dining room coordination.",
    images: [
      { src: CATER_IMG.dining, alt: "Institutional catering placeholder", caption: "Structured volume dining" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "bulk",
    highlights: ["Volume meal planning", "Scheduled serving slots", "Consistent coordination"],
    serviceFormats: ["Batch Buffet", "Pre-Packed Meal Trays", "Multi-Session Support"],
    suitableFor: ["Colleges & Campuses", "Training Programs", "Community Events"],
    customisationNote: "Requirements are scoped directly around daily headcounts and duration.",
    relatedSlugs: ["bulk-catering", "corporate-catering", "buffet-services"],
  },
  {
    kind: "catering-service",
    slug: "traditional-indian-cuisine",
    divisionId: "catering",
    title: "Traditional Indian Cuisine",
    category: "Traditional Indian Cuisine",
    shortDescription:
      "Classic regional and multi-course Indian dining traditions curated around authenticity and guest comfort.",
    description:
      "Menu consultation spanning South Indian and North Indian classics—with spice balance and dish selections tailored directly to your occasion.",
    images: [
      { src: CATER_IMG.banquet, alt: "Traditional Indian cuisine placeholder", caption: "Classic regional dining direction" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "custom-menu",
    highlights: ["Regional menu customization", "Spice-level balancing", "Traditional serving styles"],
    serviceFormats: ["Traditional Banana-Leaf Style (on request)", "Classic Indian Buffet", "Multi-Course Service"],
    suitableFor: ["Weddings", "Festive Functions", "Family Ceremonies"],
    customisationNote: "Specific dish availability is confirmed during menu consultation.",
    relatedSlugs: ["wedding-catering", "customised-menus", "buffet-services"],
  },
  {
    kind: "catering-service",
    slug: "buffet-services",
    divisionId: "catering",
    title: "Buffet Services",
    category: "Buffet Services",
    shortDescription:
      "Orderly buffet layouts designed for clear circulation, warm presentation, and attentive replenishment.",
    description:
      "Thoughtful arrangement of starter, main, accompaniment, and dessert stations reducing queue congestion at mid-to-large events.",
    images: [
      { src: CATER_IMG.dining, alt: "Buffet setup placeholder", caption: "Clean dual-side buffet circulation" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "quotation",
    highlights: ["Smooth guest circulation", "Organized chafing presentation", "Timely replenishment"],
    serviceFormats: ["Single-Line Buffet", "Island Station Setup", "Dual-Side Large Event Buffet"],
    suitableFor: ["Corporate Functions", "Weddings", "Banquets"],
    customisationNote: "Counter count and service staff are scaled to venue space and headcount.",
    relatedSlugs: ["corporate-catering", "wedding-catering", "party-catering"],
  },
  {
    kind: "catering-service",
    slug: "customised-menus",
    divisionId: "catering",
    title: "Customised Menus",
    category: "Customised Menus",
    shortDescription:
      "Collaborative menu design tailored around guest profiles, cuisine preferences, and dietary considerations.",
    description:
      "Rather than rigid pre-priced packages, PKM Catering works directly with hosts to assemble a balanced menu suited to the occasion.",
    images: [
      { src: CATER_IMG.main, alt: "Custom menu planning placeholder", caption: "Direct menu consultation" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "custom-menu",
    highlights: ["Vegetarian & mixed flexibility", "Dietary preference discussions", "Direct host review"],
    serviceFormats: ["Custom Buffet Plan", "Curated Tasting Discussion", "Event-Specific Pairing"],
    suitableFor: ["Custom Celebrations", "Executive Dining", "Cultural Gatherings"],
    customisationNote: "Exact dietary compliance and allergen handling are confirmed directly prior to booking.",
    relatedSlugs: ["wedding-catering", "traditional-indian-cuisine", "party-catering"],
  },
  {
    kind: "catering-service",
    slug: "bulk-catering",
    divisionId: "catering",
    title: "Bulk Catering",
    category: "Bulk Catering",
    shortDescription:
      "Planned high-quantity food orders coordinated for organizations, teams, and community occasions.",
    description:
      "Organized bulk preparation and scheduled dispatch inquiries for occasions needing reliable volume food fulfillment.",
    images: [
      { src: CATER_IMG.dining, alt: "Bulk catering placeholder", caption: "Structured volume preparation" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "bulk",
    highlights: ["Volume-aligned preparation", "Scheduled dispatch coordination", "Custom packaging requests"],
    serviceFormats: ["Bulk Containers", "Individual Packed Boxes", "Drop-off Coordination"],
    suitableFor: ["Corporate Teams", "Community Gatherings", "Institutional Programs"],
    customisationNote: "Minimum order quantities and lead times are confirmed directly on enquiry.",
    relatedSlugs: ["institutional-catering", "corporate-catering", "customised-menus"],
  },
] as const;

/**
 * Clearly marked illustrative menu concept examples (NOT confirmed menus or prices).
 */
export const CATERING_MENU_PREVIEW: readonly CateringMenuItemRecord[] = [
  {
    kind: "catering-menu-item",
    slug: "menu-traditional-south-indian-feast",
    divisionId: "catering",
    title: "Traditional South Indian Festive Spread",
    category: "Traditional Indian Cuisine",
    cuisine: "South Indian Traditional",
    dietary: "veg",
    courseType: "Full Course Concept",
    shortDescription:
      "Illustrative example concept showcasing classic regional South Indian accompaniments, mains, and traditional sweets.",
    description:
      "An illustrative sample menu concept demonstrating how a vegetarian South Indian festive spread can be structured for ceremonies and family occasions. Final items are confirmed directly during enquiry.",
    images: [{ src: CATER_IMG.banquet, alt: "Illustrative South Indian spread placeholder", caption: "Illustrative concept only" }],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "custom-menu",
    isIllustrative: true,
    customisationNote: "Illustrative only—final dishes, seasonal items, and pricing are confirmed on direct enquiry.",
    relatedSlugs: ["menu-breakfast-tiffin-selection", "traditional-indian-cuisine"],
  },
  {
    kind: "catering-menu-item",
    slug: "menu-breakfast-tiffin-selection",
    divisionId: "catering",
    title: "Morning Tiffin & Filter Coffee Counter",
    category: "Corporate Catering",
    cuisine: "South Indian Traditional",
    dietary: "veg",
    courseType: "Breakfast Concept",
    shortDescription:
      "Illustrative breakfast concept suited for morning seminars, weddings, and corporate workshops.",
    description:
      "A sample morning hospitality format combining classic steamed/savory breakfast selections with hot beverages. Availability and quantities are confirmed directly.",
    images: [{ src: CATER_IMG.dining, alt: "Illustrative breakfast counter placeholder", caption: "Illustrative concept only" }],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "custom-menu",
    isIllustrative: true,
    customisationNote: "Illustrative example only—not a confirmed menu or fixed package.",
    relatedSlugs: ["menu-traditional-south-indian-feast", "corporate-catering"],
  },
  {
    kind: "catering-menu-item",
    slug: "menu-north-indian-banquet-veg",
    divisionId: "catering",
    title: "Classic North Indian Vegetarian Banquet",
    category: "Wedding Catering",
    cuisine: "North Indian Classic",
    dietary: "veg",
    courseType: "Main Course Concept",
    shortDescription:
      "Illustrative vegetarian buffet direction featuring paneer/seasonal gravies, breads, rice, and accompaniments.",
    description:
      "Demonstrates a customizable North Indian vegetarian buffet structure adaptable for weddings, corporate dinners, and private celebrations.",
    images: [{ src: CATER_IMG.main, alt: "Illustrative North Indian banquet placeholder", caption: "Illustrative concept only" }],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "custom-menu",
    isIllustrative: true,
    customisationNote: "Illustrative only—final selections and spice levels are customized during planning.",
    relatedSlugs: ["menu-royal-biryani-and-kebabs", "buffet-services"],
  },
  {
    kind: "catering-menu-item",
    slug: "menu-royal-biryani-and-kebabs",
    divisionId: "catering",
    title: "Celebration Biryani & Grilled Starters",
    category: "Party Catering",
    cuisine: "North Indian Classic",
    dietary: "non-veg",
    courseType: "Main & Starter Concept",
    shortDescription:
      "Illustrative non-vegetarian banquet concept pairing aromatic rice preparations with grilled starter platters.",
    description:
      "Sample catering concept for receptions and celebratory dinners requesting non-vegetarian options alongside vegetarian accompaniments.",
    images: [{ src: CATER_IMG.banquet, alt: "Illustrative biryani concept placeholder", caption: "Illustrative concept only" }],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "custom-menu",
    isIllustrative: true,
    customisationNote: "Illustrative example only—actual availability confirmed directly on enquiry.",
    relatedSlugs: ["menu-north-indian-banquet-veg", "party-catering"],
  },
  {
    kind: "catering-menu-item",
    slug: "menu-corporate-executive-box",
    divisionId: "catering",
    title: "Executive Working Lunch Assortment",
    category: "Bulk Catering",
    cuisine: "Indo-Fusion & Snacks",
    dietary: "customizable",
    courseType: "Meal Box Concept",
    shortDescription:
      "Illustrative structured meal format designed for office meetings, training sessions, and team events.",
    description:
      "Demonstrates how balanced corporate meal trays or boxed lunches can be customized for vegetarian or mixed preferences.",
    images: [{ src: CATER_IMG.dining, alt: "Illustrative corporate lunch box placeholder", caption: "Illustrative concept only" }],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "bulk",
    isIllustrative: true,
    customisationNote: "Illustrative only—portion details and pricing confirmed on direct quotation.",
    relatedSlugs: ["corporate-catering", "bulk-catering"],
  },
  {
    kind: "catering-menu-item",
    slug: "menu-signature-dessert-table",
    divisionId: "catering",
    title: "Traditional Sweets & Modern Dessert Bar",
    category: "Customised Menus",
    cuisine: "Desserts & Beverages",
    dietary: "veg",
    courseType: "Dessert Concept",
    shortDescription:
      "Illustrative dessert station concept combining classic Indian sweets with lighter contemporary treats.",
    description:
      "A sample presentation layout showing how sweet counters and warm beverages can conclude weddings, galas, or corporate evenings.",
    images: [{ src: CATER_IMG.main, alt: "Illustrative dessert table placeholder", caption: "Illustrative concept only" }],
    listingStatus: "illustrative",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "custom-menu",
    isIllustrative: true,
    customisationNote: "Illustrative concept only—final selections arranged during menu consultation.",
    relatedSlugs: ["customised-menus", "wedding-catering"],
  },
] as const;
