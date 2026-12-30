import type { DivisionId } from "./brand";

export interface DivisionServiceItem {
  title: string;
  description: string;
  tag?: string;
}

export interface DivisionFeatureCard {
  title: string;
  description: string;
  eyebrow?: string;
  points?: readonly string[];
}

export interface DivisionGalleryItem {
  title: string;
  caption: string;
  imagePath: string;
  alt: string;
}

export interface DivisionProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface DivisionNotice {
  title: string;
  body: string;
  tone: "info" | "warning";
}

export interface DivisionPageContent {
  id: DivisionId;
  route: string;
  accentLabel: string;
  heroGlowCss: string;
  seoTitle: string;
  seoDescription: string;
  keywords: readonly string[];
  heroEyebrow: string;
  heroHeadline: string;
  heroHighlight: string;
  heroDescription: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  introEyebrow: string;
  introHeading: string;
  introBody: readonly string[];
  servicesEyebrow: string;
  servicesHeading: string;
  servicesDescription: string;
  services: readonly DivisionServiceItem[];
  featureSectionEyebrow: string;
  featureSectionHeading: string;
  featureSectionDescription: string;
  features: readonly DivisionFeatureCard[];
  secondaryFeatureBand?: {
    eyebrow: string;
    heading: string;
    description: string;
    items: readonly DivisionFeatureCard[];
  };
  galleryEyebrow: string;
  galleryHeading: string;
  galleryDescription: string;
  gallery: readonly DivisionGalleryItem[];
  processEyebrow: string;
  processHeading: string;
  processDescription: string;
  process: readonly DivisionProcessStep[];
  whyHeading: string;
  whyDescription: string;
  whyPoints: readonly { title: string; description: string }[];
  notice?: DivisionNotice;
  enquiryHeading: string;
  enquiryDescription: string;
  enquiryMessagePlaceholder: string;
  relatedDivisions: readonly DivisionId[];
}

