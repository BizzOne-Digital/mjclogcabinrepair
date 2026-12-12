"use server";

import { connectDB, isDbConfigured } from "@/lib/db/connect";
import { Inquiry } from "@/models";
import { inquirySchema } from "@/lib/validations/inquiry";
import { clientIp, rateLimit } from "@/lib/security/rate-limit";
import { notifyNewInquiry } from "@/lib/email/notify";

export type InquiryResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function submitInquiry(input: unknown): Promise<InquiryResult> {
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      fieldErrors[k] ??= issue.message;
    }
    return { ok: false, error: "Please correct the highlighted fields.", fieldErrors };
  }
  const data = parsed.data;

  // Honeypot filled: pretend success so bots learn nothing.
  if (data.website) return { ok: true };

  if (!isDbConfigured()) {
    console.error("[inquiry] MONGODB_URI missing; cannot store inquiry");
    return { ok: false, error: "We couldn't send your request right now. Please call or email us directly." };
  }

  try {
    await connectDB();
    const ip = await clientIp();
    const limit = await rateLimit("inquiry", ip, 5, 60 * 60);
    if (!limit.ok) {
      return { ok: false, error: "Too many requests from this connection. Please try again later or call us directly." };
    }

    // Duplicate protection: identical message from the same email within 10 minutes.
    const dup = await Inquiry.exists({
      email: data.email.toLowerCase(),
      message: data.message,
      createdAt: { $gt: new Date(Date.now() - 10 * 60 * 1000) },
    });
    if (dup) return { ok: true };

    const doc = await Inquiry.create({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      location: data.location,
      service: data.service,
      contactMethod: data.contactMethod,
      message: data.message,
    });

    const sent = await notifyNewInquiry(data);
    if (sent) await Inquiry.updateOne({ _id: doc._id }, { $set: { emailNotified: true } });

    return { ok: true };
  } catch (err) {
    console.error("[inquiry] save failed:", (err as Error).message);
    return { ok: false, error: "Something went wrong saving your request. Please try again or call us directly." };
  }
}
