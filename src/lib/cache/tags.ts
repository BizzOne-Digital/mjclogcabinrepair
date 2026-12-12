export const TAGS = {
  settings: "site-settings",
  pages: "pages",
  services: "services",
  gallery: "gallery",
  testimonials: "testimonials",
  faqs: "faqs",
  products: "products",
} as const;

export type CacheTag = (typeof TAGS)[keyof typeof TAGS];

/** Public routes affected by each tag (used with revalidatePath). */
export const TAG_PATHS: Record<CacheTag, string[]> = {
  "site-settings": ["/", "/about", "/services", "/testimonials", "/contact"],
  pages: ["/", "/about", "/services", "/testimonials", "/contact"],
  services: ["/", "/services", "/contact"],
  gallery: ["/"],
  testimonials: ["/", "/testimonials"],
  faqs: ["/", "/services"],
  products: [],
};
