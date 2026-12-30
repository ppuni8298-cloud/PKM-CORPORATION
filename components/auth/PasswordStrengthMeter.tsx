"use client";

import * as React from "react";
import { Check, Circle } from "lucide-react";
import { evaluatePasswordStrength } from "@/lib/auth/validation";
import { cn } from "@/lib/utils/cn";

export function PasswordStrengthMeter({ password }: { password: string }) {
  if (!password) return null;

  const strength = evaluatePasswordStrength(password);
  const barColors = [
    "bg-error",
    "bg-error",
    "bg-warning",
    "bg-info",
    "bg-success",
  ];

  const items = [
    { key: "length", label: "At least 8 characters", ok: strength.checks.length },
    {
      key: "case",
      label: "Uppercase and lowercase letters",
      ok: strength.checks.lowercase && strength.checks.uppercase,
    },
    { key: "number", label: "At least one number", ok: strength.checks.number },
    {
      key: "extra",
      label: "Symbol or 12+ characters (recommended)",
      ok: strength.checks.symbol || password.length >= 12,
    },
  ];

  return (
    <div className="space-y-2.5 rounded-[var(--radius-md)] border border-border bg-secondary/50 p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-muted-foreground">Password strength</span>
        <span
          className={cn(
            "font-semibold",
            strength.score <= 1 && "text-error-foreground",
            strength.score === 2 && "text-warning",
            strength.score === 3 && "text-info",
            strength.score === 4 && "text-success"
          )}
        >
          {strength.label}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={cn(
              "h-1.5 rounded-full transition-colors duration-200",
              strength.score >= step ? barColors[strength.score] : "bg-border"
            )}
          />
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-1 pt-0.5 text-[0.72rem] sm:grid-cols-2">
        {items.map((item) => (
          <li
            key={item.key}
            className={cn(
              "flex items-center gap-1.5",
              item.ok ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {item.ok ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
            ) : (
              <Circle className="h-3 w-3 shrink-0 text-border-strong" aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
