"use client";

import * as React from "react";
import {
  Download,
  FileText,
  Loader2,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/states";

interface DocRow {
  id: string;
  original_filename: string;
  mime_type: string;
  byte_size: number;
  caption: string | null;
  created_at: string;
}

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CustomerDocumentsClient() {
  const fileRef = React.useRef<HTMLInputElement | null>(null);
  const [items, setItems] = React.useState<DocRow[]>([]);
  const [caption, setCaption] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [msg, setMsg] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/account/documents", { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) setError(j?.error?.message ?? "Unable to load documents.");
      else setItems(j.data.items ?? []);
    } catch {
      setError("Network error loading documents.");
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

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setMsg(null);
    if (!["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Only PDF, PNG, JPEG, and WebP files are allowed.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Document must be 10 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (caption.trim()) fd.append("caption", caption.trim());
      const r = await fetch("/api/account/documents", { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok || !j.ok) setError(j?.error?.message ?? "Upload failed.");
      else {
        setCaption("");
        setMsg("Document stored privately in your encrypted customer vault.");
        await load();
      }
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleDownload(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const r = await fetch(`/api/account/documents/${id}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok || !j.ok) setError(j?.error?.message ?? "Download failed.");
      else window.open(j.data.downloadUrl, "_blank", "noopener,noreferrer");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setError(null);
    setMsg(null);
    try {
      const r = await fetch(`/api/account/documents/${id}`, { method: "DELETE" });
      const j = await r.json();
      if (!r.ok || !j.ok) setError(j?.error?.message ?? "Unable to remove document.");
      else {
        setMsg("Document removed.");
        await load();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <Card className="space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">
              Upload Private Document
            </h2>
            <p className="text-xs text-muted-foreground">
              PDF, PNG, JPEG, or WebP up to 10 MB. Stored privately inside{" "}
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.7rem]">
                customer-documents
              </code>{" "}
              and accessible only via short-lived signed links.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>Private Bucket</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            placeholder="Optional label or description (e.g., Requirement Brief)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="flex-1"
          />
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={handleUpload}
            aria-label="Choose document to upload"
          />
          <Button
            type="button"
            variant="primary"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-4 w-4" aria-hidden="true" />
            )}
            {uploading ? "Uploading..." : "Upload Document"}
          </Button>
        </div>
      </Card>

      {msg && (
        <div role="status" className="flex items-center gap-2 rounded-[var(--radius-md)] border border-success/35 bg-success-soft p-3 text-xs text-foreground">
          <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
          <span>{msg}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-[var(--radius-md)] border border-error/35 bg-error-soft p-3 text-xs text-error-foreground">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
          Loading your private documents...
        </Card>
      ) : items.length === 0 ? (
        <EmptyState
          title="No private documents uploaded yet"
          description="Upload project briefs, floor plans, or reference files securely for your PKM account."
        />
      ) : (
        <div className="space-y-3">
          {items.map((doc) => (
            <Card
              key={doc.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-border bg-secondary text-gold-foreground">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {doc.original_filename}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {fmtSize(doc.byte_size)} •{" "}
                    {new Date(doc.created_at).toLocaleDateString("en-IN")}
                    {doc.caption ? ` • ${doc.caption}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={busyId === doc.id}
                  onClick={() => void handleDownload(doc.id)}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={busyId === doc.id}
                  onClick={() => void handleDelete(doc.id)}
                  className="text-error-foreground hover:bg-error-soft"
                  aria-label={`Delete ${doc.original_filename}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
