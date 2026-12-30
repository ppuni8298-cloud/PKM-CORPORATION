"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Info,
  Layers,
  MoreHorizontal,
  ShieldCheck,
  Sparkles,
  CloudUpload,
} from "lucide-react";
import { BRAND_CONFIG, DIVISIONS, type DivisionConfig } from "@/lib/config/brand";
import type { SupabaseConfigurationStatus } from "@/lib/supabase/types";
import {
  BrandBadge,
  BrandIcon,
  DivisionBrand,
  PKMLogo,
  PKMWordmark,
} from "@/components/brand";
import {
  Container,
  ResponsiveGrid,
  Section,
} from "@/components/layout";
import { ThemeAwareSurface, ThemeToggle } from "@/components/theme";
import {
  BackgroundImage,
  BackgroundVideo,
  ImageWithOverlay,
  MediaFallback,
  VideoHero,
} from "@/components/media";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Divider,
  DivisionCard,
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
  EmptyState,
  ErrorState,
  IconButton,
  Input,
  LoadingState,
  Modal,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui";

export interface DesignSystemShowcaseProps {
  supabaseStatus: SupabaseConfigurationStatus;
}

const CORE_SWATCHES = [
  { name: "Midnight Navy", hex: "#101C32", role: "Dominant Parent Brand" },
  { name: "Deep Navy", hex: "#071426", role: "Dark Mode Canvas" },
  { name: "Deep Slate", hex: "#18243A", role: "Dark Mode Card Surface" },
  { name: "Royal Blue", hex: "#246BFD", role: "Primary Modern Accent" },
  { name: "Metallic Gold", hex: "#D7AD63", role: "Executive Brand Accent" },
  { name: "Bright Gold", hex: "#F4C76B", role: "Metallic Highlight" },
  { name: "Silver", hex: "#C6CED9", role: "Secondary Typography" },
  { name: "Pure White", hex: "#FFFFFF", role: "Light Canvas & Dark Text" },
] as const;

const SEMANTIC_SWATCHES = [
  { token: "--background", label: "Background", className: "bg-background" },
  { token: "--background-secondary", label: "Secondary BG", className: "bg-background-secondary" },
  { token: "--card", label: "Card", className: "bg-card" },
  { token: "--primary", label: "Primary", className: "bg-primary" },
  { token: "--secondary", label: "Secondary", className: "bg-secondary" },
  { token: "--muted", label: "Muted", className: "bg-muted" },
  { token: "--accent", label: "Accent", className: "bg-accent" },
  { token: "--gold", label: "Gold Accent", className: "bg-gold" },
  { token: "--border", label: "Border", className: "bg-border" },
  { token: "--success", label: "Success", className: "bg-success" },
  { token: "--warning", label: "Warning", className: "bg-warning" },
  { token: "--error", label: "Error", className: "bg-error" },
  { token: "--info", label: "Information", className: "bg-info" },
] as const;

