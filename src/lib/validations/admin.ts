import { z } from "zod";
import { SERVICE_ICON_KEYS, SERVICE_OPTIONS } from "@/config/site";
import type { ResourceKey } from "@/config/admin-resources";

/** Image fields accept only our upload URLs, bundled images, or empty. */
export const imageUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^\/api\/uploads\/[a-z]+\/[a-z0-9-]+\.(webp|jpg|png|avif)$/.test(v) || /^\/images\/[a-z0-9/_-]+\.(webp|jpg|png|avif)$/.test(v), "Invalid image URL.");

const slug = z
  .string()
  .trim()
  .max(100)
  .refine((v) => v === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v), "Use lowercase letters, numbers, and hyphens.");

const httpsUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/.test(v), "Must be a full https:// link.");

export const RESOURCE_SCHEMAS = {
  services: z.object({
    title: z.string().trim().min(2).max(120),
    slug,
    summary: z.string().trim().min(5).max(300),
    description: z.string().trim().max(3000).default(""),
    bullets: z.array(z.string().trim().min(1).max(200)).max(12).default([]),
    image: imageUrl.default(""),
    imageAlt: z.string().trim().max(200).default(""),
    icon: z.enum(SERVICE_ICON_KEYS).default("home"),
    published: z.boolean().default(true),
  }),
  gallery: z.object({
    title: z.string().trim().min(2).max(120),
    image: imageUrl.refine((v) => v !== "", "Please upload an image."),
    alt: z.string().trim().min(3).max(200),
    category: z.string().trim().max(60).default(""),
    illustrative: z.boolean().default(true),
    published: z.boolean().default(true),
  }),
  testimonials: z.object({
    name: z.string().trim().min(2).max(120),
    text: z.string().trim().min(5).max(2000),
    rating: z.coerce.number().int().min(1).max(5),
    service: z.union([z.enum(SERVICE_OPTIONS), z.literal("")]).default(""),
    date: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).default(""),
    photo: imageUrl.default(""),
    published: z.boolean().default(false),
  }),
  faqs: z.object({
    question: z.string().trim().min(5).max(300),
    answer: z.string().trim().min(5).max(2000),
    category: z.enum(["general", "services"]).default("general"),
    published: z.boolean().default(true),
  }),
  products: z.object({
    name: z.string().trim().min(2).max(160),
    slug,
    description: z.string().trim().max(3000).default(""),
    price: z.coerce.number().min(0).max(1_000_000).default(0),
    image: imageUrl.default(""),
    published: z.boolean().default(false),
  }),
} satisfies Record<ResourceKey, z.ZodTypeAny>;

export const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(200),
  phone: z.string().trim().min(7).max(40).regex(/^[0-9+().\-\s]+$/, "Invalid phone number."),
  email: z.string().trim().max(254).email(),
  serviceArea: z.string().trim().max(120),
  logoUrl: imageUrl,
  footerText: z.string().trim().max(600),
  facebookUrl: httpsUrl,
  instagramUrl: httpsUrl,
  youtubeUrl: httpsUrl,
  showMobileActionBar: z.boolean(),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(["new", "contacted", "in_progress", "completed", "archived"]),
  notes: z.string().max(4000),
});

export const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id.");
