import * as React from "react";
import { AlertTriangle, Inbox, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface StateBlockProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function LoadingState({
  title = "Loading content",
  description = "Please wait while PKM prepares this section.",
  className,
}: Partial<StateBlockProps>) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-border bg-card px-6 py-10 text-center",
        className
      )}
    >
      <Loader2
        className="h-6 w-6 text-primary motion-safe:animate-spin"
        aria-hidden="true"
      />
      <p className="mt-3 font-display text-sm font-semibold text-foreground">
        {title}
      </p>
      {description && (
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: StateBlockProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-background-secondary px-6 py-10 text-center",
        className
      )}
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </span>
      <h4 className="mt-3 font-display text-base font-semibold text-foreground">
        {title}
      </h4>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  action,
  className,
}: StateBlockProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-error/30 bg-error-soft px-6 py-10 text-center",
        className
      )}
    >
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-error/30 bg-card text-error">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </span>
      <h4 className="mt-3 font-display text-base font-semibold text-foreground">
        {title}
      </h4>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
