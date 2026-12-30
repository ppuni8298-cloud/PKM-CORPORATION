import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { resolveSiteUrl } from "@/lib/config/env";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = resolveSiteUrl();

export const metadata: Metadata = {
  title: {
    default: `${BRAND_CONFIG.companyName} — ${BRAND_CONFIG.tagline}`,
    template: `%s | ${BRAND_CONFIG.companyName}`,
  },
  description: `${BRAND_CONFIG.companyName} unites five business divisions—PKM Technologies, PKM Events, PKM Catering, PKM Realty, and PKM Fashion & Wholesale—under one parent corporate brand in ${BRAND_CONFIG.location}.`,
  keywords: [
    "PKM CORPORATIONS",
    "PKM Technologies",
    "PKM Events",
    "PKM Catering",
    "PKM Realty",
    "PKM Fashion & Wholesale",
    "Bengaluru corporate group",
    "multi-division business solutions",
  ],
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: BRAND_CONFIG.companyName,
    title: `${BRAND_CONFIG.companyName} — ${BRAND_CONFIG.tagline}`,
    description:
      "One parent corporate brand uniting technology, events, catering, real estate, and fashion & wholesale divisions in Bengaluru, Karnataka, India.",
    images: [
      {
        url: "/brand/pkm-reference-original.jpg",
        width: 1672,
        height: 941,
        alt: "PKM CORPORATIONS brand identity",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_CONFIG.companyName} — ${BRAND_CONFIG.tagline}`,
    description:
      "One corporate brand. Five specialized divisions serving individuals and enterprises.",
    images: ["/brand/pkm-reference-original.jpg"],
  },
  icons: {
    icon: [{ url: "/icons/favicon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#071426" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
