import { connectDB, isDbConfigured } from "@/lib/db/connect";
import { guardAdmin, json } from "@/lib/security/api";
import { deleteUploadIfUnreferenced, storeImage, UploadError } from "@/lib/uploads/store";
import { ALLOWED_MIME, isUploadFolder, MAX_TRANSFER_BYTES, parseUploadUrl } from "@/lib/uploads/validate";

/** POST multipart: file, folder. Admin only. */
export async function POST(req: Request) {
  const admin = await guardAdmin(req);
  if (admin instanceof Response) return admin;
  if (!isDbConfigured()) return json({ success: false, error: "Database is not configured." }, 503);

  const length = Number(req.headers.get("content-length") || 0);
  if (length > MAX_TRANSFER_BYTES + 64 * 1024) {
    return json({ success: false, error: "The upload is too large. Images are compressed in the browser; please try again." }, 413);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ success: false, error: "Invalid upload request." }, 400);
  }
  const file = form.get("file");
  const folder = form.get("folder");
  if (!isUploadFolder(folder)) return json({ success: false, error: "Invalid upload folder." }, 400);
  if (!(file instanceof File)) return json({ success: false, error: "No file was provided." }, 400);
  if (!(ALLOWED_MIME as readonly string[]).includes(file.type)) {
    return json({ success: false, error: "Unsupported file type. Use JPEG, PNG, WebP, or AVIF." }, 415);
  }

  try {
    const buf = Buffer.from(await file.arrayBuffer());
    const stored = await storeImage(buf, file.name || "image", folder);
    return json({ success: true, ...stored }, 201);
  } catch (err) {
    if (err instanceof UploadError) return json({ success: false, error: err.message }, err.status);
    console.error("[upload] failed:", (err as Error).message);
    return json({ success: false, error: "Upload failed. Please try again." }, 500);
  }
}

/** DELETE ?url=/api/uploads/... : removes an upload only when nothing references it. Admin only. */
export async function DELETE(req: Request) {
  const admin = await guardAdmin(req);
  if (admin instanceof Response) return admin;
  const url = new URL(req.url).searchParams.get("url");
  if (!parseUploadUrl(url)) return json({ success: false, error: "Invalid upload URL." }, 400);
  await connectDB();
  const deleted = await deleteUploadIfUnreferenced(url);
  return json({ success: true, deleted });
}
