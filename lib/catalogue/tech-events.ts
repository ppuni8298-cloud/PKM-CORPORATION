import type {
  CatalogueCategory,
  EventServiceRecord,
  TechServiceRecord,
} from "./types";

const TECH_IMG = {
  main: "/images/divisions/technologies-poster.svg",
  ui: "/images/divisions/gallery/tech-interface.svg",
  cloud: "/images/divisions/gallery/tech-cloud.svg",
};

export const TECH_CATEGORIES: readonly CatalogueCategory[] = [
  { id: "all", label: "All Services" },
  { id: "Website Development", label: "Website Development" },
  { id: "Web Application Development", label: "Web Applications" },
  { id: "Custom Software", label: "Custom Software" },
  { id: "Mobile Applications", label: "Mobile Apps" },
  { id: "UI/UX Design", label: "UI/UX Design" },
  { id: "E-commerce Development", label: "E-commerce (Enquiry-Only)" },
  { id: "Cloud Solutions", label: "Cloud Solutions" },
  { id: "Digital Transformation", label: "Digital Transformation" },
  { id: "Software Maintenance", label: "Maintenance" },
  { id: "Technology Consulting", label: "Consulting" },
] as const;

export const TECH_CATALOGUE: readonly TechServiceRecord[] = [
  {
    kind: "tech-service",
    slug: "website-development",
    divisionId: "technologies",
    title: "Website Development",
    category: "Website Development",
    shortDescription:
      "Responsive, accessible, SEO-ready corporate and multi-page websites engineered for speed and clarity.",
    description:
      "We design and build modern corporate websites, brand portals, and division showcases using maintainable React/Next.js architecture, clean semantic HTML, and balanced dark/light theming.",
    images: [
      { src: TECH_IMG.main, alt: "Website development architecture placeholder", caption: "Modular corporate website structure" },
      { src: TECH_IMG.ui, alt: "Responsive UI layout placeholder", caption: "Desktop, tablet, and mobile responsive grids" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "quotation",
    features: [
      "Mobile-first responsive layout architecture",
      "SEO metadata, Open Graph defaults, and semantic HTML",
      "Dark and light theme support where required",
      "Performance-focused asset and font loading",
    ],
    deliverables: [
      "Complete source codebase and build configuration",
      "Responsive pages and reusable component library",
      "Technical documentation and deployment checklist",
    ],
    suitableFor: ["Businesses & Corporates", "Startups", "Service Providers", "Multi-Division Brands"],
    developmentApproach: ["Discovery & Sitemap", "UI System & Prototype", "Frontend Build", "QA & Deployment Prep"],
    relatedSlugs: ["web-application-development", "ui-ux-design", "technology-consulting"],
  },
  {
    kind: "tech-service",
    slug: "web-application-development",
    divisionId: "technologies",
    title: "Web Application Development",
    category: "Web Application Development",
    shortDescription:
      "Interactive browser-based portals, dashboards, and customer-facing web platforms built with typed architecture.",
    description:
      "Structured full-stack web applications designed around clean API boundaries, role-aware navigation, responsive states, and future database integration readiness.",
    images: [
      { src: TECH_IMG.ui, alt: "Web application interface placeholder", caption: "Portal and dashboard interface direction" },
      { src: TECH_IMG.cloud, alt: "Application scalability placeholder", caption: "Typed modular architecture" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "quotation",
    features: [
      "Role-aware portal layout planning",
      "Validated interactive forms and stateful workflows",
      "Reusable design tokens and loading/empty/error states",
      "Clean API and Supabase-compatible boundaries",
    ],
    deliverables: [
      "Modular TypeScript application codebase",
      "Typed data models and validation layer",
      "Environment setup guide and QA summary",
    ],
    suitableFor: ["Operations Teams", "Growing Enterprises", "Customer Service Portals"],
    developmentApproach: ["Requirements Mapping", "Data & Route Design", "Iterative Build", "Verification"],
    relatedSlugs: ["custom-software", "cloud-solutions", "software-maintenance"],
  },
  {
    kind: "tech-service",
    slug: "custom-software-development",
    divisionId: "technologies",
    title: "Custom Software",
    category: "Custom Software",
    shortDescription:
      "Purpose-built business software aligned cleanly to internal processes, tracking, and reporting workflows.",
    description:
      "When off-the-shelf tools create friction, PKM Technologies plans custom software solutions mapped directly around your team's real workflows and governance needs.",
    images: [
      { src: TECH_IMG.cloud, alt: "Custom software architecture placeholder", caption: "Workflow-first system modeling" },
      { src: TECH_IMG.main, alt: "Software module blueprint placeholder", caption: "Maintainable modular structure" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "quotation",
    features: [
      "Workflow-driven functional scoping",
      "Clean separation between UI, logic, and data layers",
      "Maintainable TypeScript & modern web standards",
      "Role-permission and audit-ready design planning",
    ],
    deliverables: [
      "System architecture outline",
      "Scoped application modules",
      "Handover documentation",
    ],
    suitableFor: ["SMEs", "Multi-Branch Teams", "Distributors & Agencies"],
    developmentApproach: ["Process Audit", "Blueprint & Quotation", "Phased Engineering", "Review & Support"],
    relatedSlugs: ["web-application-development", "digital-transformation", "technology-consulting"],
  },
  {
    kind: "tech-service",
    slug: "mobile-application-development",
    divisionId: "technologies",
    title: "Mobile Applications",
    category: "Mobile Applications",
    shortDescription:
      "Clean mobile app planning and user-friendly interfaces built for responsive everyday engagement.",
    description:
      "Mobile application design and development support focused on intuitive navigation, clear typography, fast feedback states, and smooth API integration readiness.",
    images: [
      { src: TECH_IMG.ui, alt: "Mobile application layout placeholder", caption: "Touch-friendly mobile experience" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "quotation",
    features: [
      "Ergonomic touch navigation and readable hierarchy",
      "Offline-resilient UX state planning",
      "Cross-device layout validation",
      "API integration architecture",
    ],
    deliverables: [
      "Screen flow architecture",
      "Mobile application build (scoped per platform)",
      "Testing & release readiness notes",
    ],
    suitableFor: ["Customer-Facing Brands", "Field Operations", "Internal Staff Apps"],
    developmentApproach: ["Platform Scoping", "UX Wireframes", "Build & Device Testing", "Release Prep"],
    relatedSlugs: ["ui-ux-design", "web-application-development", "cloud-solutions"],
  },
  {
    kind: "tech-service",
    slug: "ui-ux-design",
    divisionId: "technologies",
    title: "UI/UX Design",
    category: "UI/UX Design",
    shortDescription:
      "Executive brand interfaces, reusable component libraries, accessibility planning, and dark/light design systems.",
    description:
      "We turn complex business offerings into crisp, legible, trustworthy user interfaces governed by centralized colour, typography, and spacing tokens.",
    images: [
      { src: TECH_IMG.ui, alt: "UI UX design tokens placeholder", caption: "Systematic component design" },
      { src: TECH_IMG.main, alt: "Design system showcase placeholder", caption: "Dual-theme accessibility" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "consultation",
    features: [
      "Centralized colour, type, and spacing tokens",
      "Accessible contrast and keyboard-first flows",
      "Light and dark theme architecture",
      "Consistent reusable component blueprints",
    ],
    deliverables: [
      "Design system token specification",
      "Page and component layouts",
      "Interaction and motion guidelines",
    ],
    suitableFor: ["Product Teams", "Rebranding Businesses", "Web Platforms"],
    developmentApproach: ["Brand Alignment", "Information Architecture", "Visual System", "Handoff Review"],
    relatedSlugs: ["website-development", "web-application-development", "mobile-application-development"],
  },
  {
    kind: "tech-service",
    slug: "ecommerce-development",
    divisionId: "technologies",
    title: "E-commerce Development",
    category: "E-commerce Development",
    shortDescription:
      "Enquiry-based digital catalogues and B2B/retail showcase platforms—strictly without online checkout or payment gateways.",
    description:
      "Ideal for wholesale, B2B, and high-touch businesses that prefer direct enquiries and custom quotations over automated shopping carts and online payment collection.",
    images: [
      { src: TECH_IMG.main, alt: "Enquiry catalogue platform placeholder", caption: "Catalogue and quotation architecture" },
      { src: TECH_IMG.ui, alt: "Filterable product listing placeholder", caption: "Search, filter, and detail views" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "quotation",
    features: [
      "Searchable, filterable product catalogues",
      "Rich detail pages with galleries and specs",
      "Pre-filled direct enquiry and quotation forms",
      "No shopping cart, checkout, or payment gateways",
    ],
    deliverables: [
      "Reusable catalogue template system",
      "Typed product/category data layer",
      "Enquiry & quotation workflow UI",
    ],
    suitableFor: ["Wholesalers", "B2B Suppliers", "Retail Showrooms", "Boutiques"],
    developmentApproach: ["Catalogue Modeling", "Browse & Filter UX", "Enquiry Wiring", "QA Validation"],
    relatedSlugs: ["website-development", "custom-software-development", "ui-ux-design"],
  },
  {
    kind: "tech-service",
    slug: "cloud-solutions",
    divisionId: "technologies",
    title: "Cloud Solutions",
    category: "Cloud Solutions",
    shortDescription:
      "Deployment architecture, environment hygiene, hosting setup readiness, and scalable backend planning.",
    description:
      "Structured guidance and setup preparation for modern cloud-hosted web applications, emphasizing clean environment separation, secret safety, and Vercel/Supabase compatibility.",
    images: [
      { src: TECH_IMG.cloud, alt: "Cloud infrastructure placeholder", caption: "Resilient cloud architecture direction" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "consultation",
    features: [
      "Environment variable and secret-boundary hygiene",
      "Preview, staging, and production planning",
      "Static asset optimization and CDN readiness",
      "Scalable architecture reviews",
    ],
    deliverables: [
      "Deployment readiness checklist",
      "Environment configuration templates",
      "Architecture notes and handover",
    ],
    suitableFor: ["Growing Web Platforms", "Enterprise IT Teams", "Multi-Site Organizations"],
    developmentApproach: ["Infrastructure Review", "Boundary Setup", "Dry-Run Build", "Monitoring Plan"],
    relatedSlugs: ["web-application-development", "software-maintenance", "technology-consulting"],
  },
  {
    kind: "tech-service",
    slug: "digital-transformation",
    divisionId: "technologies",
    title: "Digital Transformation",
    category: "Digital Transformation",
    shortDescription:
      "Practical roadmaps helping businesses modernize customer enquiries, catalogues, and internal coordination.",
    description:
      "Step-by-step modernization without disruptive overhauls—aligning websites, digital forms, structured data, and internal workflows to clear operational priorities.",
    images: [
      { src: TECH_IMG.main, alt: "Digital transformation roadmap placeholder", caption: "Phased modernization strategy" },
      { src: TECH_IMG.cloud, alt: "Connected workflow architecture placeholder", caption: "Unified digital touchpoints" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "consultation",
    features: [
      "Phased implementation planning",
      "Legacy process digitization strategy",
      "Unified brand and portal consolidation",
      "Practical, budget-conscious prioritization",
    ],
    deliverables: [
      "Current-state review summary",
      "Phased digital roadmap",
      "Recommended architecture plan",
    ],
    suitableFor: ["Traditional Businesses", "Multi-Division Companies", "Growing Organizations"],
    developmentApproach: ["Process Review", "Roadmap Prioritization", "Phased Rollout", "Adoption Support"],
    relatedSlugs: ["custom-software-development", "technology-consulting", "website-development"],
  },
  {
    kind: "tech-service",
    slug: "software-maintenance",
    divisionId: "technologies",
    title: "Software Maintenance",
    category: "Software Maintenance",
    shortDescription:
      "Ongoing updates, dependency hygiene, bug resolution, and performance tuning for existing web platforms.",
    description:
      "Keep critical digital systems reliable after launch with structured maintenance checks, accessibility fixes, content updates, and compatibility upgrades.",
    images: [
      { src: TECH_IMG.cloud, alt: "Software maintenance monitoring placeholder", caption: "Structured reliability upkeep" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "quotation",
    features: [
      "TypeScript, ESLint, and build-health checks",
      "Dependency security and compatibility upkeep",
      "Bug diagnosis and targeted fixes",
      "Performance and UI polish updates",
    ],
    deliverables: [
      "Maintenance scope agreement",
      "Scheduled health review notes",
      "Documented code updates",
    ],
    suitableFor: ["Existing Web Apps", "Corporate Websites", "Internal Portals"],
    developmentApproach: ["Codebase Baseline", "Issue Triage", "Targeted Updates", "Verification"],
    relatedSlugs: ["web-application-development", "cloud-solutions", "technology-consulting"],
  },
  {
    kind: "tech-service",
    slug: "technology-consulting",
    divisionId: "technologies",
    title: "Technology Consulting",
    category: "Technology Consulting",
    shortDescription:
      "Objective architecture advice, platform evaluation, and technical scoping before committing to a build.",
    description:
      "Clear, jargon-free guidance helping founders and managers pick realistic stacks, structure project phases, and avoid costly rework.",
    images: [
      { src: TECH_IMG.ui, alt: "Technology consulting strategy placeholder", caption: "Clear scoping before execution" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "consultation",
    features: [
      "Stack and vendor evaluation guidance",
      "Phased scope and risk breakdown",
      "Security and data-boundary reviews",
      "Actionable technical documentation",
    ],
    deliverables: [
      "Consultation brief & recommendations",
      "Phased execution plan",
      "Technical risk checklist",
    ],
    suitableFor: ["Founders", "Business Owners", "Operations Leaders"],
    developmentApproach: ["Requirement Briefing", "Options Analysis", "Recommendation Review", "Next-Step Plan"],
    relatedSlugs: ["digital-transformation", "custom-software-development", "website-development"],
  },
] as const;

const EVENTS_IMG = {
  main: "/images/divisions/events-poster.svg",
  stage: "/images/divisions/gallery/events-stage.svg",
  gala: "/images/divisions/gallery/events-gala.svg",
};

export const EVENT_CATEGORIES: readonly CatalogueCategory[] = [
  { id: "all", label: "All Events" },
  { id: "Corporate Events", label: "Corporate" },
  { id: "Weddings", label: "Weddings" },
  { id: "Conferences", label: "Conferences" },
  { id: "Seminars", label: "Seminars" },
  { id: "Product Launches", label: "Product Launches" },
  { id: "Birthday Celebrations", label: "Birthdays" },
  { id: "Private Parties", label: "Private Parties" },
  { id: "College Events", label: "College Events" },
  { id: "Exhibitions", label: "Exhibitions" },
  { id: "Stage and Venue Management", label: "Stage & Venue" },
] as const;

export const EVENTS_CATALOGUE: readonly EventServiceRecord[] = [
  {
    kind: "event-service",
    slug: "corporate-events",
    divisionId: "events",
    title: "Corporate Events",
    category: "Corporate Events",
    shortDescription:
      "Structured planning and calm on-site coordination for leadership summits, town halls, and company milestones.",
    description:
      "PKM Events supports corporate hosts with disciplined schedules, venue readiness, guest movement, and coordinated vendor alignment aligned to brand professionalism.",
    images: [
      { src: EVENTS_IMG.stage, alt: "Corporate event stage placeholder", caption: "Executive stage direction" },
      { src: EVENTS_IMG.main, alt: "Corporate event lighting placeholder", caption: "Refined event lighting mood" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "event-planning",
    planningCapabilities: ["Run-of-show scheduling", "Venue & seating coordination", "Registration flow planning", "Vendor timeline alignment"],
    arrangements: ["Executive stage setup", "Audio-visual coordination", "Hospitality integration with PKM Catering"],
    highlights: ["Single point of contact", "Clear pre-event checklist", "Calm on-site execution"],
    suitableEventTypes: ["Annual Days", "Leadership Offsites", "Client Appreciations", "Town Halls"],
    customisationNote: "Every event schedule and quotation is tailored directly to guest count, venue, and duration.",
    relatedSlugs: ["conferences", "product-launches", "stage-and-venue-management"],
  },
  {
    kind: "event-service",
    slug: "weddings",
    divisionId: "events",
    title: "Weddings",
    category: "Weddings",
    shortDescription:
      "Thoughtful coordination across ceremonial schedules, decor direction, guest flow, and family milestone celebrations.",
    description:
      "From intimate ceremonies to multi-event celebrations, PKM Events helps coordinate timelines, venue transitions, and vendor roles so families stay present.",
    images: [
      { src: EVENTS_IMG.gala, alt: "Wedding celebration lighting placeholder", caption: "Warm gold celebration ambiance" },
      { src: EVENTS_IMG.main, alt: "Ceremony ambiance placeholder", caption: "Structured venue composition" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "event-planning",
    planningCapabilities: ["Multi-day schedule planning", "Decor & theme coordination", "Guest arrival flow", "Family point-of-contact support"],
    arrangements: ["Stage & mandap/backdrop coordination", "Lighting & audio alignment", "Optional pairing with PKM Catering"],
    highlights: ["Respectful attention to traditions", "Organized vendor handoffs", "Composed event-day management"],
    suitableEventTypes: ["Engagements", "Weddings", "Receptions", "Anniversary Galas"],
    customisationNote: "Arrangements are customized based on traditions, venues, and family preferences during consultation.",
    relatedSlugs: ["private-parties", "stage-and-venue-management", "birthday-celebrations"],
  },
  {
    kind: "event-service",
    slug: "conferences",
    divisionId: "events",
    title: "Conferences",
    category: "Conferences",
    shortDescription:
      "End-to-end auditorium pacing, speaker coordination, delegate flow, and technical AV alignment.",
    description:
      "Professional conference management focused on punctuality, clear signage, smooth session handovers, and reliable audio-visual coordination.",
    images: [
      { src: EVENTS_IMG.stage, alt: "Conference hall setup placeholder", caption: "Structured speaker & seating plan" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "event-planning",
    planningCapabilities: ["Agenda & session pacing", "Speaker transition cues", "Check-in desk layout", "Breakout room coordination"],
    arrangements: ["Podium, mics & projection setup", "Delegate seating maps", "Refreshment timing coordination"],
    highlights: ["Punctual execution", "Clear delegate navigation", "Dedicated technical checks"],
    suitableEventTypes: ["Industry Summits", "Annual Conferences", "Symposiums"],
    customisationNote: "Quotations reflect session duration, AV scope, and venue capacity.",
    relatedSlugs: ["seminars", "corporate-events", "exhibitions"],
  },
  {
    kind: "event-service",
    slug: "seminars",
    divisionId: "events",
    title: "Seminars",
    category: "Seminars",
    shortDescription:
      "Focused venue setup and schedule support for workshops, executive briefings, and knowledge sessions.",
    description:
      "Streamlined planning for smaller and mid-sized educational or corporate seminars prioritizing acoustic clarity, comfort, and seamless timing.",
    images: [
      { src: EVENTS_IMG.main, alt: "Seminar room ambiance placeholder", caption: "Clean presentation atmosphere" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "event-planning",
    planningCapabilities: ["Room configuration planning", "AV readiness checks", "Attendee welcome flow"],
    arrangements: ["Classroom or theater seating", "Presentation screen coordination", "Tea/meal break coordination"],
    highlights: ["Minimal friction", "Clear acoustic readiness", "Prompt venue turnaround"],
    suitableEventTypes: ["Workshops", "Training Programs", "Business Briefings"],
    customisationNote: "Tailored for half-day, full-day, or multi-session schedules.",
    relatedSlugs: ["conferences", "college-events", "corporate-events"],
  },
  {
    kind: "event-service",
    slug: "product-launches",
    divisionId: "events",
    title: "Product Launches",
    category: "Product Launches",
    shortDescription:
      "Impactful unveiling concepts, stage pacing, lighting cues, and curated guest hospitality.",
    description:
      "Designed to give new products, services, or brands a disciplined, memorable introduction with cohesive presentation and smooth media/guest coordination.",
    images: [
      { src: EVENTS_IMG.main, alt: "Product launch spotlight placeholder", caption: "High-contrast reveal lighting" },
      { src: EVENTS_IMG.stage, alt: "Product launch stage placeholder", caption: "Coordinated reveal sequence" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "event-planning",
    planningCapabilities: ["Reveal choreography", "Lighting & audio cue sheet", "Guest arrival experience", "Brand display layout"],
    arrangements: ["Centerpiece stage design", "Demo zone coordination", "Optional web/digital tie-in via PKM Technologies"],
    highlights: ["On-brand visual discipline", "Synchronized cue timing", "Memorable guest experience"],
    suitableEventTypes: ["Brand Unveils", "Store Openings", "Service Launches"],
    customisationNote: "Production scope is aligned directly with launch objectives and venue rules.",
    relatedSlugs: ["corporate-events", "exhibitions", "stage-and-venue-management"],
  },
  {
    kind: "event-service",
    slug: "birthday-celebrations",
    divisionId: "events",
    title: "Birthday Celebrations",
    category: "Birthday Celebrations",
    shortDescription:
      "Warm, well-organized milestone birthday setups tailored to family themes and guest comfort.",
    description:
      "Coordinated planning for kids', milestone, and family birthday gatherings with thoughtful decor direction, pacing, and seamless venue coordination.",
    images: [
      { src: EVENTS_IMG.gala, alt: "Birthday celebration decor placeholder", caption: "Warm celebratory lighting" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "event-planning",
    planningCapabilities: ["Theme & layout consultation", "Activity/program timing", "Guest seating comfort"],
    arrangements: ["Backdrop & lighting coordination", "Music/emcee scheduling", "Optional catering integration"],
    highlights: ["Stress-free hosting", "Age-appropriate flow", "Clean setup and wrap-up"],
    suitableEventTypes: ["First Birthdays", "Milestone Birthdays", "Surprise Parties"],
    customisationNote: "Scope adapts to indoor halls, homes, or outdoor lawns.",
    relatedSlugs: ["private-parties", "weddings", "stage-and-venue-management"],
  },
  {
    kind: "event-service",
    slug: "private-parties",
    divisionId: "events",
    title: "Private Parties",
    category: "Private Parties",
    shortDescription:
      "Composed coordination for anniversaries, family get-togethers, and intimate evening receptions.",
    description:
      "Discrete, attentive event management ensuring ambiance, timing, hospitality, and guest comfort align seamlessly.",
    images: [
      { src: EVENTS_IMG.gala, alt: "Private party ambiance placeholder", caption: "Refined evening setting" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "event-planning",
    planningCapabilities: ["Venue styling coordination", "Evening schedule pacing", "Vendor supervision"],
    arrangements: ["Ambient lighting setups", "Dining area layout", "Entertainment timing"],
    highlights: ["Personal attention", "Polished visual tone", "Smooth guest flow"],
    suitableEventTypes: ["Anniversaries", "Cocktail Evenings", "Reunions"],
    customisationNote: "Planned around guest profile, privacy expectations, and venue guidelines.",
    relatedSlugs: ["birthday-celebrations", "weddings", "stage-and-venue-management"],
  },
  {
    kind: "event-service",
    slug: "college-events",
    divisionId: "events",
    title: "College Events",
    category: "College Events",
    shortDescription:
      "Structured campus festivals, cultural days, symposiums, and institutional convocations.",
    description:
      "Safe, well-coordinated event execution built for student bodies, faculty coordinators, and educational institutions.",
    images: [
      { src: EVENTS_IMG.stage, alt: "College stage event placeholder", caption: "Campus auditorium production" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "event-planning",
    planningCapabilities: ["Multi-track schedule control", "Stage & crowd flow planning", "Institutional protocol alignment"],
    arrangements: ["Stage/AV coordination", "Registration & help desks", "Backstage timing"],
    highlights: ["Safety-conscious flow", "Clear faculty alignment", "Organized multi-day pacing"],
    suitableEventTypes: ["Cultural Fests", "Tech Symposiums", "Convocations", "Annual Days"],
    customisationNote: "Tailored to institutional guidelines and campus venue rules.",
    relatedSlugs: ["seminars", "conferences", "exhibitions"],
  },
  {
    kind: "event-service",
    slug: "exhibitions",
    divisionId: "events",
    title: "Exhibitions",
    category: "Exhibitions",
    shortDescription:
      "Floor-plan coordination, exhibitor logistics, visitor circulation, and stall readiness.",
    description:
      "Structured support for trade shows, product showcases, and curated exhibitions prioritizing orderly aisles and clear visual presentation.",
    images: [
      { src: EVENTS_IMG.main, alt: "Exhibition floor planning placeholder", caption: "Orderly showcase circulation" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "event-planning",
    planningCapabilities: ["Floor layout framing", "Exhibitor move-in schedules", "Visitor signage planning"],
    arrangements: ["Booth & fascia coordination", "Common-area lighting", "Help-desk staffing flow"],
    highlights: ["Organized setup windows", "Clear visitor orientation", "Coordinated dismantle"],
    suitableEventTypes: ["Trade Expos", "Industry Showcases", "Pop-Up Markets"],
    customisationNote: "Scoped according to floor area, booth count, and exhibition days.",
    relatedSlugs: ["product-launches", "conferences", "stage-and-venue-management"],
  },
  {
    kind: "event-service",
    slug: "stage-and-venue-management",
    divisionId: "events",
    title: "Stage and Venue Management",
    category: "Stage and Venue Management",
    shortDescription:
      "Technical layout planning, stage architecture, lighting alignment, and calm on-site venue supervision.",
    description:
      "Dedicated stage and venue oversight keeping sightlines clean, entry/exit routes clear, and technical transitions synchronized.",
    images: [
      { src: EVENTS_IMG.stage, alt: "Stage management blueprint placeholder", caption: "Clean sightlines and technical cues" },
    ],
    listingStatus: "enquiry-only",
    verificationStatus: "not-applicable",
    defaultEnquiryIntent: "event-planning",
    planningCapabilities: ["Venue suitability review", "Stage & seating blueprints", "Cue sheet coordination"],
    arrangements: ["Backstage holding flow", "AV & lighting vendor check", "Safety & access clearance"],
    highlights: ["Disciplined technical checks", "Clear crowd movement", "Orderly handover"],
    suitableEventTypes: ["Corporate Galas", "Weddings", "Concerts & Cultural Shows"],
    customisationNote: "Adapted directly to indoor banquet halls, auditoriums, or open-air grounds.",
    relatedSlugs: ["corporate-events", "weddings", "product-launches"],
  },
] as const;
