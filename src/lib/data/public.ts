import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB, isDbConfigured } from "@/lib/db/connect";
import { FAQ, GalleryImage, PageContent, Service, SiteSettings, Testimonial } from "@/models";
import { TAGS } from "@/lib/cache/tags";
import {
  DEFAULT_FAQS,
  DEFAULT_GALLERY,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  PAGE_DEFAULTS,
  type FaqData,
  type GalleryData,
  type PageContent as PageContentT,
  type PageKey,
  type ServiceData,
  type ServiceIconKey,
  type SiteSettingsData,
} from "@/config/site";

export type PublicTestimonial = {
  id: string;
  name: string;
  text: string;
  rating: number;
  service: string;
  date: string;
  photo: string;
};

/**
 * Every reader below is cached with a tag. On DB failure it falls back to the
 * verified defaults with a short lifetime, so the site never breaks and recovers quickly.
 */
async function withFallback<T>(read: () => Promise<T>, fallback: T): Promise<T> {
  if (!isDbConfigured()) {
    cacheLife("minutes");
    return fallback;
  }
  try {
    await connectDB();
    const value = await read();
    cacheLife("days");
    return value;
  } catch (err) {
    console.error("[data] read failed, using defaults:", (err as Error).message);
    cacheLife("minutes");
    return fallback;
  }
}

export async function getSiteSettings(): Promise<SiteSettingsData> {
  "use cache";
  cacheTag(TAGS.settings);
  return withFallback(async () => {
    const doc = await SiteSettings.findOne({ key: "main" }).select("-_id -__v -createdAt -updatedAt -key").lean();
    return { ...DEFAULT_SETTINGS, ...(doc ?? {}) } as SiteSettingsData;
  }, DEFAULT_SETTINGS);
}

export async function getPageContent<K extends PageKey>(page: K): Promise<PageContentT<K>> {
  "use cache";
  cacheTag(TAGS.pages, `page-${page}`);
  const defaults = { ...PAGE_DEFAULTS[page] } as PageContentT<K>;
  return withFallback(async () => {
    const doc = await PageContent.findOne({ page }).select("content").lean();
    const stored = (doc?.content ?? {}) as Record<string, string>;
    const merged = { ...defaults } as Record<string, string>;
    for (const key of Object.keys(defaults)) {
      if (typeof stored[key] === "string" && stored[key].trim() !== "") merged[key] = stored[key];
    }
    return merged as PageContentT<K>;
  }, defaults);
}

export async function getServices(): Promise<ServiceData[]> {
  "use cache";
  cacheTag(TAGS.services);
  return withFallback(async () => {
    const docs = await Service.find({ published: true })
      .sort({ order: 1, createdAt: 1 })
      .select("slug title summary description bullets image imageAlt icon order published")
      .lean();
    if (docs.length === 0) return DEFAULT_SERVICES;
    return docs.map((d) => ({
      slug: d.slug,
      title: d.title,
      summary: d.summary,
      description: d.description ?? "",
      bullets: d.bullets ?? [],
      image: d.image ?? "",
      imageAlt: d.imageAlt || d.title,
      icon: (d.icon as ServiceIconKey) ?? "home",
      order: d.order ?? 0,
      published: true,
    }));
  }, DEFAULT_SERVICES);
}

export async function getGallery(): Promise<GalleryData[]> {
  "use cache";
  cacheTag(TAGS.gallery);
  return withFallback(async () => {
    const docs = await GalleryImage.find({ published: true })
      .sort({ order: 1, createdAt: 1 })
      .select("title alt image category illustrative order")
      .lean();
    return docs.map((d) => ({
      title: d.title,
      alt: d.alt,
      image: d.image,
      category: d.category ?? "",
      illustrative: d.illustrative ?? true,
      order: d.order ?? 0,
      published: true,
    }));
  }, DEFAULT_GALLERY);
}

export async function getFaqs(): Promise<FaqData[]> {
  "use cache";
  cacheTag(TAGS.faqs);
  return withFallback(async () => {
    const docs = await FAQ.find({ published: true }).sort({ order: 1 }).select("question answer category order").lean();
    if (docs.length === 0) return DEFAULT_FAQS;
    return docs.map((d) => ({
      question: d.question,
      answer: d.answer,
      category: (d.category as FaqData["category"]) ?? "general",
      order: d.order ?? 0,
      published: true,
    }));
  }, DEFAULT_FAQS);
}

/** Only published, genuine testimonials. Never falls back to invented reviews. */
export async function getTestimonials(): Promise<PublicTestimonial[]> {
  "use cache";
  cacheTag(TAGS.testimonials);
  return withFallback(async () => {
    const docs = await Testimonial.find({ published: true })
      .sort({ order: 1, date: -1 })
      .select("name text rating service date photo")
      .limit(200)
      .lean();
    return docs.map((d) => ({
      id: String(d._id),
      name: d.name,
      text: d.text,
      rating: d.rating,
      service: d.service ?? "",
      date: d.date ? new Date(d.date).toISOString() : "",
      photo: d.photo ?? "",
    }));
  }, [] as PublicTestimonial[]);
}
