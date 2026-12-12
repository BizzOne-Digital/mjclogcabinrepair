import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { RateLimit } from "@/models";

/**
 * Fixed-window rate limiter backed by MongoDB, so limits hold across
 * serverless instances. Keys are hashed; raw IPs are never stored.
 */
export async function rateLimit(bucket: string, id: string, limit: number, windowSec: number) {
  const key = createHash("sha256").update(`${bucket}:${id}`).digest("hex");
  const now = new Date();
  const doc = await RateLimit.findOneAndUpdate(
    { key, expiresAt: { $gt: now } },
    { $inc: { count: 1 } },
    { returnDocument: "after" },
  ).lean();
  if (doc) return { ok: doc.count <= limit, remaining: Math.max(0, limit - doc.count) };
  try {
    await RateLimit.findOneAndUpdate(
      { key },
      { $set: { count: 1, expiresAt: new Date(now.getTime() + windowSec * 1000) } },
      { upsert: true },
    );
  } catch {
    /* concurrent upsert race: safe to ignore */
  }
  return { ok: true, remaining: limit - 1 };
}

export async function clientIp() {
  const h = await headers();
  return (
    h.get("x-real-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
