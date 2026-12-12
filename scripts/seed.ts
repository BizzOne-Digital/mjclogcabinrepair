/**
 * Idempotent content seed. Safe to run repeatedly:
 * - never overwrites existing admin edits
 * - inserts missing services by slug
 * - inserts FAQs / gallery only when those collections are empty
 * - never creates testimonials (only genuine reviews may be published)
 */
import { MONGODB_URI } from "./env";
import mongoose from "mongoose";
import { FAQ, GalleryImage, PageContent, Service, SiteSettings } from "../src/models";
import { DEFAULT_FAQS, DEFAULT_GALLERY, DEFAULT_SERVICES, DEFAULT_SETTINGS, PAGE_DEFAULTS } from "../src/config/site";

async function main() {
  await mongoose.connect(MONGODB_URI!);
  await Promise.all([SiteSettings, PageContent, Service, FAQ, GalleryImage].map((m) => m.syncIndexes()));

  const s = await SiteSettings.updateOne({ key: "main" }, { $setOnInsert: { key: "main", ...DEFAULT_SETTINGS } }, { upsert: true });
  console.log(s.upsertedCount ? "Created site settings" : "Site settings exist (kept)");

  for (const [page, content] of Object.entries(PAGE_DEFAULTS)) {
    const r = await PageContent.updateOne({ page }, { $setOnInsert: { page, content, published: true } }, { upsert: true });
    console.log(r.upsertedCount ? `Created page content: ${page}` : `Page content exists: ${page} (kept)`);
  }

  for (const svc of DEFAULT_SERVICES) {
    const r = await Service.updateOne({ slug: svc.slug }, { $setOnInsert: svc }, { upsert: true });
    if (r.upsertedCount) console.log(`Created service: ${svc.title}`);
  }

  if ((await FAQ.estimatedDocumentCount()) === 0) {
    await FAQ.insertMany(DEFAULT_FAQS);
    console.log(`Created ${DEFAULT_FAQS.length} FAQs`);
  } else console.log("FAQs exist (kept)");

  if ((await GalleryImage.estimatedDocumentCount()) === 0) {
    await GalleryImage.insertMany(DEFAULT_GALLERY);
    console.log(`Created ${DEFAULT_GALLERY.length} gallery images (marked illustrative)`);
  } else console.log("Gallery exists (kept)");

  console.log("Seed complete. No testimonials were created.");
  await mongoose.disconnect();
}

main().catch(async (e) => {
  console.error("Seed failed:", e.message);
  await mongoose.disconnect();
  process.exit(1);
});
