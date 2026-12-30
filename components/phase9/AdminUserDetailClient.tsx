"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { ALL_APP_ROLES, ROLE_LABELS } from "@/lib/auth/roles";
import type { AppRole } from "@/lib/supabase/types";

interface UserProfileDetail {
  id: string;
  full_name: string;
  email: string;
  company_name: string | null;
  phone: string | null;
  address_line: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  customer_type: "individual" | "business";
  role: AppRole;
  assigned_division_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface DivisionOption {
  id: string;
  slug: string;
  name: string;
}

interface UserEnquirySummary {
  id: string;
  reference_code: string;
  status: string;
  created_at: string;
}

export interface AdminUserDetailClientProps {
  userId: string;
  currentAdminId: string;
  isSuperAdmin: boolean;
}

export function AdminUserDetailClient({
  userId,
  currentAdminId,
  isSuperAdmin,
}: AdminUserDetailClientProps) {
  const [user, setUser] = React.useState<UserProfileDetail | null>(null);
  const [divisions, setDivisions] = React.useState<DivisionOption[]>([]);
  const [enquiries, setEnquiries] = React.useState<UserEnquirySummary[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [role, setRole] = React.useState<AppRole>("customer");
  const [assignedDivisionId, setAssignedDivisionId] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load user profile.");
      } else {
        const u = json.data.user as UserProfileDetail;
        setUser(u);
        setDivisions(json.data.divisions ?? []);
        setEnquiries(json.data.enquiries ?? []);
        setRole(u.role);
        setAssignedDivisionId(u.assigned_division_id ?? "");
        setIsActive(u.is_active);
      }
    } catch {
      setError("Network error while loading user details.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  async function savePermissions(e: React.FormEvent) {
    e.preventDefault();
    if (!isSuperAdmin) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          assignedDivisionId: role === "division_manager" ? assignedDivisionId || null : null,
          isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ type: "err", text: json?.error?.message ?? "Permission update failed." });
      } else {
        setFeedback({ type: "ok", text: "Permissions updated and recorded in audit log." });
        await load();
      }
    } catch {
      setFeedback({ type: "err", text: "Network error saving permissions." });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
        Loading user profile...
      </Card>
    );
  }

  if (error || !user) {
    return (
      <ErrorState
        title="User not available"
        description={error ?? "Profile could not be found."}
        action={
          <Button asChild size="sm" variant="outline">
            <Link href="/admin/users">Back to Users</Link>
          </Button>
        }
      />
    );
  }

  const isSelf = user.id === currentAdminId;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/users">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Directory
          </Link>
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={user.is_active ? "success" : "error"}>
            {user.is_active ? "Active Account" : "Deactivated"}
          </Badge>
          <Badge variant="gold">{ROLE_LABELS[user.role] ?? user.role}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="space-y-4 p-5 lg:col-span-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">
              {user.full_name}
            </h2>
            <p className="text-xs text-muted-foreground">{user.email || "No email on record"}</p>
          </div>

          <dl className="grid grid-cols-1 gap-3 border-t border-border pt-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Account Type</dt>
              <dd className="mt-0.5 font-medium capitalize text-foreground">{user.customer_type}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="mt-0.5 font-medium text-foreground">{user.phone ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Company</dt>
              <dd className="mt-0.5 font-medium text-foreground">{user.company_name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Location</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {[user.city, user.state, user.postal_code].filter(Boolean).join(", ") || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Registered</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {new Date(user.created_at).toLocaleString("en-IN")}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Last Updated</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {new Date(user.updated_at).toLocaleString("en-IN")}
              </dd>
            </div>
          </dl>

          <div className="space-y-3 border-t border-border pt-4">
            <h3 className="font-display text-sm font-semibold text-foreground">
              Recent Enquiries ({enquiries.length})
            </h3>
            {enquiries.length === 0 ? (
              <EmptyState
                title="No enquiries submitted"
                description="This account has no linked enquiry records yet."
              />
            ) : (
              <ul className="divide-y divide-border rounded-[var(--radius-md)] border border-border">
                {enquiries.map((enq) => (
                  <li key={enq.id} className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs">
                    <div>
                      <p className="font-medium text-foreground">{enq.reference_code}</p>
                      <p className="text-[0.7rem] text-muted-foreground">
                        {new Date(enq.created_at).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <Badge variant="default" className="capitalize">
                      {enq.status.replace(/_/g, " ")}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        <Card className="space-y-4 p-5 lg:col-span-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-gold-foreground" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-foreground">
              Role &amp; Access Control
            </h2>
          </div>

          {!isSuperAdmin ? (
            <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-border bg-secondary/50 p-3 text-xs text-muted-foreground">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold-foreground" aria-hidden="true" />
              <p>
                Read-only inspection. Only <strong>Super Administrator</strong> accounts may change user roles, division assignments, or account activation status.
              </p>
            </div>
          ) : (
            <form onSubmit={(e) => void savePermissions(e)} className="space-y-4">
              {isSelf && (
                <div className="rounded-[var(--radius-md)] border border-warning/35 bg-warning-soft p-3 text-xs text-warning-foreground">
                  Self-lockout guard active: you cannot demote or deactivate your own super_admin account.
                </div>
              )}

              {feedback && (
                <div
                  role={feedback.type === "err" ? "alert" : "status"}
                  className={`flex items-center gap-2 rounded-[var(--radius-md)] border p-3 text-xs ${
                    feedback.type === "ok"
                      ? "border-success/35 bg-success-soft text-success-foreground"
                      : "border-error/35 bg-error-soft text-error-foreground"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{feedback.text}</span>
                </div>
              )}

              <label className="block space-y-1.5 text-xs font-medium text-foreground">
                <span>Assigned Role</span>
                <select
                  value={role}
                  disabled={isSelf}
                  onChange={(e) => setRole(e.target.value as AppRole)}
                  className="h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                >
                  {ALL_APP_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </label>

              {role === "division_manager" && (
                <label className="block space-y-1.5 text-xs font-medium text-foreground">
                  <span>Assigned Division (Required)</span>
                  <select
                    value={assignedDivisionId}
                    onChange={(e) => setAssignedDivisionId(e.target.value)}
                    required
                    className="h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">Select a PKM division...</option>
                    {divisions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground">
                <input
                  type="checkbox"
                  checked={isActive}
                  disabled={isSelf}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded border-input accent-primary disabled:opacity-60"
                />
                Account active (allow sign-in)
              </label>

              <Button type="submit" variant="primary" size="sm" className="w-full" disabled={saving || isSelf}>
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                Save Permission Changes
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
