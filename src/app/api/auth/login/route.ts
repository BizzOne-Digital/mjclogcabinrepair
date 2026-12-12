import { z } from "zod";
import { connectDB, isDbConfigured } from "@/lib/db/connect";
import { AdminUser } from "@/models";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { clientIp, rateLimit } from "@/lib/security/rate-limit";
import { isSameOrigin, json } from "@/lib/security/api";

const schema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json({ success: false, error: "Invalid request origin." }, 403);
  if (!isDbConfigured()) return json({ success: false, error: "Database is not configured." }, 503);

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ success: false, error: "Invalid email or password." }, 400);
  const { email, password } = parsed.data;

  try {
    await connectDB();
    const ip = await clientIp();
    const [byIp, byEmail] = await Promise.all([
      rateLimit("login-ip", ip, 10, 15 * 60),
      rateLimit("login-email", email, 5, 15 * 60),
    ]);
    if (!byIp.ok || !byEmail.ok) {
      return json({ success: false, error: "Too many login attempts. Please wait 15 minutes and try again." }, 429);
    }

    const user = await AdminUser.findOne({ email }).select("+passwordHash").lean();
    const valid = await verifyPassword(password, user?.passwordHash);
    if (!user || !valid) return json({ success: false, error: "Invalid email or password." }, 401);

    await createSession(String(user._id));
    await AdminUser.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
    return json({ success: true });
  } catch (err) {
    console.error("[auth] login error:", (err as Error).message);
    return json({ success: false, error: "Login is temporarily unavailable." }, 500);
  }
}
