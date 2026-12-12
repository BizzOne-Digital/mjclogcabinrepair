import mongoose, { Schema, model, models, type Model, type Types } from "mongoose";

/* Explicit interfaces avoid Mongoose's deep schema type inference (keeps tsc fast). */
type Stamps = { createdAt?: Date; updatedAt?: Date };
export interface AdminUserDoc extends Stamps { email: string; name: string; passwordHash: string; role: "admin"; lastLoginAt?: Date }
export interface SessionDoc extends Stamps { tokenHash: string; userId: Types.ObjectId; expiresAt: Date; userAgent?: string }
export interface RateLimitDoc { key: string; count: number; expiresAt: Date }
export interface SiteSettingsDoc extends Stamps {
  key: string; businessName: string; tagline: string; phone: string; email: string; serviceArea: string; logoUrl: string;
  footerText: string; facebookUrl: string; instagramUrl: string; youtubeUrl: string; showMobileActionBar: boolean;
}
export interface PageContentDoc extends Stamps { page: string; content: Map<string, string> | Record<string, string>; published: boolean }
export interface ServiceDoc extends Stamps {
  slug: string; title: string; summary: string; description: string; bullets: string[]; image: string; imageAlt: string;
  icon: string; order: number; published: boolean;
}
export interface TestimonialDoc extends Stamps { name: string; text: string; rating: number; service: string; date: Date; photo: string; order: number; published: boolean }
export interface GalleryImageDoc extends Stamps { title: string; alt: string; image: string; category: string; illustrative: boolean; order: number; published: boolean }
export interface FAQDoc extends Stamps { question: string; answer: string; category: "general" | "services"; order: number; published: boolean }
export type InquiryStatus = "new" | "contacted" | "in_progress" | "completed" | "archived";
export interface InquiryDoc extends Stamps {
  name: string; email: string; phone: string; location: string; service: string; contactMethod: "phone" | "email" | "either";
  message: string; status: InquiryStatus; notes: string; emailNotified: boolean;
}
export interface ProductDoc extends Stamps { name: string; slug: string; description: string; price: number; image: string; order: number; published: boolean }
export interface StoredUploadDoc extends Stamps { folder: "products" | "gallery" | "pages" | "misc"; filename: string; mimeType: string; size: number; width?: number; height?: number; data: Buffer }

function getModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (models[name] as Model<T>) || model<T>(name, schema);
}

/* ---------- Admin + sessions ---------- */
const AdminUserSchema = new Schema<AdminUserDoc>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    name: { type: String, default: "Administrator", maxlength: 120 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin"], default: "admin" },
    lastLoginAt: Date,
  },
  { timestamps: true },
);
export const AdminUser = getModel<AdminUserDoc>("AdminUser", AdminUserSchema);

const SessionSchema = new Schema<SessionDoc>(
  {
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, index: true },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String, maxlength: 300 },
  },
  { timestamps: true },
);
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const Session = getModel<SessionDoc>("Session", SessionSchema);

/* ---------- Rate limiting (works across serverless instances) ---------- */
const RateLimitSchema = new Schema<RateLimitDoc>({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});
RateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const RateLimit = getModel<RateLimitDoc>("RateLimit", RateLimitSchema);

