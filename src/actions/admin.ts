"use server";

import { revalidatePath, updateTag } from "next/cache";
import type { Model } from "mongoose";
import { connectDB } from "@/lib/db/connect";
import { requireAdmin } from "@/lib/auth/session";
import { FAQ, GalleryImage, Inquiry, PageContent, Product, Service, SiteSettings, Testimonial } from "@/models";
import { inquiryUpdateSchema, objectId, RESOURCE_SCHEMAS, settingsSchema } from "@/lib/validations/admin";
import { RESOURCES, type ResourceKey } from "@/config/admin-resources";
import { PAGE_DEFAULTS, type PageKey } from "@/config/site";
import { TAG_PATHS, TAGS, type CacheTag } from "@/lib/cache/tags";
import { deleteUploadIfUnreferenced } from "@/lib/uploads/store";
import { slugify } from "@/lib/utils";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const MODELS: Record<ResourceKey, Model<any>> = {
  services: Service,
  gallery: GalleryImage,
  testimonials: Testimonial,
  faqs: FAQ,
  products: Product,
};

const RESOURCE_TAG: Record<ResourceKey, CacheTag> = {
  services: TAGS.services,
  gallery: TAGS.gallery,
  testimonials: TAGS.testimonials,
  faqs: TAGS.faqs,
  products: TAGS.products,
};

/** Immediate read-after-write: expire the tag and the affected routes. */
function invalidate(tag: CacheTag) {
  updateTag(tag);
  for (const p of TAG_PATHS[tag]) revalidatePath(p);
  revalidatePath("/admin", "layout");
}

function zodFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const i of issues) out[String(i.path[0] ?? "form")] ??= i.message;
  return out;
}

function isResource(r: unknown): r is ResourceKey {
  return typeof r === "string" && r in RESOURCES;
}

function imageFields(resource: ResourceKey) {
  return RESOURCES[resource].fields.filter((f) => f.type === "image").map((f) => f.name);
}

const fail = (error: string, fieldErrors?: Record<string, string>): ActionResult => ({ ok: false, error, fieldErrors });

/* ---------------- Generic collection CRUD ---------------- */

export async function saveResource(resource: string, id: string | null, input: unknown): Promise<ActionResult> {
  await requireAdmin();
  if (!isResource(resource)) return fail("Unknown resource.");
  if (id !== null && !objectId.safeParse(id).success) return fail("Invalid id.");

  const parsed = RESOURCE_SCHEMAS[resource].safeParse(input);
  if (!parsed.success) return fail("Please correct the highlighted fields.", zodFieldErrors(parsed.error.issues));
  const data: Record<string, unknown> = { ...parsed.data };

  if (resource === "services" || resource === "products") {
    const base = (data.slug as string) || slugify(String(data.title ?? data.name ?? ""));
    if (!base) return fail("Could not generate a slug.", { slug: "Please enter a slug." });
    data.slug = base;
  }
  if (resource === "testimonials") data.date = data.date ? new Date(`${data.date}T12:00:00Z`) : new Date();

  const Model = MODELS[resource];
  try {
    await connectDB();
    if (data.slug) {
      const clash = await Model.exists({ slug: data.slug, ...(id ? { _id: { $ne: id } } : {}) });
      if (clash) return fail("That slug is already in use.", { slug: "That slug is already in use." });
    }

    let previous: Record<string, unknown> | null = null;
    let savedId = id;
    if (id) {
      previous = await Model.findByIdAndUpdate(id, { $set: data }, { runValidators: true }).select(imageFields(resource).join(" ")).lean();
      if (!previous) return fail("This item no longer exists.");
    } else {
      const last = await Model.findOne().sort({ order: -1 }).select("order").lean<{ order?: number }>();
      const created = await Model.create({ ...data, order: (last?.order ?? 0) + 1 });
      savedId = String(created._id);
    }

    // Replace flow: old image is removed only after the content update succeeded and nothing else uses it.
    if (previous) {
      for (const f of imageFields(resource)) {
        if (previous[f] && previous[f] !== data[f]) await deleteUploadIfUnreferenced(previous[f] as string);
      }
    }
    invalidate(RESOURCE_TAG[resource]);
    return { ok: true, id: savedId ?? undefined };
  } catch (err) {
    console.error(`[admin] save ${resource} failed:`, (err as Error).message);
    return fail("Saving failed. Please try again.");
  }
}

