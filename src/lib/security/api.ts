import "server-only";
import { NextResponse } from "next/server";
import { getAdmin, type AdminIdentity } from "@/lib/auth/session";

/** Rejects cross-site state-changing requests (CSRF defence for Route Handlers). */
export function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return req.method === "GET" || req.method === "HEAD";
  try {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Returns the admin or an error response. Every protected handler calls this. */
export async function guardAdmin(req: Request): Promise<AdminIdentity | Response> {
  if (!isSameOrigin(req)) return json({ success: false, error: "Invalid request origin." }, 403);
  const admin = await getAdmin();
  if (!admin) return json({ success: false, error: "Unauthorized." }, 401);
  return admin;
}