export function DesignSystemShowcase({
  supabaseStatus,
}: DesignSystemShowcaseProps) {
  const [selectedDivision, setSelectedDivision] =
    React.useState<DivisionConfig | null>(null);
  const [selectedContactChannel, setSelectedContactChannel] =
    React.useState("whatsapp");
  const [checkedConsent, setCheckedConsent] = React.useState(true);

  return (
    <main id="top" className="flex-1">
      {/* -------------------------------------------------------------------
       * 1. Cinematic Hero Preview (VideoHero + Poster Fallback)
       * ----------------------------------------------------------------- */}
      <Section spacing="sm" className="pt-6 sm:pt-8">
        <Container>
          <VideoHero
            poster="/images/hero-skyline-poster.svg"
            posterAlt="PKM CORPORATIONS futuristic corporate skyline placeholder"
            overlay="strong"
            minHeightClassName="min-h-[430px] sm:min-h-[500px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <BrandBadge tone="navy">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Phase 1 &bull; Design System Foundation
              </BrandBadge>
              <span className="rounded-full border border-white/15 bg-navy-deep/65 px-3 py-1 text-xs text-silver backdrop-blur-xs">
                {BRAND_CONFIG.location}
              </span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="my-10 max-w-3xl space-y-6"
            >
              <PKMLogo
                variant="horizontal"
                surface="dark"
                animated
                priority
                className="h-16 w-auto sm:h-20"
              />
              <div className="space-y-3">
                <h1
                  className="font-display font-bold tracking-tight text-white"
                  style={{ fontSize: "var(--text-hero)" }}
                >
                  {BRAND_CONFIG.tagline}
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-silver sm:text-lg">
                  Official brand identity, dual dark &amp; light theme engine,
                  cinematic media foundation, reusable component library, and
                  Supabase &amp; Vercel architecture preview for{" "}
                  <strong className="font-semibold text-white">
                    {BRAND_CONFIG.companyName}
                  </strong>
                  .
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg" variant="primary">
                  <a href="#divisions">
                    Explore 5 Divisions
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
                <Button asChild size="lg" variant="gold">
                  <a href="#tokens">Inspect Design Tokens</a>
                </Button>
              </div>
            </motion.div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-silver">
              <span>
                Phase 1 Showcase Only &bull; Full corporate homepage reserved for Phase 2+
              </span>
              <span>No online payment integration anywhere in this platform</span>
            </div>
          </VideoHero>
        </Container>
      </Section>

      {/* -------------------------------------------------------------------
       * 2. Official Brand Identity, Logo Assets & Reference Provenance
       * ----------------------------------------------------------------- */}
      <Section id="brand" spacing="md">
        <Container className="space-y-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="pkm-eyebrow">01 &bull; Brand Identity</p>
              <h2
                className="font-display font-bold text-foreground"
                style={{ fontSize: "var(--text-h1)" }}
              >
                Metallic PKM Mark &amp; Logo System
              </h2>
              <p className="text-muted-foreground">
                Faithful vector-inspired SVG recreations built directly from the
                uploaded PKM CORPORATIONS reference image. Optimized separately
                for dark navy and crisp light backgrounds.
              </p>
            </div>
            <ThemeToggle variant="segmented" />
          </div>

          <ResponsiveGrid cols={2} gap="md">
            {/* Dark Surface Lockups */}
            <ThemeAwareSurface
              tone="navy"
              className="flex flex-col justify-between gap-6 rounded-[var(--radius-xl)] border border-gold/25 p-6 sm:p-8"
            >
              <div className="flex items-center justify-between gap-2">
                <BrandBadge tone="navy">Dark Background Assets</BrandBadge>
                <span className="font-mono text-xs text-silver">#071426</span>
              </div>
              <div className="space-y-6">
                <div className="rounded-[var(--radius-lg)] border border-white/10 bg-navy-midnight/60 p-5">
                  <p className="mb-3 text-xs tracking-wider text-silver uppercase">
                    Main Horizontal Logo
                  </p>
                  <PKMLogo variant="horizontal" surface="dark" className="h-14 w-auto sm:h-16" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-[var(--radius-lg)] border border-white/10 bg-navy-midnight/60 p-4">
                    <p className="mb-3 text-xs tracking-wider text-silver uppercase">
                      Compact Logo
                    </p>
                    <PKMLogo variant="compact" surface="dark" className="h-10 w-auto" />
                  </div>
                  <div className="flex flex-col items-start justify-between rounded-[var(--radius-lg)] border border-white/10 bg-navy-midnight/60 p-4">
                    <p className="mb-3 text-xs tracking-wider text-silver uppercase">
                      Icon-Only Mark
                    </p>
                    <div className="flex items-center gap-4">
                      <BrandIcon size={54} surface="dark" />
                      <PKMWordmark showTagline size="sm" surface="dark" />
                    </div>
                  </div>
                </div>
              </div>
            </ThemeAwareSurface>

            {/* Light Surface Lockups */}
            <div className="flex flex-col justify-between gap-6 rounded-[var(--radius-xl)] border border-border-strong bg-white p-6 text-navy-midnight shadow-[var(--shadow-subtle)] sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#9A6D20]/35 bg-[#9A6D20]/10 px-3 py-1 font-display text-[0.7rem] font-semibold tracking-[0.16em] text-[#7A5416] uppercase">
                  Light Background Assets
                </span>
                <span className="font-mono text-xs text-[#526078]">#FFFFFF</span>
              </div>
              <div className="space-y-6">
                <div className="rounded-[var(--radius-lg)] border border-[#E2E8F0] bg-[#F5F7FB] p-5">
                  <p className="mb-3 text-xs tracking-wider text-[#526078] uppercase">
                    Main Horizontal Logo
                  </p>
                  <PKMLogo variant="horizontal" surface="light" className="h-14 w-auto sm:h-16" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-[var(--radius-lg)] border border-[#E2E8F0] bg-[#F5F7FB] p-4">
                    <p className="mb-3 text-xs tracking-wider text-[#526078] uppercase">
                      Compact Logo
                    </p>
                    <PKMLogo variant="compact" surface="light" className="h-10 w-auto" />
                  </div>
                  <div className="flex flex-col items-start justify-between rounded-[var(--radius-lg)] border border-[#E2E8F0] bg-[#F5F7FB] p-4">
                    <p className="mb-3 text-xs tracking-wider text-[#526078] uppercase">
                      Favicon &amp; Mark
                    </p>
                    <div className="flex items-center gap-4">
                      <BrandIcon size={54} surface="light" />
                      <Image
                        src="/icons/favicon.svg"
                        alt="PKM website favicon preview"
                        width={42}
                        height={42}
                        unoptimized
                        className="rounded-[10px] shadow-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ResponsiveGrid>

          {/* Original Uploaded Reference Image Card */}
          <Card className="overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="relative bg-navy-deep lg:col-span-6">
                <Image
                  src={BRAND_CONFIG.referenceImagePath}
                  alt="Original uploaded PKM CORPORATIONS brand reference banner"
                  width={1672}
                  height={941}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center gap-4 p-6 sm:p-8 lg:col-span-6">
                <Badge variant="gold" className="w-fit">
                  Mandatory Source Reference
                </Badge>
                <h3 className="font-display text-xl font-bold text-foreground">
                  Provenance &amp; Recreation Disclosure
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  The untouched uploaded banner is preserved at{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                    public/brand/pkm-reference-original.jpg
                  </code>
                  . Because the source image is a flattened raster JPG with a
                  bright skyline backdrop, all web SVG logos are{" "}
                  <strong className="text-foreground">
                    faithful vector-inspired recreations
                  </strong>{" "}
                  — not claimed as raw extracted vector originals.
                </p>
                <div className="rounded-[var(--radius-md)] border border-warning/30 bg-warning-soft p-3.5 text-xs leading-relaxed text-warning-foreground">
                  <strong>Official Division Override Applied:</strong> The reference
                  image displays <em>&ldquo;PKM MEN&apos;S CLOTHES&rdquo;</em>. Across
                  this entire platform, the official division name is{" "}
                  <strong>PKM Fashion &amp; Wholesale</strong>.
                </div>
              </div>
            </div>
          </Card>
        </Container>
      </Section>

      {/* -------------------------------------------------------------------
       * 3. Official Colour Tokens
       * ----------------------------------------------------------------- */}
      <Section id="tokens" tone="secondary" spacing="md">
        <Container className="space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="pkm-eyebrow">02 &bull; Colour System</p>
            <h2
              className="font-display font-bold text-foreground"
              style={{ fontSize: "var(--text-h1)" }}
            >
              Centralized Design Tokens
            </h2>
            <p className="text-muted-foreground">
              Every surface, border, text layer, status alert, and division
              accent draws from CSS variables defined in{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                styles/tokens/colors.css
              </code>{" "}
              and mapped into Tailwind CSS v4.
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-display text-sm font-semibold tracking-wider text-muted-foreground uppercase">
              Official Parent Palette
            </h3>
            <ResponsiveGrid cols={4} gap="sm">
              {CORE_SWATCHES.map((swatch) => (
                <Card key={swatch.hex} className="overflow-hidden">
                  <div
                    className="h-20 w-full border-b border-border"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-foreground">
                        {swatch.name}
                      </span>
                      <code className="font-mono text-xs text-muted-foreground">
                        {swatch.hex}
                      </code>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {swatch.role}
                    </p>
                  </div>
                </Card>
              ))}
            </ResponsiveGrid>
          </div>

          <div>
            <h3 className="mb-4 font-display text-sm font-semibold tracking-wider text-muted-foreground uppercase">
              Active Theme Semantic Tokens (Switch Theme Above to Verify)
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {SEMANTIC_SWATCHES.map((swatch) => (
                <div
                  key={swatch.token}
                  className="flex items-center gap-3 rounded-[var(--radius-md)] border border-border bg-card p-3"
                >
                  <span
                    className={`h-8 w-8 shrink-0 rounded-[var(--radius-sm)] border border-border-strong ${swatch.className}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {swatch.label}
                    </p>
                    <p className="truncate font-mono text-[0.65rem] text-muted-foreground">
                      {swatch.token}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* -------------------------------------------------------------------
       * 4. Typography Scale
       * ----------------------------------------------------------------- */}
      <Section id="typography" spacing="md">
        <Container className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="pkm-eyebrow">03 &bull; Typography</p>
            <h2
              className="font-display font-bold text-foreground"
              style={{ fontSize: "var(--text-h1)" }}
            >
              Executive Type Hierarchy
            </h2>
            <p className="text-muted-foreground">
              Display headings use <strong>Plus Jakarta Sans</strong> for clean
              architectural authority; body copy uses <strong>Inter</strong> for
              effortless reading; technical labels use{" "}
              <strong>JetBrains Mono</strong>.
            </p>
          </div>

          <Card className="divide-y divide-border overflow-hidden">
            {[
              {
                label: "Hero / Display",
                spec: "clamp(2.35rem, 4.6vw, 4rem) • Bold",
                sample: "ONE BRAND. MULTIPLE SOLUTIONS.",
                style: { fontSize: "var(--text-h1)", fontWeight: 700 },
                font: "font-display",
              },
              {
                label: "Section Heading (H2)",
                spec: "clamp(1.5rem, 2.5vw, 2.2rem) • SemiBold",
                sample: "Five Divisions Under One Parent Identity",
                style: { fontSize: "var(--text-h2)", fontWeight: 600 },
                font: "font-display",
              },
              {
                label: "Card Title (H3)",
                spec: "clamp(1.2rem, 1.6vw, 1.5rem) • SemiBold",
                sample: "PKM Fashion & Wholesale — Corporate Apparel",
                style: { fontSize: "var(--text-h3)", fontWeight: 600 },
                font: "font-display",
              },
              {
                label: "Body Copy",
                spec: "0.9375rem / 1.6 • Regular",
                sample:
                  "Built for individual customers and enterprise partners in Bengaluru, Karnataka, India. Every interaction prioritizes clarity, trust, and direct business communication.",
                style: { fontSize: "var(--text-body)" },
                font: "font-sans text-muted-foreground",
              },
              {
                label: "Eyebrow / Label",
                spec: "0.72rem • 0.2em Tracking • Uppercase",
                sample: "PKM CORPORATIONS • DESIGN SYSTEM TOKENS",
                style: {},
                font: "pkm-eyebrow",
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex flex-col gap-2 p-6 md:flex-row md:items-baseline md:gap-8"
              >
                <div className="w-56 shrink-0">
                  <p className="text-sm font-semibold text-foreground">
                    {row.label}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {row.spec}
                  </p>
                </div>
                <p className={`min-w-0 flex-1 ${row.font}`} style={row.style}>
                  {row.sample}
                </p>
              </div>
            ))}
          </Card>
        </Container>
      </Section>

      {/* -------------------------------------------------------------------
       * 5. Five Business Division Identities
       * ----------------------------------------------------------------- */}
      <Section id="divisions" tone="secondary" spacing="md">
        <Container className="space-y-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-2">
              <p className="pkm-eyebrow">04 &bull; Division Visual Identities</p>
              <h2
                className="font-display font-bold text-foreground"
                style={{ fontSize: "var(--text-h1)" }}
              >
                One Parent Brand. Five Divisions.
              </h2>
              <p className="text-muted-foreground">
                Each division maintains the parent navy-and-gold architecture
                while applying a disciplined secondary accent, icon, and
                dedicated poster visual.
              </p>
            </div>
            <Badge variant="gold">Official Names Verified</Badge>
          </div>

          <ResponsiveGrid cols={3} gap="md">
            {DIVISIONS.map((division) => (
              <DivisionCard
                key={division.id}
                division={division}
                onInspect={(item) => setSelectedDivision(item)}
              />
            ))}
          </ResponsiveGrid>

          <Card className="p-6">
            <h3 className="mb-4 font-display text-sm font-semibold tracking-wider text-muted-foreground uppercase">
              Compact DivisionBrand Lockups
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {DIVISIONS.map((division) => (
                <div
                  key={division.id}
                  className="rounded-[var(--radius-md)] border border-border bg-background-secondary p-3.5"
                >
                  <DivisionBrand divisionId={division.id} compact showCategory />
                </div>
              ))}
            </div>
          </Card>
        </Container>
      </Section>

      {/* -------------------------------------------------------------------
       * 6. Cinematic Media Foundation Preview
       * ----------------------------------------------------------------- */}
      <Section id="media" spacing="md">
        <Container className="space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="pkm-eyebrow">05 &bull; Media Foundation</p>
            <h2
              className="font-display font-bold text-foreground"
              style={{ fontSize: "var(--text-h1)" }}
            >
              Background Video &amp; Image Components
            </h2>
            <p className="text-muted-foreground">
              Built for MP4/WebM streaming, muted autoplay, inline mobile
              playback, poster-first fallbacks, lazy loading, accessible Pause
              controls, and live <code className="font-mono text-xs">prefers-reduced-motion</code> support.
              Temporary architectural SVG placeholders are shown until licensed
              media is approved.
            </p>
          </div>

          <ResponsiveGrid cols={2} gap="md">
            <BackgroundVideo
              poster="/images/divisions/technologies-poster.svg"
              posterAlt="PKM Technologies media placeholder"
              lazy
              overlay="navy"
              className="aspect-[16/9] rounded-[var(--radius-lg)] border border-border"
            >
              <div className="flex h-full flex-col justify-between p-6">
                <Badge variant="info" className="w-fit border-white/20 bg-navy-deep/75 text-white">
                  BackgroundVideo &bull; Lazy + Poster Fallback
                </Badge>
                <div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    Poster-First Safe Playback
                  </h3>
                  <p className="mt-1 text-sm text-silver">
                    Drops straight to the poster when no approved video source is
                    attached, playback fails, or reduced motion is enabled.
                  </p>
                </div>
              </div>
            </BackgroundVideo>

            <BackgroundImage
              src="/images/divisions/realty-poster.svg"
              alt="PKM Realty architectural placeholder"
              overlay="royal"
              className="aspect-[16/9] rounded-[var(--radius-lg)]"
            >
              <Badge variant="success" className="mb-3 w-fit border-white/20 bg-navy-deep/75 text-white">
                BackgroundImage &bull; Royal Overlay
              </Badge>
              <h3 className="font-display text-xl font-semibold text-white">
                Architectural Overlay Presets
              </h3>
              <p className="mt-1 text-sm text-silver">
                Consistent legibility scrims protect headings and CTAs across
                every division backdrop.
              </p>
            </BackgroundImage>
          </ResponsiveGrid>

          <ResponsiveGrid cols={3} gap="md">
            <ImageWithOverlay
              src="/images/divisions/events-poster.svg"
              alt="PKM Events backdrop placeholder"
              overlay="bottom-fade"
            >
              <div className="flex h-full items-end p-5">
                <div>
                  <p className="text-xs font-medium tracking-wider text-gold-bright uppercase">
                    ImageWithOverlay
                  </p>
                  <p className="font-display text-base font-semibold text-white">
                    PKM Events Atmosphere
                  </p>
                </div>
              </div>
            </ImageWithOverlay>

            <ImageWithOverlay
              src="/images/divisions/catering-poster.svg"
              alt="PKM Catering backdrop placeholder"
              overlay="navy"
            >
              <div className="flex h-full items-end p-5">
                <div>
                  <p className="text-xs font-medium tracking-wider text-gold-bright uppercase">
                    ImageWithOverlay
                  </p>
                  <p className="font-display text-base font-semibold text-white">
                    PKM Catering Hospitality
                  </p>
                </div>
              </div>
            </ImageWithOverlay>

            <div className="aspect-[16/9] overflow-hidden rounded-[var(--radius-lg)] border border-border">
              <MediaFallback
                kind="video"
                title="MediaFallback State"
                description="Shown automatically if a video or image URL fails to load."
              />
            </div>
          </ResponsiveGrid>
        </Container>
      </Section>

      {/* -------------------------------------------------------------------
       * 7. Reusable UI Component Library
       * ----------------------------------------------------------------- */}
      <Section id="components" tone="secondary" spacing="md">
        <Container className="space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="pkm-eyebrow">06 &bull; Component Library</p>
            <h2
              className="font-display font-bold text-foreground"
              style={{ fontSize: "var(--text-h1)" }}
            >
              Reusable UI Primitives
            </h2>
            <p className="text-muted-foreground">
              Accessible shadcn/ui + Radix primitives wired to PKM tokens and
              tested across both dark and light modes.
            </p>
          </div>

          <ResponsiveGrid cols={2} gap="md">
            {/* Buttons, IconButtons, Badges, Tooltip, Dropdown, Modal */}
            <Card>
              <CardHeader>
                <CardTitle>Actions &amp; Overlays</CardTitle>
                <CardDescription>
                  Buttons, badges, accessible dropdown menu, tooltip, and modal dialog.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-wrap gap-2.5">
                  <Button variant="primary">Primary</Button>
                  <Button variant="gold">Executive Gold</Button>
                  <Button variant="navy">Parent Navy</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="gold">Gold</Badge>
                  <Badge variant="primary">Primary</Badge>
                  <Badge variant="success">Success</Badge>
                  <Badge variant="warning">Warning</Badge>
                  <Badge variant="error">Error</Badge>
                  <Badge variant="info">Info</Badge>
                </div>

                <Divider variant="gold" label="Interactive Controls" />

                <div className="flex flex-wrap items-center gap-3">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <IconButton aria-label="Information tooltip">
                        <Info className="h-4 w-4" aria-hidden="true" />
                      </IconButton>
                    </TooltipTrigger>
                    <TooltipContent>
                      Zero online payments — direct enquiry &amp; quotation only.
                    </TooltipContent>
                  </Tooltip>

                  <Dropdown>
                    <DropdownTrigger asChild>
                      <Button variant="outline" size="sm">
                        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                        Division Menu
                      </Button>
                    </DropdownTrigger>
                    <DropdownContent align="start">
                      <DropdownLabel>PKM Divisions</DropdownLabel>
                      <DropdownSeparator />
                      {DIVISIONS.map((division) => (
                        <DropdownItem
                          key={division.id}
                          onSelect={() => setSelectedDivision(division)}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: division.accentToken }}
                          />
                          {division.name}
                        </DropdownItem>
                      ))}
                    </DropdownContent>
                  </Dropdown>

                  <Modal>
                    <ModalTrigger asChild>
                      <Button variant="gold" size="sm">
                        Open Sample Modal
                      </Button>
                    </ModalTrigger>
                    <ModalContent>
                      <ModalHeader>
                        <ModalTitle>PKM Modal Component</ModalTitle>
                        <ModalDescription>
                          Built on Radix Dialog with full focus trapping, Escape
                          key dismissal, and theme-aware surfaces.
                        </ModalDescription>
                      </ModalHeader>
                      <div className="rounded-[var(--radius-md)] border border-border bg-background-secondary p-4 text-sm text-muted-foreground">
                        Ready for future Phase 2+ enquiry previews, division
                        quick-info dialogs, and quotation confirmations.
                      </div>
                      <ModalFooter>
                        <ModalClose asChild>
                          <Button variant="secondary">Close</Button>
                        </ModalClose>
                        <ModalClose asChild>
                          <Button variant="primary">Acknowledge</Button>
                        </ModalClose>
                      </ModalFooter>
                    </ModalContent>
                  </Modal>
                </div>
              </CardContent>
            </Card>

            {/* Form Inputs */}
            <Card>
              <CardHeader>
                <CardTitle>Form Foundation</CardTitle>
                <CardDescription>
                  Inputs styled for future non-payment business enquiry &amp;
                  quotation workflows (static demo only — no submission).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="demo-name"
                      className="text-xs font-medium text-foreground"
                    >
                      Contact Name
                    </label>
                    <Input id="demo-name" placeholder="Enter your full name" />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="demo-division"
                      className="text-xs font-medium text-foreground"
                    >
                      Division
                    </label>
                    <Select defaultValue="technologies">
                      <SelectTrigger id="demo-division">
                        <SelectValue placeholder="Choose division" />
                      </SelectTrigger>
                      <SelectContent>
                        {DIVISIONS.map((division) => (
                          <SelectItem key={division.id} value={division.id}>
                            {division.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="demo-notes"
                    className="text-xs font-medium text-foreground"
                  >
                    Enquiry Message (Preview)
                  </label>
                  <Textarea
                    id="demo-notes"
                    placeholder="Describe your requirement for a direct business quotation..."
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-foreground">
                    Preferred Contact Channel
                  </p>
                  <RadioGroup
                    value={selectedContactChannel}
                    onValueChange={setSelectedContactChannel}
                    className="flex flex-wrap gap-5"
                  >
                    {[
                      { value: "whatsapp", label: "WhatsApp" },
                      { value: "call", label: "Phone Call" },
                      { value: "email", label: "Email Quotation" },
                    ].map((opt) => (
                      <label
                        key={opt.value}
                        className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground"
                      >
                        <RadioGroupItem value={opt.value} />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-muted-foreground">
                  <Checkbox
                    checked={checkedConsent}
                    onCheckedChange={(v) => setCheckedConsent(v === true)}
                  />
                  <span>
                    Demonstrates accessible checkbox state (no data is stored in Phase 1).
                  </span>
                </label>
              </CardContent>
            </Card>
          </ResponsiveGrid>

          {/* States & Skeletons */}
          <ResponsiveGrid cols={4} gap="md">
            <Card className="p-5">
              <p className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Skeleton Placeholder
              </p>
              <div className="space-y-2.5">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="mt-3 h-9 w-28" />
              </div>
            </Card>
            <LoadingState
              title="LoadingState"
              description="Theme-aware accessible busy indicator."
            />
            <EmptyState
              title="EmptyState"
              description="Prepared for empty enquiries or catalogues."
            />
            <ErrorState
              title="ErrorState"
              description="Clear alert feedback for recoverable errors."
            />
          </ResponsiveGrid>
        </Container>
      </Section>

      {/* -------------------------------------------------------------------
       * 8. Supabase & Vercel Foundation Status + Strict Zero-Payment Notice
       * ----------------------------------------------------------------- */}
      <Section id="architecture" spacing="md">
        <Container className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="pkm-eyebrow">07 &bull; Architecture Readiness</p>
            <h2
              className="font-display font-bold text-foreground"
              style={{ fontSize: "var(--text-h1)" }}
            >
              Production-Ready Foundation
            </h2>
            <p className="text-muted-foreground">
              Clean separation between browser code, server-only boundaries,
              environment variables, and deployment targets.
            </p>
          </div>

          <ResponsiveGrid cols={3} gap="md">
            <Card>
              <CardHeader>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-primary/30 bg-primary/10 text-primary">
                  <Database className="h-5 w-5" aria-hidden="true" />
                </span>
                <CardTitle className="pt-2">Supabase Preparation</CardTitle>
                <CardDescription>
                  Typed client/server factories in <code className="font-mono text-xs">lib/supabase/</code>.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-border bg-background-secondary px-3 py-2">
                  <span>Status</span>
                  <Badge variant={supabaseStatus.configured ? "success" : "warning"}>
                    {supabaseStatus.configured ? "Env Detected" : "Unconfigured (Phase 1)"}
                  </Badge>
                </div>
                <p>{supabaseStatus.message}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-gold/35 bg-gold-soft text-gold-foreground">
                  <CloudUpload className="h-5 w-5" aria-hidden="true" />
                </span>
                <CardTitle className="pt-2">Vercel Readiness</CardTitle>
                <CardDescription>
                  App Router, strict TypeScript, static assets, zero hardcoded localhost origins.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-muted-foreground">
                <ul className="space-y-1.5">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
                    <span><code className="font-mono">.env.example</code> provided (no secrets committed)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
                    <span>Not deployed &mdash; awaiting explicit approval</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-success/30 bg-success-soft text-success-foreground">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <CardTitle className="pt-2">No Payment Processing</CardTitle>
                <CardDescription>
                  Strict architectural exclusion across all 12 phases.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-muted-foreground">
                <p>
                  No Razorpay, Stripe, checkout, UPI, card collection, or
                  transaction modules exist. All business operates via direct
                  contact, call, WhatsApp, enquiry, and formal quotation.
                </p>
                <div className="flex items-center gap-1.5 text-foreground">
                  <Layers className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span className="font-medium">Phase 2 has NOT started</span>
                </div>
              </CardContent>
            </Card>
          </ResponsiveGrid>
        </Container>
      </Section>

      {/* Division Token Inspector Modal */}
      <Modal
        open={Boolean(selectedDivision)}
        onOpenChange={(open) => {
          if (!open) setSelectedDivision(null);
        }}
      >
        {selectedDivision && (
          <ModalContent>
            <ModalHeader>
              <DivisionBrand divisionId={selectedDivision.id} showCategory />
              <ModalTitle className="sr-only">{selectedDivision.name} tokens</ModalTitle>
              <ModalDescription className="pt-2">
                {selectedDivision.description}
              </ModalDescription>
            </ModalHeader>
            <div className="space-y-3 rounded-[var(--radius-md)] border border-border bg-background-secondary p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Accent Token</span>
                <code className="font-mono text-foreground">{selectedDivision.accentToken}</code>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Soft Tint Token</span>
                <code className="font-mono text-foreground">{selectedDivision.accentSoftToken}</code>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Reserved Route</span>
                <code className="font-mono text-foreground">{selectedDivision.futureHref}</code>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Poster Placeholder</span>
                <code className="font-mono text-foreground">{selectedDivision.posterPath}</code>
              </div>
            </div>
            <ModalFooter>
              <ModalClose asChild>
                <Button variant="primary">Done</Button>
              </ModalClose>
            </ModalFooter>
          </ModalContent>
        )}
      </Modal>
    </main>
  );
}
