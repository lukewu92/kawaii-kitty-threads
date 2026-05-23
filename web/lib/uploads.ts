"use client";
import { getSupabase } from "./supabase";

const BUCKET = "user-uploads";
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp", "image/svg+xml"]);

export type UploadedImage = {
  url: string;
  width: number;
  height: number;
};

async function loadImageDims(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 1, height: 1 });   // fail-safe; renderer falls back to square
    img.src = url;
  });
}

export async function uploadUserImage(file: File): Promise<UploadedImage> {
  if (!ALLOWED.has(file.type)) throw new Error(`Unsupported file type: ${file.type || "unknown"}`);
  if (file.size > MAX_UPLOAD_BYTES) throw new Error(`Image must be under ${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} MB`);

  const sb = getSupabase();
  if (!sb) throw new Error("Storage not configured");

  const ext = (file.name.split(".").pop() || "png").toLowerCase().slice(0, 5);
  const id = (typeof crypto !== "undefined" && "randomUUID" in crypto)
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${id}.${ext}`;

  const { error } = await sb.storage.from(BUCKET).upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type,
  });
  if (error) throw error;

  const { data } = sb.storage.from(BUCKET).getPublicUrl(path);
  const dims = await loadImageDims(data.publicUrl);
  return { url: data.publicUrl, ...dims };
}
