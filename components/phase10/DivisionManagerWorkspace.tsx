"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BarChart3,
  Bell,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  Inbox,
  Layers,
  LayoutDashboard,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import type { DivisionWorkspaceConfig } from "@/lib/phase10/divisions";
import { StaffEnquiriesClient } from "@/components/phase7/StaffEnquiriesClient";
import { StaffLeadsClient } from "@/components/phase7/StaffLeadsClient";
import { StaffQuotationsClient } from "@/components/phase7/StaffQuotationsClient";
import { NotificationsClient } from "@/components/phase7/NotificationsClient";
import { ManagerOverviewTab } from "./ManagerOverviewTab";
import { ManagerCatalogueTab } from "./ManagerCatalogueTab";
import { ManagerStaffTab } from "./ManagerStaffTab";
import { ManagerTasksTab } from "./ManagerTasksTab";
import { ManagerReportsTab } from "./ManagerReportsTab";

export interface DivisionManagerWorkspaceProps {
  config: DivisionWorkspaceConfig;
  userName: string;
  roleLabel: string;
  isCentralAdmin: boolean;
  canMutateDivisionData: boolean;
}

type TabKey =
  | "overview"
  | "enquiries"
  | "leads"
  | "quotations"
  | "catalogue"
  | "staff"
  | "tasks"
  | "reports"
  | "notifications";

export function DivisionManagerWorkspace({
  config,
  userName,
  roleLabel,
  isCentralAdmin,
  canMutateDivisionData,
}: DivisionManagerWorkspaceProps) {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabKey | null) ?? "overview";
  const [tab, setTab] = React.useState<TabKey>(initialTab);

  const navItems: Array<{ id: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "enquiries", label: "Enquiries", icon: Inbox },
    { id: "leads", label: "Leads", icon: Target },
    { id: "quotations", label: "Quotations", icon: FileSpreadsheet },
    { id: "catalogue", label: config.catalogueLabel, icon: Layers },
    { id: "staff", label: "Staff", icon: Users },
    { id: "tasks", label: "Tasks", icon: ClipboardList },
    { id: "reports", label: "Reports & CSV", icon: BarChart3 },
    { id: "notifications", label: "Notifications", icon: Bell },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", config.accentClass)}>
              <span className={cn("h-2 w-2 rounded-full", config.accentDotClass)} aria-hidden="true" />
              {config.name} Workspace
            </span>
            <Badge variant="gold">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {roleLabel}
            </Badge>
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            {config.name} Manager Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            {config.tagline} &bull; Signed in as {userName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href={config.catalogueRoute}>
              Public Catalogue
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
          {isCentralAdmin && (
            <Button asChild size="sm" variant="gold">
              <Link href="/admin">Central Admin</Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[230px_1fr]">
        {/* Sidebar navigation (horizontal wrap on mobile, sticky column on desktop) */}
        <aside aria-label={`${config.name} manager navigation`}>
          <Card className="p-2.5 lg:sticky lg:top-24">
            <nav className="flex flex-wrap gap-1 lg:flex-col">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "inline-flex min-h-9 items-center gap-2 rounded-[var(--radius-md)] border px-3 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-full",
                      active
                        ? "border-gold/40 bg-gold-soft text-gold-foreground"
                        : "border-transparent text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </Card>
        </aside>

        {/* Active division workspace panel */}
        <div className="min-w-0 space-y-5">
          {tab === "overview" && (
            <ManagerOverviewTab
              config={config}
              onNavigateTab={(next) => setTab(next as TabKey)}
            />
          )}
          {tab === "enquiries" && (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                {config.workflowLabels.enquiries} — strictly scoped to your authorized division permissions.
              </p>
              <StaffEnquiriesClient isCentralAdmin={isCentralAdmin} defaultDivisionSlug={config.slug} />
            </div>
          )}
          {tab === "leads" && (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                {config.workflowLabels.leads} — manage status, follow-up dates, and internal notes.
              </p>
              <StaffLeadsClient isCentralAdmin={isCentralAdmin} defaultDivisionSlug={config.slug} />
            </div>
          )}
          {tab === "quotations" && (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Direct business quotations (not payment requests). PDFs exclude internal staff notes.
              </p>
              <StaffQuotationsClient isCentralAdmin={isCentralAdmin} defaultDivisionSlug={config.slug} />
            </div>
          )}
          {tab === "catalogue" && (
            <ManagerCatalogueTab config={config} canMutate={canMutateDivisionData} />
          )}
          {tab === "staff" && <ManagerStaffTab config={config} />}
          {tab === "tasks" && <ManagerTasksTab config={config} />}
          {tab === "reports" && <ManagerReportsTab config={config} />}
          {tab === "notifications" && <NotificationsClient />}
        </div>
      </div>
    </div>
  );
}
