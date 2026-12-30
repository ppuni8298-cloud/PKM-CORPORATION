"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Loader2, RefreshCw, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { ALL_APP_ROLES, ROLE_LABELS } from "@/lib/auth/roles";
import type { AppRole } from "@/lib/supabase/types";

interface AdminUserItem {
  id: string;
  full_name: string;
  email: string;
  company_name: string | null;
  phone: string | null;
  role: AppRole;
  assigned_division_id: string | null;
  division_name: string | null;
  customer_type: "individual" | "business";
  is_active: boolean;
  created_at: string;
}

export interface AdminUsersClientProps {
  initialRole?: string;
}

export function AdminUsersClient({ initialRole = "all" }: AdminUsersClientProps) {
  const [items, setItems] = React.useState<AdminUserItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [roleFilter, setRoleFilter] = React.useState(initialRole || "all");
  const [search, setSearch] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (roleFilter && roleFilter !== "all") qs.set("role", roleFilter);
      if (search.trim()) qs.set("search", search.trim());
      const res = await fetch(`/api/admin/users?${qs.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load user directory.");
      } else {
        setItems(json.data.items ?? []);
      }
    } catch {
      setError("Network error while loading user directory.");
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  function roleBadgeVariant(role: AppRole): "gold" | "primary" | "info" | "default" {
    if (role === "super_admin") return "gold";
    if (role === "operations_admin" || role === "verification_admin") return "primary";
    if (role === "division_manager" || role === "security_auditor") return "info";
    return "default";
  }

  return (
    <div className="space-y-5">
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              aria-label="Search users by name, email, or company"
              placeholder="Search name, email, or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-11 rounded-[var(--radius-md)] border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">All Roles</option>
              {ALL_APP_ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
            <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </div>
      </Card>

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading users &amp; staff directory...
        </Card>
      ) : error ? (
        <ErrorState
          title="Unable to load directory"
          description={error}
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => void load()}>
              Retry
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No matching accounts"
          description="No customer or staff profiles matched the current search and role filters."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-secondary/40 text-muted-foreground">
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-3 py-3 font-medium">Role</th>
                  <th className="px-3 py-3 font-medium">Division Scope</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {items.map((u) => (
                  <tr key={u.id} className="hover:bg-accent/35">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-foreground">{u.full_name}</p>
                      <p className="text-[0.72rem] text-muted-foreground">{u.email || "—"}</p>
                      {u.company_name && (
                        <p className="text-[0.7rem] text-muted-foreground">{u.company_name}</p>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant={roleBadgeVariant(u.role)}>
                        {ROLE_LABELS[u.role] ?? u.role}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">
                      {u.role === "division_manager"
                        ? u.division_name ?? "Unassigned"
                        : u.role === "customer"
                        ? "Customer Portal"
                        : "All Divisions"}
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant={u.is_active ? "success" : "error"}>
                        {u.is_active ? "Active" : "Disabled"}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">
                      {new Date(u.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/users/${u.id}`}>
                          Inspect
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
