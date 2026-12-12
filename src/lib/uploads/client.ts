"use client";

import { ALLOWED_MIME, MAX_ORIGINAL_BYTES, MAX_TRANSFER_BYTES, type UploadFolder } from "./validate";

const TARGET = Math.floor(MAX_TRANSFER_BYTES * 0.95);
const MAX_EDGE = 2560;

/** Resizes/compresses in the browser so uploads stay under Vercel's 4.5 MB request limit. */
export async function prepareImage(file: File): Promise<File> {
  if (!(ALLOWED_MIME as readonly string[]).includes(file.type)) {
    throw new Error("Unsupported file type. Please choose a JPEG, PNG, WebP, or AVIF image.");
  }
  if (file.size > MAX_ORIGINAL_BYTES) throw new Error("This image is larger than 8 MB. Please choose a smaller file.");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    if (file.size <= TARGET) return file; // let the server decide (e.g. AVIF on older browsers)
    throw new Error("This image could not be read in your browser. Try exporting it as JPEG.");
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= TARGET) {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const type of ["image/webp", "image/jpeg"]) {
    for (let q = 0.88; q >= 0.5; q -= 0.1) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, q));
      if (blob && blob.type === type && blob.size <= TARGET) {
        const ext = type === "image/webp" ? "webp" : "jpg";
        return new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + ext, { type });
      }
    }
  }
  throw new Error("This image could not be compressed enough. Please choose a smaller image.");
}

export type UploadResult = { success: true; url: string; filename: string; size: number; folder: UploadFolder };

export function uploadImage(file: File, folder: UploadFolder, onProgress?: (pct: number) => void): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let body: { success?: boolean; error?: string } & Partial<UploadResult> = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && body.success) resolve(body as UploadResult);
      else reject(new Error(body.error || (xhr.status === 401 ? "Your session expired. Please log in again." : "Upload failed.")));
    };
    xhr.onerror = () => reject(new Error("Network error during upload. Check your connection."));
    xhr.send(fd);
  });
}

/** Removes an upload that was never saved to content (server keeps it if referenced). */
export function discardUpload(url: string) {
  return fetch(`/api/upload?url=${encodeURIComponent(url)}`, { method: "DELETE" }).catch(() => {});
}