/* ---------- Site content ---------- */
const SiteSettingsSchema = new Schema<SiteSettingsDoc>(
  {
    key: { type: String, default: "main", unique: true },
    businessName: { type: String, required: true, maxlength: 120 },
    tagline: { type: String, maxlength: 200, default: "" },
    phone: { type: String, required: true, maxlength: 40 },
    email: { type: String, required: true, maxlength: 254 },
    serviceArea: { type: String, maxlength: 120, default: "" },
    logoUrl: { type: String, maxlength: 300, default: "" },
    footerText: { type: String, maxlength: 600, default: "" },
    facebookUrl: { type: String, maxlength: 300, default: "" },
    instagramUrl: { type: String, maxlength: 300, default: "" },
    youtubeUrl: { type: String, maxlength: 300, default: "" },
    showMobileActionBar: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export const SiteSettings = getModel<SiteSettingsDoc>("SiteSettings", SiteSettingsSchema);

const PageContentSchema = new Schema<PageContentDoc>(
  {
    page: { type: String, required: true, unique: true, enum: ["home", "about", "services", "testimonials", "contact"] },
    content: { type: Map, of: String, default: {} },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export const PageContent = getModel<PageContentDoc>("PageContent", PageContentSchema);

const ServiceSchema = new Schema<ServiceDoc>(
  {
    slug: { type: String, required: true, unique: true, maxlength: 80 },
    title: { type: String, required: true, maxlength: 120 },
    summary: { type: String, required: true, maxlength: 300 },
    description: { type: String, default: "", maxlength: 3000 },
    bullets: { type: [String], default: [] },
    image: { type: String, default: "", maxlength: 300 },
    imageAlt: { type: String, default: "", maxlength: 200 },
    icon: { type: String, default: "home", maxlength: 30 },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);
ServiceSchema.index({ published: 1, order: 1 });
export const Service = getModel<ServiceDoc>("Service", ServiceSchema);

const TestimonialSchema = new Schema<TestimonialDoc>(
  {
    name: { type: String, required: true, maxlength: 120 },
    text: { type: String, required: true, maxlength: 2000 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    service: { type: String, default: "", maxlength: 120 },
    date: { type: Date, default: Date.now },
    photo: { type: String, default: "", maxlength: 300 },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);
TestimonialSchema.index({ published: 1, order: 1, date: -1 });
export const Testimonial = getModel<TestimonialDoc>("Testimonial", TestimonialSchema);

const GalleryImageSchema = new Schema<GalleryImageDoc>(
  {
    title: { type: String, required: true, maxlength: 120 },
    alt: { type: String, required: true, maxlength: 200 },
    image: { type: String, required: true, maxlength: 300 },
    category: { type: String, default: "", maxlength: 60 },
    illustrative: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);
GalleryImageSchema.index({ published: 1, order: 1 });
export const GalleryImage = getModel<GalleryImageDoc>("GalleryImage", GalleryImageSchema);

const FAQSchema = new Schema<FAQDoc>(
  {
    question: { type: String, required: true, maxlength: 300 },
    answer: { type: String, required: true, maxlength: 2000 },
    category: { type: String, enum: ["general", "services"], default: "general" },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);
FAQSchema.index({ published: 1, order: 1 });
export const FAQ = getModel<FAQDoc>("FAQ", FAQSchema);

const InquirySchema = new Schema<InquiryDoc>(
  {
    name: { type: String, required: true, maxlength: 120 },
    email: { type: String, required: true, maxlength: 254 },
    phone: { type: String, required: true, maxlength: 40 },
    location: { type: String, required: true, maxlength: 160 },
    service: { type: String, required: true, maxlength: 80 },
    contactMethod: { type: String, enum: ["phone", "email", "either"], default: "either" },
    message: { type: String, required: true, maxlength: 4000 },
    status: { type: String, enum: ["new", "contacted", "in_progress", "completed", "archived"], default: "new", index: true },
    notes: { type: String, default: "", maxlength: 4000 },
    emailNotified: { type: Boolean, default: false },
  },
  { timestamps: true },
);
InquirySchema.index({ createdAt: -1 });
InquirySchema.index({ service: 1, status: 1 });
export const Inquiry = getModel<InquiryDoc>("Inquiry", InquirySchema);

/** Reusable admin module. Intentionally never rendered on the public site. */
const ProductSchema = new Schema<ProductDoc>(
  {
    name: { type: String, required: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, maxlength: 100 },
    description: { type: String, default: "", maxlength: 3000 },
    price: { type: Number, min: 0, default: 0 },
    image: { type: String, default: "", maxlength: 300 },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);
export const Product = getModel<ProductDoc>("Product", ProductSchema);

/* ---------- Uploaded binaries (never mixed into content documents) ---------- */
const StoredUploadSchema = new Schema<StoredUploadDoc>(
  {
    folder: { type: String, required: true, enum: ["products", "gallery", "pages", "misc"] },
    filename: { type: String, required: true, maxlength: 120 },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    width: Number,
    height: Number,
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
);
StoredUploadSchema.index({ folder: 1, filename: 1 }, { unique: true });
export const StoredUpload = getModel<StoredUploadDoc>("StoredUpload", StoredUploadSchema);

export { mongoose };
