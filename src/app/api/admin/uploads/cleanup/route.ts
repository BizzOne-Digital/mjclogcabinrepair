import { guardAdmin, json } from "@/lib/security/api";
import { cleanupOrphanedUploads } from "@/lib/uploads/store";

/** Admin-only orphaned upload cleanup (uploads older than 24h with no references). */
export async function POST(req: Request) {
  const admin = await guardAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const result = await cleanupOrphanedUploads(24);
    return json({ success: true, ...result });
  } catch (err) {
    console.error("[uploads] cleanup error:", (err as Error).message);
    return json({ success: false, error: "Cleanup failed." }, 500);
  }
}
