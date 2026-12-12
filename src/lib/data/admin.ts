import "server-only";
import { connectDB } from "@/lib/db/connect";
import { FAQ, GalleryImage, Inquiry, PageContent, Product, Service, SiteSettings, StoredUpload, Testimonial } from "@/models";
import type { ResourceKey } from "@/config/admin-resources";
import { DEFAULT_SETTINGS, PAGE_DEFAULTS, type PageKey, type SiteSettingsData } from "@/config/site";
import type { ResourceItem } from "@/components/admin/resource-manager";

/** Private admin reads: request-time only, never placed in a shared cache. Callers must requireAdmin() first. */

const toPlain = (doc: Record<string, unknown>): ResourceItem => {
  const out: Record<string, unknown> = { id: String(doc._id) };
  for (const [k, v] of Object.entries(doc)) {
    if (k === "_id" || k === "__v") continue;
    if (v instanceof Date) out[k] = k === "date" ? v.toISOString().slice(0, 10) : v.toISOString();
    else if (v && typeof v === "object" && !Array.isArray(v)) out[k] = String(v);
    else out[k] = v;
  }
  return out as ResourceItem;
};

const SELECTS: Record<ResourceKey, string> = {
  services: "slug title summary description bullets image imageAlt icon order published",
  gallery: "title alt image category illustrative order published",
  testimonials: "name text rating service date photo order published",
  faqs: "question answer category order published",
  products: "name slug description price image order published",
};

export async function listResource(resource: ResourceKey): Promise<ResourceItem[]> {
  await connectDB();
  const Model = { services: Service, gallery: GalleryImage, testimonials: Testimonial, faqs: FAQ, products: Product }[resource] as typeof Service;
  const docs = await Model.find().sort({ order: 1, createdAt: 1 }).select(SELECTS[resource]).limit(500).lean();
  return (docs as unknown as Record<string, unknown>[]).map(toPlain);
}

export async function getDashboardStats() {
  await connectDB();
  const [newInquiries, totalInquiries, services, testimonials, pendingTestimonials, gallery, faqs, uploads, recent] = await Promise.all([
    Inquiry.countDocuments({ status: "new" }),
    Inquiry.countDocuments(),
    Service.countDocuments({ published: true }),
    Testimonial.countDocuments({ published: true }),
    Testimonial.countDocuments({ published: false }),
    GalleryImage.countDocuments({ published: true }),
    FAQ.countDocuments({ published: true }),
    StoredUpload.countDocuments(),
    Inquiry.find().sort({ createdAt: -1 }).limit(6).select("name service location status createdAt").lean(),
  ]);
  return {
    newInquiries,
    totalInquiries,
    services,
    testimonials,
    pendingTestimonials,
    gallery,
    faqs,
    uploads,
    recent: recent.map((r) => ({
      id: String(r._id),
      name: r.name,
      service: r.service,
      location: r.location,
      status: r.status,
      createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : "",
    })),
  };
}

export type InquiryFilters = { q?: string; status?: string; service?: string; page?: number };
export const INQUIRY_PAGE_SIZE = 20;

export function inquiryQuery({ q, status, service }: InquiryFilters) {
  const filter: Record<string, unknown> = {};
  if (status && ["new", "contacted", "in_progress", "completed", "archived"].includes(status)) filter.status = status;
  if (service && service.length < 80) filter.service = service;
  if (q && q.trim()) {
    const rx = new RegExp(q.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { location: rx }, { message: rx }];
  }
  return filter;
}

export async function listInquiries(filters: InquiryFilters) {
  await connectDB();
  const filter = inquiryQuery(filters);
  const page = Math.max(1, Math.min(1000, filters.page || 1));
  const [total, docs] = await Promise.all([
    Inquiry.countDocuments(filter),
    Inquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * INQUIRY_PAGE_SIZE)
      .limit(INQUIRY_PAGE_SIZE)
      .select("name email phone location service contactMethod message status notes createdAt")
      .lean(),
  ]);
  return {
    total,
    page,
    pages: Math.max(1, Math.ceil(total / INQUIRY_PAGE_SIZE)),
    items: docs.map((d) => ({
      id: String(d._id),
      name: d.name,
      email: d.email,
      phone: d.phone,
      location: d.location,
      service: d.service,
      contactMethod: d.contactMethod,
      message: d.message,
      status: d.status,
      notes: d.notes ?? "",
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : "",
    })),
  };
}
export type AdminInquiry = Awaited<ReturnType<typeof listInquiries>>["items"][number];

export async function getPageContentRaw(page: PageKey) {
  await connectDB();
  const doc = await PageContent.findOne({ page }).select("content").lean();
  const stored = (doc?.content ?? {}) as Record<string, string>;
  const defaults = PAGE_DEFAULTS[page] as Record<string, string>;
  const values: Record<string, string> = {};
  for (const k of Object.keys(defaults)) values[k] = typeof stored[k] === "string" ? stored[k] : defaults[k];
  return values;
}

export async function getSettingsRaw(): Promise<SiteSettingsData> {
  await connectDB();
  const doc = await SiteSettings.findOne({ key: "main" }).select("-_id -__v -key -createdAt -updatedAt").lean();
  return { ...DEFAULT_SETTINGS, ...(doc ?? {}) } as SiteSettingsData;
}
