// Applies the client's real photos to an existing database without touching admin edits:
// only fields that still hold the previous bundled defaults are changed.
import { MONGODB_URI } from "./env";
import mongoose from "mongoose";
import { Service, GalleryImage, SiteSettings, PageContent } from "../src/models";
import { DEFAULT_SERVICES, DEFAULT_GALLERY, DEFAULT_SETTINGS } from "../src/config/site";

const OLD_SERVICE = ["construction", "log-rot-repair", "maintenance", "caulking", "staining"].map((n) => `/images/services/${n}.webp`);
const OLD_GALLERY = ["/images/hero/hero-desktop.webp", ...["cabin-01", "cabin-02", "cabin-03", "lake-cabin", "timber-work", "restoration", "winter-cabin"].map((n) => `/images/gallery/${n}.webp`)];

async function main() {
  if (!MONGODB_URI) throw new Error("MONGODB_URI is not set");
  await mongoose.connect(MONGODB_URI);
  for (const s of DEFAULT_SERVICES) {
    const r = await Service.updateOne({ slug: s.slug, image: { $in: OLD_SERVICE } }, { $set: { image: s.image, imageAlt: s.imageAlt } });
    if (r.modifiedCount) console.log("service", s.slug);
  }
  const del = await GalleryImage.deleteMany({ image: { $in: OLD_GALLERY }, illustrative: true });
  for (const g of DEFAULT_GALLERY) await GalleryImage.updateOne({ image: g.image }, { $setOnInsert: g }, { upsert: true });
  console.log("gallery: removed", del.deletedCount, "illustrative, ensured", DEFAULT_GALLERY.length, "real");
  const st = await SiteSettings.updateOne({ key: "main", $or: [{ logoUrl: "" }, { logoUrl: { $exists: false } }] }, { $set: { logoUrl: DEFAULT_SETTINGS.logoUrl } });
  console.log("logo set:", st.modifiedCount);
  const pc = await PageContent.updateOne({ page: "about", "content.introImage": "/images/about/log-home.webp" }, { $set: { "content.introImage": "/images/about/real-log-home.webp" } });
  console.log("about intro:", pc.modifiedCount);
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
