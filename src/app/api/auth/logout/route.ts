import { destroySession } from "@/lib/auth/session";
import { isSameOrigin, json } from "@/lib/security/api";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json({ success: false, error: "Invalid request origin." }, 403);
  await destroySession();
  return json({ success: true });
}
