import type { DivisionId } from "./brand";

export interface CorporateNavItem {
  label: string;
  href: string;
}

export const CORPORATE_NAV_ITEMS: readonly CorporateNavItem[] = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Divisions", href: "#divisions" },
  { label: "Services", href: "#services" },
  { label: "Why PKM", href: "#why-pkm" },
  { label: "Contact", href: "#contact" },
] as const;

export const COMPANY_OVERVIEW = {
  eyebrow: "About PKM CORPORATIONS",
  headline: "One Unified Parent Brand Built Across Five Essential Industries",
  intro:
    "Headquartered in Bengaluru, Karnataka, India, PKM CORPORATIONS brings together technology, event production, hospitality catering, real estate advisory, and fashion wholesale under a single corporate standard. Whether partnering with an individual customer or an enterprise organization, every engagement is guided by clarity, professionalism, and direct accountability.",
  summaryNote:
    "Rather than forcing customers to coordinate disconnected vendors, PKM operates as one cohesive business group—delivering specialized expertise inside each division while upholding shared governance, transparent communication, and consistent quality.",
  vision:
    "To be recognized as a trusted multi-division corporate enterprise delivering dependable, forward-looking solutions that simplify everyday needs and empower long-term business growth.",
  mission:
    "To unite specialized industry teams under a single accountable brand—combining thoughtful planning, responsive service, and direct customer relationships across every division we operate.",
} as const;

export interface CoreValue {
  title: string;
  description: string;
  iconName: "shield" | "award" | "compass" | "handshake";
}

export const CORE_VALUES: readonly CoreValue[] = [
  {
    title: "Integrity & Transparency",
    description:
      "Clear communication, honest scoping, and straightforward quotations before work begins.",
    iconName: "shield",
  },
  {
    title: "Consistent Quality",
    description:
      "Every division operates against shared parent-company standards for presentation and execution.",
    iconName: "award",
  },
  {
    title: "Practical Innovation",
    description:
      "Modern tools, thoughtful planning, and adaptable processes built around real customer outcomes.",
    iconName: "compass",
  },
  {
    title: "Direct Partnerships",
    description:
      "Personal, human-led relationships built through direct enquiry, discussion, and dependable follow-through.",
    iconName: "handshake",
  },
] as const;

export interface DivisionServiceGroup {
  divisionId: DivisionId;
  summary: string;
  services: readonly {
    title: string;
    description: string;
  }[];
}

