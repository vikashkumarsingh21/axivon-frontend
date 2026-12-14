"use client";

export type VaultUploadCategory =
  | "BROKER_AADHAAR"
  | "BROKER_UPI_QR"
  | "CONTRACT_PDF"
  | "CONTRACT_SIGNED_PDF"
  | "INVOICE_PDF";

export const VAULT_MAX_BYTES = 5 * 1024 * 1024;
export const VAULT_ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export interface VaultUploadResponse {
  key: string;
  url: string;
  mimeType: string;
  size: number;
  storageProvider: "r2" | "local";
}

export async function uploadFileToVault(params: {
  file: File;
  category: VaultUploadCategory;
  entityId?: string;
}): Promise<VaultUploadResponse> {
  const { file, category, entityId } = params;

  if (!VAULT_ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Unsupported file type. Allowed: PDF, PNG, JPG, WEBP.");
  }
  if (file.size > VAULT_MAX_BYTES) {
    throw new Error("File exceeds the maximum allowed size of 5 MB.");
  }

  const headers: Record<string, string> = {
    "Content-Type": file.type,
    "x-vault-category": category,
    "x-file-name": file.name || "document",
  };
  if (entityId) {
    headers["x-entity-id"] = entityId;
  }

  const res = await fetch("/api/v1/vault/upload", {
    method: "POST",
    credentials: "include",
    headers,
    body: file,
  });

  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.data) {
    throw new Error(json?.message || json?.error || "Failed to upload file to private vault.");
  }

  return json.data as VaultUploadResponse;
}

export function resolveVaultUrl(urlOrPath: string): string {
  const trimmed = (urlOrPath || "").trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/api/contracts/") && trimmed.endsWith("/pdf")) {
    return trimmed.replace("/api/contracts/", "/api/v1/vault/contracts/");
  }
  if (trimmed.startsWith("/api/invoices/") && trimmed.endsWith("/pdf")) {
    return trimmed.replace("/api/invoices/", "/api/v1/vault/invoices/");
  }
  if (trimmed.startsWith("/api/v1/public/contracts/")) {
    return trimmed.replace("/api/v1/public/contracts/", "/api/v1/vault/contracts/");
  }
  if (trimmed.startsWith("/api/v1/public/invoices/")) {
    return trimmed.replace("/api/v1/public/invoices/", "/api/v1/vault/invoices/");
  }
  return trimmed;
}

export async function openVaultDocument(
  urlOrPath: string,
  options?: { download?: boolean; filename?: string }
): Promise<void> {
  const resolved = resolveVaultUrl(urlOrPath);
  if (!resolved) {
    throw new Error("Document URL is missing.");
  }

  const targetUrl =
    options?.download && !resolved.includes("download=1")
      ? `${resolved}${resolved.includes("?") ? "&" : "?"}download=1`
      : resolved;

  const preview = options?.download ? null : window.open("about:blank", "_blank");
  if (preview) preview.opener = null;
  let blob: Blob;
  try {
    const res = await fetch(targetUrl, { method: "GET", credentials: "include" });
    if (!res.ok) throw new Error("Unable to access private document.");
    blob = await res.blob();
    if (preview && !["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(blob.type.toLowerCase())) {
      throw new Error("This document format cannot be previewed.");
    }
  } catch (error) {
    preview?.close();
    throw error;
  }
  const objectUrl = URL.createObjectURL(blob);

  if (!preview) {
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = options?.filename || "document";
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    preview.location.replace(objectUrl);
  }

  setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}
