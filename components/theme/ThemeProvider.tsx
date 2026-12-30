"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { MotionConfig } from "framer-motion";
import { TooltipProvider } from "@radix-ui/react-tooltip";

/**
 * Keeps `<meta name="color-scheme">` aligned with the active theme override
 * so native scrollbars, form controls, and browser surfaces stay synchronized.
 */
function ColorSchemeMetaSync() {
  const { theme } = useTheme();

  React.useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="color-scheme"]'
    );
    if (!meta) return;
    if (theme === "dark") {
      meta.content = "dark";
    } else if (theme === "light") {
      meta.content = "light";
    } else {
      meta.content = "light dark";
    }
  }, [theme]);

  return null;
}

export interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      enableColorScheme
      storageKey="pkm-theme"
    >
      <ColorSchemeMetaSync />
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={180}>{children}</TooltipProvider>
      </MotionConfig>
    </NextThemesProvider>
  );
}