export const DIVISION_PAGES: Record<DivisionId, DivisionPageContent> = {
  technologies: {
    id: "technologies",
    route: "/divisions/technologies",
    accentLabel: "Royal Blue / Cyan",
    heroGlowCss:
      "radial-gradient(circle at 76% 24%, rgba(34,211,238,0.24), transparent 46%), radial-gradient(circle at 20% 80%, rgba(36,107,253,0.24), transparent 48%)",
    seoTitle: "PKM Technologies — Digital & Software Solutions",
    seoDescription:
      "Website development, web applications, custom software, mobile apps, UI/UX design, cloud solutions, and technology consulting by PKM Technologies, a division of PKM CORPORATIONS.",
    keywords: [
      "PKM Technologies",
      "website development",
      "custom software development",
      "UI UX design",
      "cloud solutions",
      "Bengaluru technology solutions",
    ],
    heroEyebrow: "PKM Technologies • Digital Solutions",
    heroHeadline: "Engineering Scalable Digital Foundations for",
    heroHighlight: "Modern Growth",
    heroDescription:
      "From responsive corporate websites and custom software to UI/UX systems and cloud readiness, PKM Technologies builds practical, maintainable digital solutions aligned to real business goals.",
    primaryCtaLabel: "Explore Solutions",
    primaryCtaHref: "#services",
    secondaryCtaLabel: "Discuss Your Project",
    secondaryCtaHref: "#enquiry",
    introEyebrow: "Division Overview",
    introHeading: "Structured Software & Web Engineering Under PKM Standards",
    introBody: [
      "PKM Technologies serves startups, growing enterprises, and individual founders seeking dependable engineering without unnecessary complexity.",
      "Every engagement begins with clear requirement scoping, architecture planning, and transparent quotation—ensuring digital products remain scalable, accessible, and easy to maintain over time.",
    ],
    servicesEyebrow: "Technology Services",
    servicesHeading: "End-to-End Digital Capabilities",
    servicesDescription:
      "Ten focused service areas designed around clean architecture, modern standards, and direct client collaboration.",
    services: [
      {
        title: "Website Development",
        description:
          "Fast, responsive, SEO-ready corporate and marketing websites built with modern frameworks.",
        tag: "Web",
      },
      {
        title: "Web Application Development",
        description:
          "Interactive portals, dashboards, and client-facing applications engineered for reliability.",
        tag: "Apps",
      },
      {
        title: "Custom Software Development",
        description:
          "Tailored business applications aligned to specific internal workflows and reporting requirements.",
        tag: "Software",
      },
      {
        title: "Mobile Application Development",
        description:
          "User-friendly mobile experiences designed around consistent performance across modern devices.",
        tag: "Mobile",
      },
      {
        title: "UI/UX Design",
        description:
          "Clear information architecture, reusable design systems, accessibility, and refined dark/light interfaces.",
        tag: "Design",
      },
      {
        title: "E-commerce Website Development",
        description:
          "Catalogue-driven and enquiry-based commerce platforms engineered without online checkout or payment gateways.",
        tag: "Enquiry-Only",
      },
      {
        title: "Cloud Solutions",
        description:
          "Modern hosting architecture, deployment readiness, environment separation, and scalability planning.",
        tag: "Cloud",
      },
      {
        title: "Digital Transformation",
        description:
          "Practical modernization roadmaps moving manual or legacy processes into structured digital systems.",
        tag: "Strategy",
      },
      {
        title: "Software Maintenance and Support",
        description:
          "Ongoing updates, performance tuning, security hygiene, and structured issue resolution.",
        tag: "Support",
      },
      {
        title: "Technology Consulting",
        description:
          "Architecture reviews, platform selection guidance, and clear technical scoping prior to build.",
        tag: "Advisory",
      },
    ],
    featureSectionEyebrow: "Capabilities & Stack Direction",
    featureSectionHeading: "Technology Capabilities",
    featureSectionDescription:
      "We focus on maintainable, widely adopted technologies chosen for long-term stability rather than fleeting hype.",
    features: [
      {
        eyebrow: "Frontend & Web",
        title: "Modern Web Architecture",
        description:
          "Next.js, React, TypeScript, Tailwind CSS, semantic HTML, responsive design systems, and WCAG-conscious accessibility.",
      },
      {
        eyebrow: "Backend & Data",
        title: "Structured Application Layers",
        description:
          "Typed API boundaries, PostgreSQL/Supabase-compatible data modeling, role-aware access planning, and clean environment separation.",
      },
      {
        eyebrow: "Product & Quality",
        title: "Performance & Maintainability",
        description:
          "Optimized asset delivery, modular code organization, automated typechecking, linting, and production-build validation.",
      },
    ],
    secondaryFeatureBand: {
      eyebrow: "Domain Focus",
      heading: "Industries Served",
      description:
        "Adaptable engineering patterns built to support diverse business operations and customer touchpoints.",
      items: [
        {
          title: "Corporate & Professional Services",
          description: "Brand portals, enquiry workflows, and internal operational tools.",
        },
        {
          title: "Events & Hospitality",
          description: "Showcase websites, scheduling interfaces, and enquiry coordination systems.",
        },
        {
          title: "Real Estate & Property Advisory",
          description: "Structured listing frameworks, consultation flows, and advisory sites.",
        },
        {
          title: "Retail, Wholesale & Apparel",
          description: "Digital catalogues and B2B bulk enquiry experiences without checkout friction.",
        },
      ],
    },
    galleryEyebrow: "Visual Atmosphere",
    galleryHeading: "Technology Workspace & System Direction",
    galleryDescription:
      "Placeholder visual panels representing our engineering and digital architecture focus until licensed photography is approved.",
    gallery: [
      {
        title: "System Architecture",
        caption: "Modular web and cloud engineering blueprints",
        imagePath: "/images/divisions/technologies-poster.svg",
        alt: "PKM Technologies system architecture visual placeholder",
      },
      {
        title: "Interface Engineering",
        caption: "Responsive dark and light design systems",
        imagePath: "/images/divisions/gallery/tech-interface.svg",
        alt: "PKM Technologies UI engineering visual placeholder",
      },
      {
        title: "Digital Infrastructure",
        caption: "Structured deployment and scalability readiness",
        imagePath: "/images/divisions/gallery/tech-cloud.svg",
        alt: "PKM Technologies cloud infrastructure visual placeholder",
      },
    ],
    processEyebrow: "Delivery Methodology",
    processHeading: "Development Process",
    processDescription:
      "A clear, milestone-driven workflow designed for transparency and dependable delivery.",
    process: [
      {
        step: "01",
        title: "Discovery & Scoping",
        description:
          "Clarify business goals, audience needs, core features, and non-functional expectations.",
      },
      {
        step: "02",
        title: "Architecture & UI Planning",
        description:
          "Define page flows, visual tokens, component structure, and technical boundaries.",
      },
      {
        step: "03",
        title: "Iterative Implementation",
        description:
          "Build clean, typed, responsive modules with clear review checkpoints.",
      },
      {
        step: "04",
        title: "Verification & Launch Prep",
        description:
          "Validate TypeScript, linting, production builds, accessibility, and deployment readiness.",
      },
      {
        step: "05",
        title: "Support & Evolution",
        description:
          "Provide structured maintenance and roadmap enhancements as requirements grow.",
      },
    ],
    whyHeading: "Why Choose PKM Technologies",
    whyDescription:
      "Focused engineering discipline backed by the governance of PKM CORPORATIONS.",
    whyPoints: [
      {
        title: "Clarity Before Code",
        description:
          "Requirements and scope are structured clearly so expectations remain aligned.",
      },
      {
        title: "Production-Minded Craft",
        description:
          "Strict typing, modular architecture, and performance optimization built in from day one.",
      },
      {
        title: "Accessible & Responsive",
        description:
          "Interfaces engineered carefully for mobile, tablet, desktop, dark mode, and light mode.",
      },
      {
        title: "Direct Collaboration",
        description:
          "Work directly with accountable decision-makers through clear enquiries and quotations.",
      },
    ],
    notice: {
      title: "Honesty & Claims Notice",
      body: "PKM Technologies does not display unverified certifications, third-party partnership badges, or fabricated portfolio case studies. All e-commerce solutions presented here are enquiry-based with no online checkout or payment gateways.",
      tone: "info",
    },
    enquiryHeading: "Discuss Your Project",
    enquiryDescription:
      "Share your website, software, UI/UX, or consulting requirements to receive a tailored technical discussion and quotation.",
    enquiryMessagePlaceholder:
      "Describe your project goals, preferred timeline, and key features needed...",
    relatedDivisions: ["events", "realty", "fashion-wholesale"],
  },

  events: {
    id: "events",
    route: "/divisions/events",
    accentLabel: "Metallic Gold",
    heroGlowCss:
      "radial-gradient(circle at 75% 25%, rgba(244,199,107,0.22), transparent 46%), radial-gradient(circle at 22% 80%, rgba(215,173,99,0.16), transparent 46%)",
    seoTitle: "PKM Events — Corporate & Private Event Management",
    seoDescription:
      "Corporate events, conferences, product launches, weddings, private celebrations, institutional events, exhibitions, and production coordination by PKM Events.",
    keywords: [
      "PKM Events",
      "event management",
      "corporate events",
      "product launches",
      "wedding planning",
      "Bengaluru event management",
    ],
    heroEyebrow: "PKM Events • Event Management",
    heroHeadline: "Curated Experiences Executed With",
    heroHighlight: "Precision & Grace",
    heroDescription:
      "From executive corporate summits and brand launches to weddings, exhibitions, and private milestones, PKM Events coordinates every stage with composed planning and refined presentation.",
    primaryCtaLabel: "Plan Your Event",
    primaryCtaHref: "#enquiry",
    secondaryCtaLabel: "Explore Services",
    secondaryCtaHref: "#services",
    introEyebrow: "Division Overview",
    introHeading: "Thoughtful Coordination Across Corporate & Personal Milestones",
    introBody: [
      "Successful events depend on disciplined preparation, seamless vendor alignment, and calm on-ground execution. PKM Events manages the moving parts so hosts and stakeholders can focus on their guests and objectives.",
      "Backed by the broader PKM CORPORATIONS network, events can also be paired naturally with PKM Catering for hospitality dining and PKM Technologies for digital event presence.",
    ],
    servicesEyebrow: "Event Services",
    servicesHeading: "Complete Event Planning & Coordination",
    servicesDescription:
      "Ten specialized services covering corporate, institutional, exhibition, and private celebrations.",
    services: [
      {
        title: "Corporate Events",
        description:
          "Annual gatherings, leadership meets, town halls, and client appreciation evenings.",
        tag: "Corporate",
      },
      {
        title: "Conferences and Seminars",
        description:
          "Structured scheduling, speaker flow, registration desk planning, and auditorium setup.",
        tag: "Business",
      },
      {
        title: "Product Launches",
        description:
          "Memorable unveiling concepts, stage direction, guest hospitality, and showcase pacing.",
        tag: "Launch",
      },
      {
        title: "Weddings and Celebrations",
        description:
          "Coordinated ceremonial timelines, decor alignment, guest flow, and family milestone support.",
        tag: "Celebration",
      },
      {
        title: "Birthday and Private Events",
        description:
          "Tailored intimate gatherings, anniversaries, and themed private celebrations.",
        tag: "Private",
      },
      {
        title: "College and Institutional Events",
        description:
          "Organized academic symposiums, cultural fests, convocations, and campus functions.",
        tag: "Institutional",
      },
      {
        title: "Exhibitions",
        description:
          "Floor layout coordination, booth readiness, visitor movement, and exhibitor logistics.",
        tag: "Expo",
      },
      {
        title: "Event Coordination",
        description:
          "Single-point run-of-show management, vendor timelines, and calm on-site supervision.",
        tag: "Operations",
      },
      {
        title: "Stage and Venue Management",
        description:
          "Venue sourcing assistance, stage layout planning, seating configuration, and ambiance control.",
        tag: "Venue",
      },
      {
        title: "Entertainment and Production Coordination",
        description:
          "Audio-visual alignment, lighting cues, performer scheduling, and backstage readiness.",
        tag: "Production",
      },
    ],
    featureSectionEyebrow: "Event Categories",
    featureSectionHeading: "Tailored Formats for Every Occasion",
    featureSectionDescription:
      "Every event brief receives a planning structure aligned to its scale, audience profile, and venue requirements.",
    features: [
      {
        eyebrow: "Business & Brand",
        title: "Corporate & Executive Formats",
        description:
          "Conferences, product unveilings, executive offsites, exhibitions, and corporate milestone evenings.",
      },
      {
        eyebrow: "Family & Social",
        title: "Weddings & Private Celebrations",
        description:
          "Traditional ceremonies, receptions, anniversaries, birthdays, and curated social gatherings.",
      },
      {
        eyebrow: "Campus & Community",
        title: "Institutional & Public Functions",
        description:
          "College festivals, educational seminars, cultural programs, and community exhibitions.",
      },
    ],
    galleryEyebrow: "Presentation Direction",
    galleryHeading: "Stage, Ambiance & Production Mood",
    galleryDescription:
      "Illustrative placeholder panels defining our event atmosphere until approved photography is supplied.",
    gallery: [
      {
        title: "Main Stage Direction",
        caption: "Balanced lighting and architectural stage composition",
        imagePath: "/images/divisions/events-poster.svg",
        alt: "PKM Events main stage visual placeholder",
      },
      {
        title: "Executive Summits",
        caption: "Refined seating, pacing, and speaker coordination",
        imagePath: "/images/divisions/gallery/events-stage.svg",
        alt: "PKM Events conference visual placeholder",
      },
      {
        title: "Celebration Lighting",
        caption: "Warm metallic gold atmospheres for milestone evenings",
        imagePath: "/images/divisions/gallery/events-gala.svg",
        alt: "PKM Events gala atmosphere visual placeholder",
      },
    ],
    processEyebrow: "How We Plan",
    processHeading: "Planning & Execution Process",
    processDescription:
      "Structured milestones keep timelines, vendors, and hospitality seamlessly synchronized.",
    process: [
      {
        step: "01",
        title: "Concept & Brief Review",
        description:
          "Align on occasion type, expected guest count, preferred dates, venue vision, and priorities.",
      },
      {
        step: "02",
        title: "Venue, Schedule & Quotation",
        description:
          "Prepare a detailed run-of-show framework and transparent requirement quotation.",
      },
      {
        step: "03",
        title: "Production & Vendor Alignment",
        description:
          "Coordinate stage, AV, decor, seating, and partner teams ahead of event day.",
      },
      {
        step: "04",
        title: "Calm On-Ground Execution",
        description:
          "Manage timing, transitions, and guest flow smoothly through closing.",
      },
    ],
    whyHeading: "Why Choose PKM Events",
    whyDescription:
      "Composed corporate management paired with attentive hospitality standards.",
    whyPoints: [
      {
        title: "Single Point of Coordination",
        description:
          "Avoid juggling scattered suppliers with unified scheduling and communication.",
      },
      {
        title: "Detail-Oriented Execution",
        description:
          "Clear checklists, cue sheets, and contingency planning keep programs running smoothly.",
      },
      {
        title: "Cross-Division Synergy",
        description:
          "Coordinate catering seamlessly with PKM Catering or event web portals with PKM Technologies.",
      },
      {
        title: "Transparent Planning",
        description:
          "Clear scope discussions and direct quotations tailored to your event priorities.",
      },
    ],
    enquiryHeading: "Plan Your Event",
    enquiryDescription:
      "Share your event category, tentative date, venue preference, and approximate guest count to begin a planning conversation.",
    enquiryMessagePlaceholder:
      "Tell us about your event type, expected guest count, tentative date, and coordination needs...",
    relatedDivisions: ["catering", "technologies", "fashion-wholesale"],
  },

  catering: {
    id: "catering",
    route: "/divisions/catering",
    accentLabel: "Warm Gold / Orange",
    heroGlowCss:
      "radial-gradient(circle at 74% 30%, rgba(251,146,60,0.22), transparent 46%), radial-gradient(circle at 24% 78%, rgba(245,158,11,0.18), transparent 46%)",
    seoTitle: "PKM Catering — Hospitality & Event Catering Services",
    seoDescription:
      "Wedding catering, corporate catering, private parties, institutional dining, buffet services, traditional Indian cuisine, customised menus, and bulk food orders by PKM Catering.",
    keywords: [
      "PKM Catering",
      "wedding catering",
      "corporate catering",
      "traditional Indian catering",
      "buffet services",
      "Bengaluru catering",
    ],
    heroEyebrow: "PKM Catering • Hospitality & Dining",
    heroHeadline: "Refined Hospitality Crafted for",
    heroHighlight: "Every Gathering",
    heroDescription:
      "Thoughtful culinary coordination, warm presentation, and customized menu planning for weddings, corporate functions, institutional dining, and private celebrations.",
    primaryCtaLabel: "Request Catering Enquiry",
    primaryCtaHref: "#enquiry",
    secondaryCtaLabel: "Explore Catering Services",
    secondaryCtaHref: "#services",
    introEyebrow: "Division Overview",
    introHeading: "Attentive Food Service Designed Around Your Guests",
    introBody: [
      "Hospitality defines how guests remember an occasion. PKM Catering brings disciplined preparation, balanced presentation, and dependable service coordination to gatherings of varying scales.",
      "Every engagement is planned around your specific cuisine preferences, dietary requirements, service format, and event schedule—with transparent quotations rather than fixed unverified packages.",
    ],
    servicesEyebrow: "Catering Services",
    servicesHeading: "Hospitality Formats We Support",
    servicesDescription:
      "Nine core catering services adaptable to private milestones, corporate calendars, and bulk food requirements.",
    services: [
      {
        title: "Wedding Catering",
        description:
          "Coordinated multi-session dining and attentive banquet presentation for ceremonies and receptions.",
        tag: "Wedding",
      },
      {
        title: "Corporate Catering",
        description:
          "Structured dining for conferences, board meetings, client receptions, and office celebrations.",
        tag: "Corporate",
      },
      {
        title: "Birthday Catering",
        description:
          "Flexible, crowd-pleasing service formats tailored to family and milestone birthday gatherings.",
        tag: "Private",
      },
      {
        title: "Party Catering",
        description:
          "Curated starter, main course, and dessert setups for social evenings and private hosting.",
        tag: "Social",
      },
      {
        title: "Institutional Catering",
        description:
          "Reliable scheduled meal coordination for colleges, organizations, and structured programs.",
        tag: "Institutional",
      },
      {
        title: "Buffet Services",
        description:
          "Well-paced buffet layouts designed for smooth guest flow and neat visual presentation.",
        tag: "Buffet",
      },
      {
        title: "Traditional Indian Food",
        description:
          "Classic regional and multi-course Indian dining traditions prepared thoughtfully for your occasion.",
        tag: "Cuisine",
      },
      {
        title: "Customised Menus",
        description:
          "Collaborative menu curation around guest preferences, spice balance, and dietary requests.",
        tag: "Custom",
      },
      {
        title: "Bulk Food Orders",
        description:
          "Planned large-quantity order fulfillment for gatherings, teams, and community occasions.",
        tag: "Bulk",
      },
    ],
    featureSectionEyebrow: "Catering Categories",
    featureSectionHeading: "Service Styles Built Around Your Occasion",
    featureSectionDescription:
      "Select the dining format that best matches your venue, guest count, and event timing.",
    features: [
      {
        eyebrow: "Grand Occasions",
        title: "Weddings & Banquet Dining",
        description:
          "Full-service hospitality planning spanning welcome refreshments, main feasts, and coordinated seating turnover.",
      },
      {
        eyebrow: "Workplace & Events",
        title: "Corporate & Institutional",
        description:
          "Timely, neat, and well-portioned service designed to integrate cleanly into conference and seminar schedules.",
      },
      {
        eyebrow: "Tailored Orders",
        title: "Custom Menus & Bulk Fulfillment",
        description:
          "Direct consultation for vegetarian/mixed preferences, traditional spreads, and scheduled bulk deliveries.",
      },
    ],
    galleryEyebrow: "Presentation Gallery",
    galleryHeading: "Menu & Food Presentation Direction",
    galleryDescription:
      "Illustrative placeholder visuals representing our hospitality aesthetic. No fabricated dish prices or menu cards are shown here.",
    gallery: [
      {
        title: "Signature Banquet Service",
        caption: "Warm metallic service styling and calm presentation",
        imagePath: "/images/divisions/catering-poster.svg",
        alt: "PKM Catering banquet presentation placeholder",
      },
      {
        title: "Traditional Spreads",
        caption: "Balanced multi-course dining layouts",
        imagePath: "/images/divisions/gallery/catering-banquet.svg",
        alt: "PKM Catering traditional dining placeholder",
      },
      {
        title: "Corporate Hospitality",
        caption: "Organized buffet flow for executive gatherings",
        imagePath: "/images/divisions/gallery/catering-dining.svg",
        alt: "PKM Catering corporate dining placeholder",
      },
    ],
    processEyebrow: "Service Workflow",
    processHeading: "Event Catering Process",
    processDescription:
      "Clear planning from initial menu conversation to smooth event-day service.",
    process: [
      {
        step: "01",
        title: "Occasion & Guest Brief",
        description:
          "Share your event type, expected guest count, venue location, date, and dietary preferences.",
      },
      {
        step: "02",
        title: "Custom Menu Discussion",
        description:
          "Collaborate on course structure, traditional dishes, service format, and tailored quotation.",
      },
      {
        step: "03",
        title: "Preparation & Setup",
        description:
          "Coordinate service staff, buffet layout, serving ware, and timing with your venue schedule.",
      },
      {
        step: "04",
        title: "Attentive Execution",
        description:
          "Deliver consistent food presentation, smooth replenishment, and orderly wind-down.",
      },
    ],
    whyHeading: "Why Choose PKM Catering",
    whyDescription:
      "Consistent hospitality standards backed by accountable parent-company coordination.",
    whyPoints: [
      {
        title: "Custom-First Planning",
        description:
          "Menus are shaped directly around your occasion rather than rigid templates.",
      },
      {
        title: "Event-Ready Coordination",
        description:
          "Seamless alignment with venue timings and optional pairing with PKM Events.",
      },
      {
        title: "Refined Presentation",
        description:
          "Orderly layouts and courteous service suitable for both family and executive hosts.",
      },
      {
        title: "Transparent Quotations",
        description:
          "Clear scope discussions directly with our team before finalizing commitments.",
      },
    ],
    notice: {
      title: "Menu & Certification Disclosure",
      body: "PKM Catering does not publish invented menu prices, unverified hygiene certifications, or fabricated customer reviews. Exact menus, dietary compliance details, and per-event quotations are shared directly during enquiry consultation.",
      tone: "warning",
    },
    enquiryHeading: "Request Catering Enquiry",
    enquiryDescription:
      "Share your occasion details, approximate guest count, cuisine preferences, and service style for a customized menu consultation.",
    enquiryMessagePlaceholder:
      "Describe your occasion, estimated guest count, preferred cuisine/dietary needs, and event date...",
    relatedDivisions: ["events", "realty", "fashion-wholesale"],
  },

  realty: {
    id: "realty",
    route: "/divisions/realty",
    accentLabel: "Emerald / Gold",
    heroGlowCss:
      "radial-gradient(circle at 74% 28%, rgba(52,211,153,0.22), transparent 46%), radial-gradient(circle at 20% 78%, rgba(215,173,99,0.16), transparent 46%)",
    seoTitle: "PKM Realty — Residential & Commercial Real Estate Services",
    seoDescription:
      "Residential and commercial property sales, buying and selling assistance, rental and leasing, consulting, land and plots, property management, and advisory by PKM Realty.",
    keywords: [
      "PKM Realty",
      "real estate services",
      "residential property advisory",
      "commercial property leasing",
      "land and plot assistance",
      "Bengaluru real estate",
    ],
    heroEyebrow: "PKM Realty • Real Estate Advisory",
    heroHeadline: "Informed Property Decisions Guided by",
    heroHighlight: "Transparency & Trust",
    heroDescription:
      "Structured assistance for residential, commercial, land, and leasing requirements—focused on requirement alignment, verification discipline, and long-term value.",
    primaryCtaLabel: "Discuss Your Property Requirements",
    primaryCtaHref: "#enquiry",
    secondaryCtaLabel: "Explore Realty Services",
    secondaryCtaHref: "#services",
    introEyebrow: "Division Overview",
    introHeading: "Advisory-Led Real Estate Services in Bengaluru & Beyond",
    introBody: [
      "Real-estate decisions require clarity, patience, and careful verification. PKM Realty supports individuals, families, and businesses across buying, selling, leasing, and property management without pushy tactics or fabricated listings.",
      "Every property requirement is discussed directly so shortlisting, site visits, and due-diligence checkpoints align with applicable regulations and your practical goals.",
    ],
    servicesEyebrow: "Realty Services",
    servicesHeading: "Comprehensive Property Support",
    servicesDescription:
      "Ten core real-estate services covering residential, commercial, land, leasing, and advisory mandates.",
    services: [
      {
        title: "Residential Property Sales",
        description:
          "Requirement-aligned assistance connecting buyers and sellers of apartments, homes, and villas.",
        tag: "Residential",
      },
      {
        title: "Commercial Property Sales",
        description:
          "Guided evaluation for offices, retail spaces, and business-use commercial premises.",
        tag: "Commercial",
      },
      {
        title: "Property Buying Assistance",
        description:
          "Shortlisting, site-visit scheduling, comparison framing, and structured negotiation support.",
        tag: "Buying",
      },
      {
        title: "Property Selling Assistance",
        description:
          "Listing presentation guidance, buyer coordination, and transparent transaction support.",
        tag: "Selling",
      },
      {
        title: "Rental and Leasing Assistance",
        description:
          "Helping tenants and landlords align smoothly on residential or commercial lease terms.",
        tag: "Leasing",
      },
      {
        title: "Residential Property Consulting",
        description:
          "Objective guidance on neighborhood suitability, connectivity, and long-term livability.",
        tag: "Consulting",
      },
      {
        title: "Commercial Property Consulting",
        description:
          "Workspace suitability, visibility, access considerations, and operational fit evaluation.",
        tag: "Consulting",
      },
      {
        title: "Land and Plot Assistance",
        description:
          "Structured requirement support for residential or commercial plots with verification reminders.",
        tag: "Land",
      },
      {
        title: "Property Management",
        description:
          "Ongoing coordination support helping property owners oversee tenant communication and upkeep.",
        tag: "Management",
      },
      {
        title: "Real-Estate Advisory",
        description:
          "Clear requirement reviews and strategic guidance for individuals and corporate stakeholders.",
        tag: "Advisory",
      },
    ],
    featureSectionEyebrow: "Property Categories",
    featureSectionHeading: "Residential, Commercial & Land Focus",
    featureSectionDescription:
      "Dedicated consultation tracks tailored to distinct property use cases and verification needs.",
    features: [
      {
        eyebrow: "Residential",
        title: "Homes, Apartments & Plots",
        description:
          "Support for families and individuals exploring living spaces, resale homes, or residential plots.",
      },
      {
        eyebrow: "Commercial",
        title: "Offices, Retail & Workspaces",
        description:
          "Advisory for businesses seeking sales, leasing, or long-term operational premises.",
      },
      {
        eyebrow: "Stewardship",
        title: "Property Management & Advisory",
        description:
          "Structured follow-through for owners seeking reliable oversight and long-term asset clarity.",
      },
    ],
    galleryEyebrow: "Architectural Direction",
    galleryHeading: "Property Environment Showcase",
    galleryDescription:
      "Architectural placeholder imagery only—no fabricated property listings, addresses, or prices are depicted.",
    gallery: [
      {
        title: "Commercial Skyline",
        caption: "Contemporary office and mixed-use environments",
        imagePath: "/images/divisions/realty-poster.svg",
        alt: "PKM Realty commercial skyline visual placeholder",
      },
      {
        title: "Residential Spaces",
        caption: "Thoughtful architectural living concepts",
        imagePath: "/images/divisions/gallery/realty-residential.svg",
        alt: "PKM Realty residential architecture visual placeholder",
      },
      {
        title: "Commercial Planning",
        caption: "Structured leasing and workspace advisory",
        imagePath: "/images/divisions/gallery/realty-commercial.svg",
        alt: "PKM Realty commercial building visual placeholder",
      },
    ],
    processEyebrow: "Service Process",
    processHeading: "Property Service Process",
    processDescription:
      "A disciplined four-step pathway built around verification and informed decision-making.",
    process: [
      {
        step: "01",
        title: "Requirement Consultation",
        description:
          "Discuss purpose (residential, commercial, or land), preferred locality, timeline, and budget range.",
      },
      {
        step: "02",
        title: "Shortlisting & Site Visits",
        description:
          "Review relevant verified options where available and schedule coordinated walkthroughs.",
      },
      {
        step: "03",
        title: "Verification & Due Diligence",
        description:
          "Encourage independent legal, title, encumbrance, and applicable Karnataka RERA compliance checks.",
      },
      {
        step: "04",
        title: "Guided Closure & Ongoing Support",
        description:
          "Coordinate documentation readiness and optional post-handover property management support.",
      },
    ],
    whyHeading: "Why Choose PKM Realty",
    whyDescription:
      "Responsible real-estate advisory grounded in transparency and long-term relationships.",
    whyPoints: [
      {
        title: "Verification-First Mindset",
        description:
          "We distinguish general property enquiries from verified listings and advocate thorough due diligence.",
      },
      {
        title: "No Fabricated Listings",
        description:
          "Zero invented prices, fake ownership claims, placeholder addresses, or unverified RERA numbers.",
      },
      {
        title: "Requirement-Led Guidance",
        description:
          "Recommendations focus on practical suitability rather than high-pressure sales.",
      },
      {
        title: "Unified Corporate Trust",
        description:
          "Operates under the governance and direct accountability of PKM CORPORATIONS.",
      },
    ],
    notice: {
      title: "Property Verification & Karnataka RERA Compliance Notice",
      body: "This page is a general real-estate services and enquiry portal—NOT a live verified property listing database. No property addresses, prices, ownership claims, or RERA registration numbers are published here. Before entering any transaction, prospective buyers, sellers, or lessees should independently verify title documents, approvals, and applicable Karnataka RERA (K-RERA) registration status.",
      tone: "warning",
    },
    enquiryHeading: "Discuss Your Property Requirements",
    enquiryDescription:
      "Submit a general property enquiry for residential, commercial, land, leasing, or advisory assistance. Specific verified availability is confirmed separately during consultation.",
    enquiryMessagePlaceholder:
      "Share whether you are buying, selling, leasing, or seeking advisory, preferred area, and property type...",
    relatedDivisions: ["technologies", "events", "catering"],
  },

  "fashion-wholesale": {
    id: "fashion-wholesale",
    route: "/divisions/fashion-wholesale",
    accentLabel: "Rose / Gold",
    heroGlowCss:
      "radial-gradient(circle at 74% 28%, rgba(251,113,133,0.2), transparent 46%), radial-gradient(circle at 22% 76%, rgba(215,173,99,0.18), transparent 46%)",
    seoTitle: "PKM Fashion & Wholesale — Apparel, Retail & B2B Supply",
    seoDescription:
      "Men's clothing, women's clothing, wholesale and retail apparel, bulk supply, B2B orders, curated fashion collections, and enquiry-based catalogue services by PKM Fashion & Wholesale.",
    keywords: [
      "PKM Fashion & Wholesale",
      "wholesale clothing",
      "retail fashion",
      "mens clothing",
      "womens clothing",
      "bulk apparel supply",
      "B2B apparel Bengaluru",
    ],
    heroEyebrow: "PKM Fashion & Wholesale • Apparel & B2B",
    heroHeadline: "Curated Apparel & Dependable",
    heroHighlight: "Wholesale Supply",
    heroDescription:
      "Serving individual shoppers, boutiques, retailers, and corporate buyers with thoughtful men's and women's fashion collections and direct enquiry-based wholesale sourcing.",
    primaryCtaLabel: "Explore Collections",
    primaryCtaHref: "#collections",
    secondaryCtaLabel: "Wholesale Enquiry",
    secondaryCtaHref: "#enquiry",
    introEyebrow: "Division Overview",
    introHeading: "Retail Style & Structured B2B Apparel Supply",
    introBody: [
      "PKM Fashion & Wholesale connects individual apparel needs with dependable wholesale and bulk fulfillment for businesses. Every order is handled through direct catalogue review and quotation—ensuring clarity on sizing, fabric expectations, and timelines.",
      "Note: Across the entire PKM CORPORATIONS platform, this division's official name is PKM Fashion & Wholesale (replacing the legacy reference label on earlier brand artwork).",
    ],
    servicesEyebrow: "Division Services",
    servicesHeading: "Retail, Wholesale & B2B Apparel Capabilities",
    servicesDescription:
      "Nine focused offerings spanning individual fashion shoppers, boutique retailers, and institutional bulk orders.",
    services: [
      {
        title: "Men's Clothing",
        description:
          "Smart casuals, formal essentials, and everyday apparel curated for fit and presentation.",
        tag: "Men's",
      },
      {
        title: "Women's Clothing",
        description:
          "Refined contemporary and occasion-ready silhouettes selected for comfort and versatility.",
        tag: "Women's",
      },
      {
        title: "Wholesale Clothing",
        description:
          "Direct bulk sourcing support designed for retailers, resellers, and regional storefronts.",
        tag: "Wholesale",
      },
      {
        title: "Retail Clothing",
        description:
          "Individual apparel discovery supported by straightforward consultation and direct ordering.",
        tag: "Retail",
      },
      {
        title: "Bulk Apparel Supply",
        description:
          "Coordinated volume requirements tailored around assortment, sizing distribution, and scheduling.",
        tag: "Bulk",
      },
      {
        title: "Business-to-Business Orders",
        description:
          "Structured B2B quotations and recurring supply coordination for commercial buyers.",
        tag: "B2B",
      },
      {
        title: "Fashion Collections",
        description:
          "Seasonal and category-organized apparel lines built around dependable wardrobe appeal.",
        tag: "Collections",
      },
      {
        title: "Online Catalogue",
        description:
          "Enquiry-only digital browsing experience with zero cart, checkout, or online payment barriers.",
        tag: "Catalogue",
      },
      {
        title: "Retail and Wholesale Enquiries",
        description:
          "Dedicated communication channel separating individual style requests from bulk business quotations.",
        tag: "Enquiry",
      },
    ],
    featureSectionEyebrow: "Collections & Channels",
    featureSectionHeading: "Men's, Women's, Wholesale & Retail",
    featureSectionDescription:
      "Four core pillars built as a clean catalogue-and-enquiry experience with no invented inventory or prices.",
    features: [
      {
        eyebrow: "Individual & Style",
        title: "Men's Collection",
        description:
          "Curated menswear direction spanning tailored formals, smart casuals, and versatile everyday staples.",
        points: [
          "Tailored formal & business wear",
          "Smart casual & weekend essentials",
          "Availability confirmed on direct enquiry",
        ],
      },
      {
        eyebrow: "Individual & Style",
        title: "Women's Collection",
        description:
          "Contemporary and timeless apparel selections tailored for workwear, gatherings, and daily comfort.",
        points: [
          "Contemporary everyday silhouettes",
          "Event-ready & refined ensembles",
          "Availability confirmed on direct enquiry",
        ],
      },
    ],
    secondaryFeatureBand: {
      eyebrow: "Commercial & Individual Channels",
      heading: "Wholesale & Retail Services",
      description:
        "Clear separation of retail guidance and volume B2B supply quotations.",
      items: [
        {
          eyebrow: "B2B Supply",
          title: "Wholesale Services",
          description:
            "Designed for boutiques, multi-brand stores, distributors, and corporate uniform or bulk orders with direct quotation support.",
        },
        {
          eyebrow: "Direct Shoppers",
          title: "Retail Services",
          description:
            "Focused on individual apparel enquiries, size guidance, and style recommendations without online checkout friction.",
        },
      ],
    },
    galleryEyebrow: "Lookbook Direction",
    galleryHeading: "Atelier & Collection Presentation",
    galleryDescription:
      "Placeholder visual panels representing our fashion aesthetic. Actual product photography and catalogue items will be added in future phases.",
    gallery: [
      {
        title: "Tailored Menswear",
        caption: "Refined silhouettes and structured fabric direction",
        imagePath: "/images/divisions/fashion-wholesale-poster.svg",
        alt: "PKM Fashion & Wholesale menswear visual placeholder",
      },
      {
        title: "Women's Apparel",
        caption: "Elegant rose-and-gold tonal presentation",
        imagePath: "/images/divisions/gallery/fashion-women.svg",
        alt: "PKM Fashion & Wholesale women's apparel placeholder",
      },
      {
        title: "Wholesale Assortment",
        caption: "Organized B2B bulk supply coordination",
        imagePath: "/images/divisions/gallery/fashion-wholesale.svg",
        alt: "PKM Fashion & Wholesale bulk supply visual placeholder",
      },
    ],
    processEyebrow: "Ordering Flow",
    processHeading: "Catalogue & Enquiry Process",
    processDescription:
      "A straightforward enquiry-first process designed for both individual and bulk buyers.",
    process: [
      {
        step: "01",
        title: "Explore Categories",
        description:
          "Identify whether your interest covers Men's, Women's, Retail, or Wholesale/Bulk supply.",
      },
      {
        step: "02",
        title: "Submit Requirement Enquiry",
        description:
          "Share desired styles, approximate quantities, sizing preferences, and timeline.",
      },
      {
        step: "03",
        title: "Availability & Quotation",
        description:
          "Receive direct confirmation on current availability, fabric options, and transparent pricing.",
      },
      {
        step: "04",
        title: "Order Coordination",
        description:
          "Finalize delivery and fulfillment arrangements directly with our division team.",
      },
    ],
    whyHeading: "Why Choose PKM Fashion & Wholesale",
    whyDescription:
      "Refined apparel standards combined with dependable B2B business responsiveness.",
    whyPoints: [
      {
        title: "Dual Retail & Wholesale Focus",
        description:
          "Built to serve both individual shoppers and high-volume commercial partners cleanly.",
      },
      {
        title: "Transparent Quotations",
        description:
          "Zero fabricated prices, fake brand labels, or misleading stock counts.",
      },
      {
        title: "Catalogue-First Experience",
        description:
          "Browse clearly and enquire directly—no cart, checkout, or payment gateway barriers.",
      },
      {
        title: "Backed by PKM CORPORATIONS",
        description:
          "Dependable governance and consistent corporate communication standards.",
      },
    ],
    notice: {
      title: "Catalogue & Enquiry Only — No Online Checkout",
      body: "PKM Fashion & Wholesale operates strictly as a catalogue and enquiry experience. There is NO shopping cart, checkout, or online payment processing. Specific inventory, brand availability, sizes, and wholesale pricing are confirmed directly upon enquiry.",
      tone: "info",
    },
    enquiryHeading: "Bulk Order & Retail Enquiry",
    enquiryDescription:
      "Specify whether you are enquiring for retail apparel, boutique wholesale, or a B2B bulk order to begin a direct quotation discussion.",
    enquiryMessagePlaceholder:
      "Specify Men's/Women's, retail or wholesale/bulk, estimated quantity, and timeline...",
    relatedDivisions: ["events", "technologies", "catering"],
  },
};

export const ALL_DIVISION_PAGES: readonly DivisionPageContent[] = [
  DIVISION_PAGES.technologies,
  DIVISION_PAGES.events,
  DIVISION_PAGES.catering,
  DIVISION_PAGES.realty,
  DIVISION_PAGES["fashion-wholesale"],
] as const;
