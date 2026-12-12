/** Pure validation helpers shared by the upload API, the image server, and tests. */

export const UPLOAD_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const MAX_ORIGINAL_BYTES = 8 * 1024 * 1024; // what users may select
export const MAX_TRANSFER_BYTES = Math.floor(3.8 * 1024 * 1024); // what we accept / store (Vercel 4.5 MB body limit)
export const MAX_DIMENSION = 8000;
export const MAX_PIXELS = 40_000_000;

export const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export type AllowedMime = (typeof ALLOWED_MIME)[number];

export function isUploadFolder(v: unknown): v is UploadFolder {
  return typeof v === "string" && (UPLOAD_FOLDERS as readonly string[]).includes(v);
}

/** Lowercase letters, digits, hyphens, one known extension. No dots, slashes, or encodings. */
const FILENAME_RE = /^[a-z0-9][a-z0-9-]{0,100}\.(webp|jpg|png|avif)$/;

export function isSafeFilename(name: unknown): name is string {
  if (typeof name !== "string" || name.length > 110) return false;
  if (name.includes("..") || name.includes("/") || name.includes("\\") || name.includes("%")) return false;
  return FILENAME_RE.test(name);
}

/** Detects image type from magic bytes; ignores the client-declared MIME type. */
export function sniffImageType(buf: Uint8Array): AllowedMime | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 && buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a)
    return "image/png";
  const ascii = (s: number, e: number) => String.fromCharCode(...buf.subarray(s, e));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp") {
    const brand = ascii(8, 12);
    if (brand === "avif" || brand === "avis") return "image/avif";
  }
  return null;
}

/** Parses "/api/uploads/<folder>/<filename>" into its parts, or null if it is not a valid upload URL. */
export function parseUploadUrl(url: unknown): { folder: UploadFolder; filename: string } | null {
  if (typeof url !== "string") return null;
  const m = /^\/api\/uploads\/([a-z]+)\/([^/?#]+)$/.exec(url);
  if (!m || !isUploadFolder(m[1]) || !isSafeFilename(m[2])) return null;
  return { folder: m[1], filename: m[2] };
}

export function uploadUrl(folder: UploadFolder, filename: string) {
  return `/api/uploads/${folder}/${filename}`;
}
