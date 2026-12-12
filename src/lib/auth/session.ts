import "server-only";
import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB, isDbConfigured } from "@/lib/db/connect";
import { AdminUser, Session } from "@/models";

export const SESSION_COOKIE = "mjc_admin_session";
const SESSION_DAYS = 7;

export type AdminIdentity = { id: string; email: string; name: string };

const hashToken = (token: string) => {
  const secret = process.env.AUTH_SECRET || "";
  return createHash("sha256").update(`${secret}:${token}`).digest("hex");
};

export async function createSession(userId: string) {
  await connectDB();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  const ua = (await headers()).get("user-agent")?.slice(0, 300) ?? "";
  await Session.create({ tokenHash: hashToken(token), userId, expiresAt, userAgent: ua });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    priority: "high",
  });
}

/** Validates the session server-side on every call (deduped per request). */
export const getAdmin = cache(async (): Promise<AdminIdentity | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100 || !isDbConfigured()) return null;
  try {
    await connectDB();
    const session = await Session.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } })
      .select("userId")
      .lean();
    if (!session) return null;
    const user = await AdminUser.findById(session.userId).select("email name").lean();
    if (!user) return null;
    return { id: String(user._id), email: user.email, name: user.name };
  } catch (err) {
    console.error("[auth] session lookup failed:", (err as Error).message);
    return null;
  }
});

/** For pages and Server Actions. */
export async function requireAdmin(): Promise<AdminIdentity> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token && isDbConfigured()) {
    try {
      await connectDB();
      await Session.deleteOne({ tokenHash: hashToken(token) });
    } catch {
      /* cookie is cleared regardless */
    }
  }
  store.delete(SESSION_COOKIE);
}
