"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  LogOut,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import type { AuthenticatedProfile } from "@/lib/auth/session";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { profileUpdateSchema } from "@/lib/auth/validation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface AccountProfileClientProps {
  initialProfile: AuthenticatedProfile;
  unauthorizedNotice?: boolean;
}

export function AccountProfileClient({
  initialProfile,
  unauthorizedNotice = false,
}: AccountProfileClientProps) {
  const router = useRouter();
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] = React.useState<AuthenticatedProfile>(initialProfile);
  const [fullName, setFullName] = React.useState(initialProfile.fullName);
  const [customerType, setCustomerType] = React.useState<"individual" | "business">(
    initialProfile.customerType
  );
  const [companyName, setCompanyName] = React.useState(
    initialProfile.companyName ?? ""
  );
  const [phone, setPhone] = React.useState(initialProfile.phone ?? "");
  const [addressLine, setAddressLine] = React.useState(
    initialProfile.addressLine ?? ""
  );
  const [city, setCity] = React.useState(initialProfile.city ?? "");
  const [state, setState] = React.useState(initialProfile.state ?? "");
  const [postalCode, setPostalCode] = React.useState(
    initialProfile.postalCode ?? ""
  );

  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaveMessage(null);
    setErrorMessage(null);
    setFieldErrors({});

    const parsed = profileUpdateSchema.safeParse({
      fullName,
      customerType,
      companyName,
      phone,
      addressLine,
      city,
      state,
      postalCode,
    });

    if (!parsed.success) {
      const nextErrs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !nextErrs[key]) nextErrs[key] = issue.message;
      }
      setFieldErrors(nextErrs);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();

      if (!res.ok || !json.ok) {
        setErrorMessage(
          json?.error?.message ?? "Unable to save your profile changes."
        );
        setSaving(false);
        return;
      }

      if (json.data?.profile) {
        setProfile(json.data.profile);
      }
      setSaveMessage(
        json.data?.extendedFieldsSaved === false
          ? "Core profile details saved. Address & photo storage activate once Phase 6 migration is applied."
          : "Your profile has been updated."
      );
      setSaving(false);
      router.refresh();
    } catch {
      setErrorMessage("A network error occurred while saving your profile.");
      setSaving(false);
    }
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaveMessage(null);
    setErrorMessage(null);

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setErrorMessage("Only PNG, JPEG, and WebP images are allowed.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage("Profile photo must be smaller than 2 MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/account/avatar", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMessage(json?.error?.message ?? "Unable to upload photo.");
      } else {
        setProfile((prev) => ({
          ...prev,
          avatarPath: json.data.avatarPath,
          avatarUrl: json.data.avatarUrl,
        }));
        setSaveMessage("Profile photo updated privately.");
      }
    } catch {
      setErrorMessage("Unable to upload profile photo right now.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleRemoveAvatar() {
    setSaveMessage(null);
    setErrorMessage(null);
    setUploading(true);
    try {
      const res = await fetch("/api/account/avatar", { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMessage(json?.error?.message ?? "Unable to remove photo.");
      } else {
        setProfile((prev) => ({ ...prev, avatarPath: null, avatarUrl: null }));
        setSaveMessage("Profile photo removed.");
      }
    } catch {
      setErrorMessage("Unable to remove profile photo right now.");
    } finally {
      setUploading(false);
    }
  }

  async function handleLogout() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login?notice=logged-out");
      router.refresh();
    }
  }

  const roleLabel = ROLE_LABELS[profile.role] ?? "Customer";

  return (
    <div className="space-y-6">
      {unauthorizedNotice && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-warning/30 bg-warning-soft p-4 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <span>
            You do not have permission to access that restricted area. Your
            current role is <strong>{roleLabel}</strong>.
          </span>
        </div>
      )}

      {/* Account Overview Header Card */}
      <Card className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-gold/40 bg-secondary">
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatarUrl}
                alt={`${profile.fullName} profile photo`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                <UserIcon className="h-9 w-9" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-bold text-foreground">
                {profile.fullName}
              </h2>
              <Badge variant={profile.role === "customer" ? "default" : "gold"}>
                {roleLabel}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{profile.email}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={handleAvatarChange}
                aria-label="Upload profile photo"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={uploading || !profile.extendedFieldsAvailable}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {profile.avatarUrl ? "Change Photo" : "Upload Photo"}
              </Button>
              {profile.avatarUrl && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={uploading}
                  onClick={handleRemoveAvatar}
                  className="text-error-foreground hover:bg-error/10 hover:text-error-foreground"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </Button>
              )}
              {!profile.extendedFieldsAvailable && (
                <span className="text-xs text-muted-foreground">
                  Photo & address fields unlock after Phase 6 migration runs.
                </span>
              )}
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleLogout}
          disabled={signingOut}
          className="self-start sm:self-center"
        >
          {signingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-4 w-4" aria-hidden="true" />
          )}
          Sign Out
        </Button>
      </Card>

      {/* Profile Editor Form */}
      <Card className="p-6 sm:p-8">
        <div className="mb-6 flex flex-col gap-1 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-foreground">
              Profile Information
            </h3>
            <p className="text-xs text-muted-foreground">
              Update your personal or business contact details. Account email
              and role are managed securely server-side.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>RLS Protected</span>
          </div>
        </div>

        {saveMessage && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-success/30 bg-success-soft p-3 text-xs text-foreground"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="profile-name"
                className="text-xs font-medium text-foreground"
              >
                Display name
              </label>
              <Input
                id="profile-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                aria-invalid={Boolean(fieldErrors.fullName)}
                required
              />
              {fieldErrors.fullName && (
                <p className="text-xs text-error-foreground">{fieldErrors.fullName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-email"
                className="text-xs font-medium text-foreground"
              >
                Email address (verified account)
              </label>
              <Input
                id="profile-email"
                value={profile.email}
                disabled
                readOnly
                className="bg-muted/50"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-phone"
                className="text-xs font-medium text-foreground"
              >
                Phone number
              </label>
              <Input
                id="profile-phone"
                type="tel"
                placeholder="Optional contact number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={Boolean(fieldErrors.phone)}
              />
              {fieldErrors.phone && (
                <p className="text-xs text-error-foreground">{fieldErrors.phone}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-type"
                className="text-xs font-medium text-foreground"
              >
                Account type
              </label>
              <select
                id="profile-type"
                value={customerType}
                onChange={(e) =>
                  setCustomerType(e.target.value as "individual" | "business")
                }
                className="flex h-11 w-full rounded-[var(--radius-md)] border border-input bg-background px-3.5 text-sm text-foreground shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
              >
                <option value="individual">Individual Customer</option>
                <option value="business">Business / Organization</option>
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="profile-company"
                className="text-xs font-medium text-foreground"
              >
                Company name (optional)
              </label>
              <Input
                id="profile-company"
                placeholder="Your company or organization"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
              {fieldErrors.companyName && (
                <p className="text-xs text-error-foreground">
                  {fieldErrors.companyName}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="profile-address"
                className="text-xs font-medium text-foreground"
              >
                Address line (optional)
              </label>
              <Input
                id="profile-address"
                placeholder="Street address or office location"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                disabled={!profile.extendedFieldsAvailable}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-city"
                className="text-xs font-medium text-foreground"
              >
                City (optional)
              </label>
              <Input
                id="profile-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={!profile.extendedFieldsAvailable}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-state"
                  className="text-xs font-medium text-foreground"
                >
                  State
                </label>
                <Input
                  id="profile-state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  disabled={!profile.extendedFieldsAvailable}
                />
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-postal"
                  className="text-xs font-medium text-foreground"
                >
                  Postal code
                </label>
                <Input
                  id="profile-postal"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  disabled={!profile.extendedFieldsAvailable}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Assigned role: <strong className="text-foreground">{roleLabel}</strong> (read-only)
            </p>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {saving ? "Saving changes..." : "Save Profile"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
