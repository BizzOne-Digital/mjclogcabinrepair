/** Client-safe description of each admin-managed collection. Drives the generic manager UI. */
import { SERVICE_ICON_KEYS, SERVICE_OPTIONS } from "./site";
import type { UploadFolder } from "@/lib/uploads/validate";

export type FieldDef =
  | { name: string; label: string; type: "text"; required?: boolean; max?: number; help?: string }
  | { name: string; label: string; type: "textarea"; required?: boolean; max?: number; rows?: number; help?: string }
  | { name: string; label: string; type: "number"; min?: number; max?: number; step?: number; help?: string }
  | { name: string; label: string; type: "boolean"; help?: string }
  | { name: string; label: string; type: "select"; options: readonly string[]; help?: string }
  | { name: string; label: string; type: "list"; help?: string }
  | { name: string; label: string; type: "date"; help?: string }
  | { name: string; label: string; type: "image"; folder: UploadFolder; help?: string };

export type ResourceKey = "services" | "gallery" | "testimonials" | "faqs" | "products";

export type ResourceDef = {
  key: ResourceKey;
  title: string;
  singular: string;
  description: string;
  titleField: string;
  subtitleField?: string;
  imageField?: string;
  fields: FieldDef[];
  defaults: Record<string, unknown>;
};

export const RESOURCES: Record<ResourceKey, ResourceDef> = {
  services: {
    key: "services",
    title: "Services",
    singular: "Service",
    description: "Services shown on the homepage, the Services page, and the footer.",
    titleField: "title",
    subtitleField: "summary",
    imageField: "image",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 120 },
      { name: "slug", label: "URL anchor (slug)", type: "text", max: 80, help: "Lowercase and hyphens. Leave blank to generate from the title." },
      { name: "summary", label: "Short summary (cards)", type: "textarea", required: true, max: 300, rows: 2 },
      { name: "description", label: "Full description (Services page)", type: "textarea", max: 3000, rows: 5 },
      { name: "bullets", label: "Key points (one per line)", type: "list" },
      { name: "image", label: "Image", type: "image", folder: "pages" },
      { name: "imageAlt", label: "Image alt text", type: "text", max: 200 },
      { name: "icon", label: "Icon", type: "select", options: SERVICE_ICON_KEYS },
      { name: "published", label: "Published", type: "boolean" },
    ],
    defaults: { title: "", slug: "", summary: "", description: "", bullets: [], image: "", imageAlt: "", icon: "home", published: true },
  },
  gallery: {
    key: "gallery",
    title: "Gallery",
    singular: "Gallery image",
    description: "Images in the homepage Our Work gallery.",
    titleField: "title",
    subtitleField: "category",
    imageField: "image",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 120 },
      { name: "image", label: "Image", type: "image", folder: "gallery" },
      { name: "alt", label: "Alt text (describe the image)", type: "text", required: true, max: 200 },
      { name: "category", label: "Category", type: "text", max: 60 },
      { name: "illustrative", label: "Illustrative image (not an actual MJC project)", type: "boolean", help: "Turn off only for real project photos." },
      { name: "published", label: "Published", type: "boolean" },
    ],
    defaults: { title: "", image: "", alt: "", category: "", illustrative: true, published: true },
  },
  testimonials: {
    key: "testimonials",
    title: "Testimonials",
    singular: "Testimonial",
    description: "Only add genuine reviews from real customers, with their permission.",
    titleField: "name",
    subtitleField: "service",
    imageField: "photo",
    fields: [
      { name: "name", label: "Customer name", type: "text", required: true, max: 120 },
      { name: "text", label: "Review text", type: "textarea", required: true, max: 2000, rows: 5 },
      { name: "rating", label: "Rating (1 to 5)", type: "number", min: 1, max: 5, step: 1 },
      { name: "service", label: "Service", type: "select", options: ["", ...SERVICE_OPTIONS] },
      { name: "date", label: "Review date", type: "date" },
      { name: "photo", label: "Customer photo (optional)", type: "image", folder: "misc" },
      { name: "published", label: "Published", type: "boolean" },
    ],
    defaults: { name: "", text: "", rating: 5, service: "", date: "", photo: "", published: false },
  },
  faqs: {
    key: "faqs",
    title: "FAQs",
    singular: "FAQ",
    description: "Questions on the homepage. 'Services' FAQs also appear on the Services page.",
    titleField: "question",
    subtitleField: "category",
    fields: [
      { name: "question", label: "Question", type: "text", required: true, max: 300 },
      { name: "answer", label: "Answer", type: "textarea", required: true, max: 2000, rows: 5 },
      { name: "category", label: "Category", type: "select", options: ["general", "services"] },
      { name: "published", label: "Published", type: "boolean" },
    ],
    defaults: { question: "", answer: "", category: "general", published: true },
  },
  products: {
    key: "products",
    title: "Products",
    singular: "Product",
    description: "Reusable product records for internal use. There is no public shop or checkout.",
    titleField: "name",
    subtitleField: "slug",
    imageField: "image",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 160 },
      { name: "slug", label: "Slug", type: "text", max: 100, help: "Leave blank to generate from the name." },
      { name: "description", label: "Description", type: "textarea", max: 3000, rows: 4 },
      { name: "price", label: "Price (USD)", type: "number", min: 0, step: 0.01 },
      { name: "image", label: "Image", type: "image", folder: "products" },
      { name: "published", label: "Active (internal flag only)", type: "boolean" },
    ],
    defaults: { name: "", slug: "", description: "", price: 0, image: "", published: false },
  },
};
