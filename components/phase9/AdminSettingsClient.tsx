"use client";

import * as React from "react";
import { CheckCircle2, Loader2, Lock, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ErrorState } from "@/components/ui/states";

interface CompanySettingsRow {
  id: string;
  company_name: string;
  tagline: string;
  headquarters_location: string;
  public_phone: string | null;
  public_email: string | null;
  public_whatsapp: string | null;
  enquiry_mode: string;
  updated_at: string;
}

export interface AdminSettingsClientProps {
  isSuperAdmin: boolean;
}

export function AdminSettingsClient({ isSuperAdmin }: AdminSettingsClientProps) {
  const [settings, setSettings] = React.useState<CompanySettingsRow | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [companyName, setCompanyName] = React.useState("");
  const [tagline, setTagline] = React.useState("");
  const [headquartersLocation, setHeadquartersLocation] = React.useState("");
  const [publicPhone, setPublicPhone] = React.useState("");
  const [publicEmail, setPublicEmail] = React.useState("");
  const [publicWhatsapp, setPublicWhatsapp] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Unable to load company settings.");
      } else {
        const s = json.data.settings as CompanySettingsRow;
        setSettings(s);
        setCompanyName(s.company_name);
        setTagline(s.tagline);
        setHeadquartersLocation(s.headquarters_location);
        setPublicPhone(s.public_phone ?? "");
        setPublicEmail(s.public_email ?? "");
        setPublicWhatsapp(s.public_whatsapp ?? "");
      }
    } catch {
      setError("Network error loading company settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!isSuperAdmin) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          tagline,
          headquartersLocation,
          publicPhone: publicPhone.trim() || null,
          publicEmail: publicEmail.trim() || null,
          publicWhatsapp: publicWhatsapp.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ type: "err", text: json?.error?.message ?? "Unable to save settings." });
      } else {
        setSettings(json.data.settings as CompanySettingsRow);
        setFeedback({ type: "ok", text: "Company settings saved and logged." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error saving settings." });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
        Loading company configuration...
      </Card>
    );
  }

  if (error || !settings) {
    return (
      <ErrorState
        title="Settings unavailable"
        description={error ?? "Unable to retrieve company settings."}
        action={
          <Button type="button" size="sm" variant="outline" onClick={() => void load()}>
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <Card className="space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-foreground">
            Corporate Display &amp; Enquiry Configuration
          </h2>
          <p className="text-xs text-muted-foreground">
            Leave contact fields empty until official verified PKM contact numbers and email addresses are ready.
          </p>
        </div>
        <Badge variant="gold">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Mode: {settings.enquiry_mode} (No Online Payments)
        </Badge>
      </div>

      {!isSuperAdmin && (
        <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-border bg-secondary/50 p-3 text-xs text-muted-foreground">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold-foreground" aria-hidden="true" />
          <p>
            Read-only mode. Only <strong>Super Administrator</strong> accounts may update parent company configuration.
          </p>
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

      <form onSubmit={(e) => void save(e)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="space-y-1.5 text-xs font-medium text-foreground">
            <span>Company Name</span>
            <Input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              disabled={!isSuperAdmin}
              required
              minLength={2}
              maxLength={120}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-foreground">
            <span>Official Tagline</span>
            <Input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              disabled={!isSuperAdmin}
              required
              minLength={2}
              maxLength={160}
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-medium text-foreground">
          <span>Headquarters Location</span>
          <Input
            value={headquartersLocation}
            onChange={(e) => setHeadquartersLocation(e.target.value)}
            disabled={!isSuperAdmin}
            required
            minLength={2}
            maxLength={180}
          />
        </label>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="space-y-1.5 text-xs font-medium text-foreground">
            <span>Public Phone (optional)</span>
            <Input
              value={publicPhone}
              onChange={(e) => setPublicPhone(e.target.value)}
              disabled={!isSuperAdmin}
              placeholder="Not configured"
              maxLength={30}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-foreground">
            <span>Public Email (optional)</span>
            <Input
              type="email"
              value={publicEmail}
              onChange={(e) => setPublicEmail(e.target.value)}
              disabled={!isSuperAdmin}
              placeholder="Not configured"
              maxLength={160}
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-foreground">
            <span>Public WhatsApp (optional)</span>
            <Input
              value={publicWhatsapp}
              onChange={(e) => setPublicWhatsapp(e.target.value)}
              disabled={!isSuperAdmin}
              placeholder="Not configured"
              maxLength={40}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
          <p className="text-[0.72rem] text-muted-foreground">
            Last updated: {new Date(settings.updated_at).toLocaleString("en-IN")}
          </p>
          {isSuperAdmin && (
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              Save Company Settings
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
