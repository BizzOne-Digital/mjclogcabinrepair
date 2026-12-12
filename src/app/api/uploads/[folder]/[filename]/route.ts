import { connectDB, isDbConfigured } from "@/lib/db/connect";
import { StoredUpload } from "@/models";
import { isSafeFilename, isUploadFolder } from "@/lib/uploads/validate";

const notFound = () =>
  new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60", "X-Content-Type-Options": "nosniff" } });

/** Public image server. Filenames are unique per upload, so responses are immutable. */
export async function GET(_req: Request, ctx: { params: Promise<{ folder: string; filename: string }> }) {
  const { folder, filename } = await ctx.params;
  // params arrive decoded; reject anything outside the strict whitelist (covers ../, %2e, slashes, backslashes).
  if (!isUploadFolder(folder) || !isSafeFilename(filename)) return notFound();
  if (!isDbConfigured()) return notFound();

  try {
    await connectDB();
    const doc = await StoredUpload.findOne({ folder, filename }).select("data mimeType size").lean();
    if (!doc?.data) return notFound();
    // lean() returns a BSON Binary; its .buffer holds the bytes.
    const raw = doc.data as unknown;
    const bytes = Buffer.isBuffer(raw) ? raw : Buffer.from((raw as { buffer: Uint8Array }).buffer);
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Length": String(bytes.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (err) {
    console.error("[uploads] serve failed:", (err as Error).message);
    return new Response("Error", { status: 500 });
  }
}
