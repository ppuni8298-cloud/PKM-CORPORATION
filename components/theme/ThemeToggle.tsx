"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun, Check } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/utils/cn";

export interface ThemeToggleProps {
  variant?: "menu" | "segmented" | "button";
  className?: string;
}

const emptySubscribe = () => () => {};
function useIsMounted() {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

/**
 * Accessible theme management control supporting:
 * - Light mode
 * - Dark mode
 * - System theme detection (default)
 *
 * Uses `useSyncExternalStore` so server and initial client markup match
 * with zero hydration mismatch warnings.
 */
export function ThemeToggle({ variant = "menu", className }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme, systemTheme } = useTheme();
  const mounted = useIsMounted();

  const currentTheme = mounted ? (theme ?? "system") : "system";
  const activeResolved = mounted ? (resolvedTheme ?? "dark") : undefined;

  if (variant === "segmented") {
    const options = [
      { value: "light", label: "Light", icon: Sun },
      { value: "dark", label: "Dark", icon: Moon },
      {
        value: "system",
        label:
          mounted && systemTheme ? `System (${systemTheme})` : "System",
        icon: Monitor,
      },
    ] as const;

    return (
      <div
        role="radiogroup"
        aria-label="Color theme preference"
        className={cn(
          "inline-flex flex-wrap items-center gap-1 rounded-[var(--radius-md)] border border-border bg-muted p-1",
          className
        )}
      >
        {options.map((option) => {
          const Icon = option.icon;
          const active = currentTheme === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(option.value)}
              className={cn(
                "inline-flex min-h-9 items-center gap-2 rounded-[var(--radius-sm)] px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === "button") {
    const nextTheme = activeResolved === "dark" ? "light" : "dark";
    const label =
      activeResolved === "dark"
        ? "Switch to light mode"
        : "Switch to dark mode";

    return (
      <button
        type="button"
        onClick={() => setTheme(nextTheme)}
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border bg-card text-foreground transition-colors hover:border-border-strong hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className
        )}
      >
        <Sun
          className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0"
          aria-hidden="true"
        />
        <Moon
          className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100"
          aria-hidden="true"
        />
        <span className="sr-only">{label}</span>
      </button>
    );
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={
            mounted
              ? currentTheme === "system"
                ? "System theme — change color theme"
                : currentTheme === "dark"
                  ? "Dark theme — change color theme"
                  : "Light theme — change color theme"
              : "Theme — change color theme"
          }
          className={cn(
            "inline-flex h-10 items-center gap-2 rounded-[var(--radius-md)] border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className
          )}
        >
          <span className="relative flex h-4 w-4 items-center justify-center">
            <Sun
              className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0"
              aria-hidden="true"
            />
            <Moon
              className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100"
              aria-hidden="true"
            />
          </span>
          <span className="hidden sm:inline">
            {mounted
              ? currentTheme === "system"
                ? "System"
                : currentTheme === "dark"
                  ? "Dark"
                  : "Light"
              : "Theme"}
          </span>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-[11rem] rounded-[var(--radius-md)] border border-border bg-popover p-1.5 text-popover-foreground shadow-[var(--shadow-elevated)]"
        >
          {[
            { value: "light", label: "Light", icon: Sun },
            { value: "dark", label: "Dark", icon: Moon },
            {
              value: "system",
              label:
                mounted && systemTheme
                  ? `System (${systemTheme})`
                  : "System",
              icon: Monitor,
            },
          ].map((item) => {
            const Icon = item.icon;
            const selected = currentTheme === item.value;
            return (
              <DropdownMenu.Item
                key={item.value}
                onSelect={() => setTheme(item.value)}
                className={cn(
                  "flex cursor-pointer select-none items-center justify-between gap-3 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground",
                  selected && "font-medium text-foreground"
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  {item.label}
                </span>
                {selected && (
                  <Check className="h-4 w-4 text-gold" aria-hidden="true" />
                )}
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