export const DIVISION_SERVICES: readonly DivisionServiceGroup[] = [
  {
    divisionId: "technologies",
    summary:
      "Structured digital engineering and web systems designed for modern businesses and growing teams.",
    services: [
      {
        title: "Corporate Websites & Web Platforms",
        description:
          "Responsive, accessible, performance-focused websites tailored to represent your brand credibly online.",
      },
      {
        title: "Custom Software & Workflow Applications",
        description:
          "Purpose-built internal tools, portals, and digital workflows matched to operational needs.",
      },
      {
        title: "UI/UX Architecture & Design Systems",
        description:
          "Reusable component libraries, dark/light theming, and consistent interface standards across products.",
      },
    ],
  },
  {
    divisionId: "events",
    summary:
      "End-to-end event planning and production coordination for corporate milestones and private gatherings.",
    services: [
      {
        title: "Corporate Summits & Brand Launches",
        description:
          "Structured scheduling, venue coordination, guest experience planning, and executive presentation support.",
      },
      {
        title: "Private & Cultural Celebrations",
        description:
          "Thoughtfully organized gatherings tailored to your theme, guest count, and hospitality goals.",
      },
      {
        title: "Stage, Lighting & Vendor Management",
        description:
          "Coordinated technical production and multi-vendor execution under a single point of contact.",
      },
    ],
  },
  {
    divisionId: "catering",
    summary:
      "Attentive culinary and hospitality service crafted for formal events, corporate functions, and celebrations.",
    services: [
      {
        title: "Executive Corporate Catering",
        description:
          "Dependable dining service for board meetings, conferences, client receptions, and office milestones.",
      },
      {
        title: "Banquet & Celebration Dining",
        description:
          "Scaled hospitality menus and coordinated presentation designed for memorable large-format occasions.",
      },
      {
        title: "Custom Menu Consultation",
        description:
          "Collaborative menu planning adapted to dietary preferences, service style, and event schedules.",
      },
    ],
  },
  {
    divisionId: "realty",
    summary:
      "Guided property discovery, advisory, and leasing coordination centered on informed decision-making.",
    services: [
      {
        title: "Residential & Commercial Property Discovery",
        description:
          "Curated shortlisting aligned with location, purpose, and long-term usability requirements.",
      },
      {
        title: "Advisory & Coordinated Site Visits",
        description:
          "Transparent walkthroughs and requirement-led guidance throughout the evaluation process.",
      },
      {
        title: "Leasing & Investment Consultation",
        description:
          "Structured support for individuals and businesses assessing commercial spaces or property opportunities.",
      },
    ],
  },
  {
    divisionId: "fashion-wholesale",
    summary:
      "Quality apparel sourcing, curated fashion collections, and reliable wholesale fulfillment for partners.",
    services: [
      {
        title: "Curated Retail Apparel",
        description:
          "Contemporary menswear and fashion essentials selected for presentation, comfort, and durability.",
      },
      {
        title: "Wholesale & Bulk Supply",
        description:
          "Dependable apparel sourcing and direct quotation support for retailers, boutiques, and distributors.",
      },
      {
        title: "Corporate Wear & Custom Orders",
        description:
          "Tailored volume requirements coordinated directly around sizing, fabric selection, and delivery timelines.",
      },
    ],
  },
] as const;

export interface WhyChooseItem {
  title: string;
  description: string;
  iconName: "layers" | "users" | "briefcase" | "check-circle" | "workflow";
  featured?: boolean;
}

export const WHY_CHOOSE_PKM: readonly WhyChooseItem[] = [
  {
    title: "Multi-Industry Business Capabilities",
    description:
      "Five distinct divisions—spanning technology, events, catering, real estate, and fashion wholesale—operating under one parent organization.",
    iconName: "layers",
    featured: true,
  },
  {
    title: "Integrated Business Solutions",
    description:
      "When a single initiative spans multiple needs—such as a launch event with catering, digital promotion, and corporate apparel—PKM aligns execution cohesively.",
    iconName: "workflow",
    featured: true,
  },
  {
    title: "Customer-Focused Approach",
    description:
      "Individual and enterprise clients receive direct attention, clear scope discussions, and responsive follow-up without unnecessary complexity.",
    iconName: "users",
  },
  {
    title: "Professional Management",
    description:
      "Structured planning, accountable coordination, and consistent corporate governance across every engagement.",
    iconName: "briefcase",
  },
  {
    title: "Quality & Reliability",
    description:
      "Dependable standards, careful preparation, and commitment to delivering what was agreed upon with precision.",
    iconName: "check-circle",
  },
] as const;

export interface ApproachStep {
  step: string;
  title: string;
  description: string;
}

export const APPROACH_STEPS: readonly ApproachStep[] = [
  {
    step: "01",
    title: "Understand Requirements",
    description:
      "We begin with a direct conversation to clarify goals, timelines, scope, and division-specific expectations.",
  },
  {
    step: "02",
    title: "Plan Solutions",
    description:
      "Our team structures a practical execution roadmap and provides a clear, transparent quotation tailored to your brief.",
  },
  {
    step: "03",
    title: "Execute Professionally",
    description:
      "Each division coordinates its resources methodically, keeping communication clear from kickoff through completion.",
  },
  {
    step: "04",
    title: "Maintain Customer Relationships",
    description:
      "We stay accessible after delivery to support feedback, future requirements, and long-term collaboration across PKM divisions.",
  },
] as const;