export async function deleteResource(resource: string, id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!isResource(resource) || !objectId.safeParse(id).success) return fail("Invalid request.");
  try {
    await connectDB();
    const doc = await MODELS[resource].findByIdAndDelete(id).lean<Record<string, unknown>>();
    if (!doc) return fail("This item no longer exists.");
    for (const f of imageFields(resource)) await deleteUploadIfUnreferenced(doc[f] as string);
    invalidate(RESOURCE_TAG[resource]);
    return { ok: true };
  } catch (err) {
    console.error(`[admin] delete ${resource} failed:`, (err as Error).message);
    return fail("Delete failed. Please try again.");
  }
}

export async function reorderResource(resource: string, ids: string[]): Promise<ActionResult> {
  await requireAdmin();
  if (!isResource(resource) || !Array.isArray(ids) || ids.length > 500 || !ids.every((i) => objectId.safeParse(i).success)) {
    return fail("Invalid request.");
  }
  try {
    await connectDB();
    await MODELS[resource].bulkWrite(ids.map((_id, i) => ({ updateOne: { filter: { _id }, update: { $set: { order: i + 1 } } } })));
    invalidate(RESOURCE_TAG[resource]);
    return { ok: true };
  } catch (err) {
    console.error(`[admin] reorder ${resource} failed:`, (err as Error).message);
    return fail("Reordering failed.");
  }
}

export async function togglePublished(resource: string, id: string, published: boolean): Promise<ActionResult> {
  await requireAdmin();
  if (!isResource(resource) || !objectId.safeParse(id).success || typeof published !== "boolean") return fail("Invalid request.");
  try {
    await connectDB();
    await MODELS[resource].updateOne({ _id: id }, { $set: { published } });
    invalidate(RESOURCE_TAG[resource]);
    return { ok: true };
  } catch {
    return fail("Update failed.");
  }
}

/* ---------------- Page content ---------------- */

export async function savePageContent(page: string, input: Record<string, unknown>): Promise<ActionResult> {
  await requireAdmin();
  if (!(page in PAGE_DEFAULTS)) return fail("Unknown page.");
  const keys = Object.keys(PAGE_DEFAULTS[page as PageKey]);
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const k of keys) {
    const v = typeof input?.[k] === "string" ? (input[k] as string).trim() : "";
    if (v.length > 4000) errors[k] = "Too long (4,000 characters max).";
    if (/Image/.test(k) && v && !/^\/(api\/uploads|images)\/[a-z0-9/_-]+\.(webp|jpg|png|avif)$/.test(v)) errors[k] = "Invalid image.";
    values[k] = v;
  }
  if (Object.keys(errors).length) return fail("Please correct the highlighted fields.", errors);

  try {
    await connectDB();
    const prev = await PageContent.findOne({ page }).select("content").lean();
    const prevContent = (prev?.content ?? {}) as Record<string, string>;
    await PageContent.updateOne({ page }, { $set: { page, content: values } }, { upsert: true });
    for (const k of keys.filter((k) => /Image/.test(k))) {
      if (prevContent[k] && prevContent[k] !== values[k]) await deleteUploadIfUnreferenced(prevContent[k]);
    }
    updateTag(`page-${page}`);
    invalidate(TAGS.pages);
    return { ok: true };
  } catch (err) {
    console.error("[admin] save page failed:", (err as Error).message);
    return fail("Saving failed. Please try again.");
  }
}

/* ---------------- Site settings ---------------- */

export async function saveSettings(input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return fail("Please correct the highlighted fields.", zodFieldErrors(parsed.error.issues));
  try {
    await connectDB();
    const prev = await SiteSettings.findOneAndUpdate({ key: "main" }, { $set: { key: "main", ...parsed.data } }, { upsert: true })
      .select("logoUrl")
      .lean();
    if (prev?.logoUrl && prev.logoUrl !== parsed.data.logoUrl) await deleteUploadIfUnreferenced(prev.logoUrl);
    invalidate(TAGS.settings);
    return { ok: true };
  } catch (err) {
    console.error("[admin] save settings failed:", (err as Error).message);
    return fail("Saving failed. Please try again.");
  }
}

/* ---------------- Inquiries (private, never cached publicly) ---------------- */

export async function updateInquiry(id: string, input: unknown): Promise<ActionResult> {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return fail("Invalid id.");
  const parsed = inquiryUpdateSchema.safeParse(input);
  if (!parsed.success) return fail("Invalid input.", zodFieldErrors(parsed.error.issues));
  try {
    await connectDB();
    const res = await Inquiry.updateOne({ _id: id }, { $set: parsed.data });
    if (res.matchedCount === 0) return fail("Inquiry not found.");
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch {
    return fail("Update failed.");
  }
}

export async function deleteInquiry(id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return fail("Invalid id.");
  try {
    await connectDB();
    await Inquiry.deleteOne({ _id: id });
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch {
    return fail("Delete failed.");
  }
}
