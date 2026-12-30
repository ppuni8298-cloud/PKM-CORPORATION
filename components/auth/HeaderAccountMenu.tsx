"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, LogOut, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "@/components/ui/dropdown";

interface MeState {
  authenticated: boolean;
  user: {
    fullName: string;
    email: string;
    role: string;
    avatarUrl: string | null;
  } | null;
}

export function HeaderAccountMenu() {
  const router = useRouter();
  const [state, setState] = React.useState<MeState>({
    authenticated: false,
    user: null,
  });

  React.useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json?.ok && json.data) {
          setState(json.data as MeState);
        }
      })
      .catch(() => {
        // Keep silent unauthenticated fallback
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    setState({ authenticated: false, user: null });
    router.replace("/login?notice=logged-out");
    router.refresh();
  }

  if (!state.authenticated || !state.user) {
    return (
      <Button
        asChild
        size="sm"
        variant="outline"
        className="hidden md:inline-flex"
      >
        <Link href="/login">
          <User className="h-3.5 w-3.5" aria-hidden="true" />
          Sign In
        </Link>
      </Button>
    );
  }

  const initials = state.user.fullName
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <button
          type="button"
          aria-label="Open account menu"
          className="hidden h-9 items-center gap-2 rounded-full border border-border bg-card pr-3 pl-1 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:inline-flex"
        >
          {state.user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={state.user.avatarUrl}
              alt=""
              className="h-7 w-7 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-midnight text-[0.68rem] font-semibold text-gold">
              {initials || "PK"}
            </span>
          )}
          <span className="max-w-[7rem] truncate">{state.user.fullName}</span>
        </button>
      </DropdownTrigger>
      <DropdownContent align="end" className="min-w-[14rem]">
        <DropdownLabel className="space-y-0.5">
          <p className="truncate font-semibold text-foreground">
            {state.user.fullName}
          </p>
          <p className="truncate text-[0.72rem] font-normal text-muted-foreground">
            {state.user.email}
          </p>
        </DropdownLabel>
        <DropdownSeparator />
        <DropdownItem asChild>
          <Link href="/account" className="flex items-center gap-2">
            <UserCircle className="h-4 w-4" aria-hidden="true" />
            <span>My Account</span>
          </Link>
        </DropdownItem>
        <DropdownSeparator />
        <DropdownItem
          onSelect={() => {
            void handleSignOut();
          }}
          className="flex cursor-pointer items-center gap-2 text-error-foreground focus:text-error-foreground"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign Out</span>
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
