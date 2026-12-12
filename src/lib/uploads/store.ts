import "server-only";
import { randomBytes } from "node:crypto";
import { connectDB } from "@/lib/db/connect";
import { GalleryImage, PageContent, Product, Service, SiteSettings, StoredUpload, Testimonial } from "@/models";
import { slugify } from "@/lib/utils";
import {
  MAX_DIMENSION,
  MAX_PIXELS,
  MAX_TRANSFER_BYTES,
  parseUploadUrl,
  sniffImageType,
  uploadUrl,
  type UploadFolder,
} from "./validate";

export class UploadError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const MAX_EDGE = 2560;

/** Validates the bytes, normalizes to WebP, and stores the binary in MongoDB. */
export async function storeImage(input: Buffer, originalName: string, folder: UploadFolder) {
  if (input.length === 0) throw new UploadError("The file is empty.");
  if (input.length > MAX_TRANSFER_BYTES) throw new UploadError("The image is too large after compression. Please use a smaller image.", 413);
  const sniffed = sniffImageType(input);
  if (!sniffed) throw new UploadError("Unsupported file. Please upload a JPEG, PNG, WebP, or AVIF image.", 415);

  const sharp = (await import("sharp")).default;
  let meta;
  try {
    meta = await sharp(input, { limitInputPixels: MAX_PIXELS, failOn: "error" }).metadata();
  } catch {
    throw new UploadError("The image could not be read. It may be corrupted.", 422);
  }
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  if (!w || !h || w > MAX_DIMENSION || h > MAX_DIMENSION || w * h > MAX_PIXELS) {
    throw new UploadError(`Image dimensions must be at most ${MAX_DIMENSION}px per side.`, 422);
  }

  let quality = 82;
  let out: { data: Buffer; info: { width: number; height: number; size: number } };
  do {
    out = await sharp(input, { limitInputPixels: MAX_PIXELS })
      .rotate() // respect EXIF orientation, then strip metadata
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    quality -= 12;
  } while (out.data.length > MAX_TRANSFER_BYTES && quality >= 40);
  if (out.data.length > MAX_TRANSFER_BYTES) throw new UploadError("The image could not be compressed enough. Please use a smaller image.", 413);

  const base = slugify(originalName.replace(/\.[^.]+$/, "")).slice(0, 50) || "image";
  const filename = `${base}-${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.webp`;

  await connectDB();
  await StoredUpload.create({
    folder,
    filename,
    mimeType: "image/webp",
    size: out.data.length,
    width: out.info.width,
    height: out.info.height,
    data: out.data,
  });
  return { url: uploadUrl(folder, filename), filename, size: out.data.length, folder };
}

/** True if any content document still points at this URL. */
export async function isReferenced(url: string) {
  await connectDB();
  const checks = await Promise.all([
    Service.exists({ image: url }),
    GalleryImage.exists({ image: url }),
    Testimonial.exists({ photo: url }),
    Product.exists({ image: url }),
    SiteSettings.exists({ logoUrl: url }),
    PageContent.exists({
      $expr: { $in: [url, { $map: { input: { $objectToArray: "$content" }, as: "kv", in: "$$kv.v" } }] },
    }),
  ]);
  return checks.some(Boolean);
}

/** Deletes a stored upload only when no content references it. Non-upload URLs are ignored. */
export async function deleteUploadIfUnreferenced(url: string | undefined | null) {
  const parsed = parseUploadUrl(url);
  if (!parsed) return false;
  try {
    if (await isReferenced(url!)) return false;
    const res = await StoredUpload.deleteOne(parsed);
    return res.deletedCount === 1;
  } catch (err) {
    console.error("[uploads] cleanup failed:", (err as Error).message);
    return false;
  }
}

/** Removes uploads older than `minAgeHours` that nothing references. */
export async function cleanupOrphanedUploads(minAgeHours = 24) {
  await connectDB();
  const cutoff = new Date(Date.now() - minAgeHours * 3600_000);
  const candidates = await StoredUpload.find({ createdAt: { $lt: cutoff } }).select("folder filename").lean();
  let removed = 0;
  for (const c of candidates) {
    const url = uploadUrl(c.folder, c.filename);
    if (!(await isReferenced(url))) {
      await StoredUpload.deleteOne({ _id: c._id });
      removed++;
    }
  }
  return { scanned: candidates.length, removed };
}
