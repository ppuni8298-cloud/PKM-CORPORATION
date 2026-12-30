"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  Bookmark,
  Building2,
  FileSpreadsheet,
  FolderLock,
  Inbox,
  Layers,
  LayoutDashboard,
  ScrollText,
  Settings,
  Target,
  User,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface WorkspaceNavProps {
  mode: "customer" | "staff";
}

const CUSTOMER_LINKS = [
  { href: "/account", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/account/profile", label: "Profile", icon: User, exact: false },
  { href: "/account/enquiries", label: "My Enquiries", icon: Inbox, exact: false },
  { href: "/account/quotations", label: "My Quotations", icon: FileSpreadsheet, exact: false },
  { href: "/account/documents", label: "Documents", icon: FolderLock, exact: false },
  { href: "/account/saved", label: "Saved Items", icon: Bookmark, exact: false },
  { href: "/account/notifications", label: "Notifications", icon: Bell, exact: false },
];

const STAFF_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/divisions", label: "Divisions", icon: Building2, exact: false },
  { href: "/admin/users", label: "Users & Staff", icon: Users, exact: false },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, exact: false },
  { href: "/admin/leads", label: "Leads", icon: Target, exact: false },
  { href: "/admin/quotations", label: "Quotations", icon: FileSpreadsheet, exact: false },
  { href: "/admin/catalogue", label: "Catalogue", icon: Layers, exact: false },
  { href: "/admin/reports", label: "Reports", icon: BarChart3, exact: false },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText, exact: false },
  { href: "/admin/notifications", label: "Notifications", icon: Bell, exact: false },
  { href: "/admin/settings", label: "Settings", icon: Settings, exact: false },
];

export function WorkspaceNav({ mode }: WorkspaceNavProps) {
  const pathname = usePathname();
  const links = mode === "staff" ? STAFF_LINKS : CUSTOMER_LINKS;

  return (
    <nav
      aria-label={mode === "staff" ? "Central admin navigation" : "Customer account navigation"}
      className="flex flex-wrap items-center gap-1.5 border-b border-border pb-4"
    >
      {links.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-md)] border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "border-gold/40 bg-gold-soft text-gold-foreground"
                : "border-transparent bg-secondary/50 text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground"
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
