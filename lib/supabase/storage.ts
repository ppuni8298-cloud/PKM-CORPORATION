import type { StorageBucketId } from "./types";

export interface StorageBucketPolicy {
  id: StorageBucketId;
  isPublic: boolean;
  maxBytes: number;
  allowedMimeTypes: readonly string[];
  description: string;
}

const MB = 1024 * 1024;

export const STORAGE_BUCKETS: Record<StorageBucketId, StorageBucketPolicy> = {
  "company-assets": {
    id: "company-assets",
    isPublic: true,
    maxBytes: 5 * MB,
    allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "image/svg+xml"],
    description: "Official parent PKM branding and public corporate assets.",
  },
  "division-assets": {
    id: "division-assets",
    isPublic: true,
    maxBytes: 10 * MB,
    allowedMimeTypes: [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/svg+xml",
      "video/webm",
      "video/mp4",
    ],
    description: "Division banners, posters, and approved ambient video loops.",
  },
  "catalogue-images": {
    id: "catalogue-images",
    isPublic: true,
    maxBytes: 5 * MB,
    allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "image/avif"],
    description: "Service, catering menu, and fashion catalogue photography.",
  },
  "property-images": {
    id: "property-images",
    isPublic: true,
    maxBytes: 8 * MB,
    allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "image/avif"],
    description: "Approved photography for verified PKM Realty properties.",
  },
  "customer-documents": {
    id: "customer-documents",
    isPublic: false,
    maxBytes: 10 * MB,
    allowedMimeTypes: ["application/pdf", "image/png", "image/jpeg", "image/webp"],
    description: "Private customer documents (strictly no public read).",
  },
  "enquiry-attachments": {
    id: "enquiry-attachments",
    isPublic: false,
    maxBytes: 10 * MB,
    allowedMimeTypes: [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/webp",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    description: "Private files attached to enquiries/quotations (staff only).",
  },
};

export interface FileValidationResult {
  valid: boolean;
  reason?: string;
}

export function validateStorageUpload(
  bucketId: StorageBucketId,
  mimeType: string,
  byteSize: number
): FileValidationResult {
  const bucket = STORAGE_BUCKETS[bucketId];
  if (!bucket) {
    return { valid: false, reason: "Unknown storage bucket." };
  }
  if (byteSize <= 0) {
    return { valid: false, reason: "File must not be empty." };
  }
  if (byteSize > bucket.maxBytes) {
    return {
      valid: false,
      reason: `File exceeds maximum size of ${Math.round(bucket.maxBytes / MB)} MB for ${bucketId}.`,
    };
  }
  if (!bucket.allowedMimeTypes.includes(mimeType)) {
    return {
      valid: false,
      reason: `Unsupported file type (${mimeType}) for ${bucketId}.`,
    };
  }
  return { valid: true };
}

/**
 * Generates a path-traversal-safe object key: `<scopePrefix>/<timestamp>-<safeName>`.
 */
export function buildSafeStoragePath(
  scopePrefix: string,
  originalFilename: string
): string {
  const safePrefix = scopePrefix
    .toLowerCase()
    .replace(/[^a-z0-9/_-]+/g, "-")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.+/g, "");

  const parts = originalFilename.split(".");
  const ext = parts.length > 1 ? parts.pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : "bin";
  const base = parts
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "asset";

  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${safePrefix || "general"}/${stamp}-${rand}-${base}.${ext}`;
}
