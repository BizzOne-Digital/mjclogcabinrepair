import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import sharp from "sharp";

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

describe("MongoDB image storage", () => {
  it("normalizes, stores, protects shared references, and deletes", async () => {
    const { storeImage, deleteUploadIfUnreferenced, isReferenced, cleanupOrphanedUploads } = await import("@/lib/uploads/store");
    const { StoredUpload, Service, GalleryImage } = await import("@/models");
    const png = await sharp({ create: { width: 3200, height: 1800, channels: 3, background: "#f86a00" } }).png().toBuffer();

    const stored = await storeImage(png, "My Photo.PNG", "pages");
    expect(stored.url).toMatch(/^\/api\/uploads\/pages\/my-photo-[a-z0-9]+-[a-f0-9]{8}\.webp$/);
    const doc = await StoredUpload.findOne({ filename: stored.filename }).lean();
    expect(doc?.mimeType).toBe("image/webp");
    expect(doc?.width).toBe(2560); // resized to max edge

    // Shared reference: used by two documents
    await Service.create({ slug: "a", title: "A service", summary: "Summary text", image: stored.url });
    await GalleryImage.create({ title: "G", alt: "Alt text", image: stored.url });
    expect(await isReferenced(stored.url)).toBe(true);
    expect(await deleteUploadIfUnreferenced(stored.url)).toBe(false);

    await Service.deleteMany({});
    expect(await deleteUploadIfUnreferenced(stored.url)).toBe(false); // gallery still uses it
    await GalleryImage.deleteMany({});
    expect(await deleteUploadIfUnreferenced(stored.url)).toBe(true);
    expect(await StoredUpload.countDocuments()).toBe(0);

    // Orphan cleanup only removes old unreferenced uploads
    const orphan = await storeImage(png, "orphan.png", "misc");
    expect((await cleanupOrphanedUploads(24)).removed).toBe(0);
    await StoredUpload.collection.updateOne({ filename: orphan.filename }, { $set: { createdAt: new Date(Date.now() - 48 * 3600e3) } });
    expect((await cleanupOrphanedUploads(24)).removed).toBe(1);
  });

  it("rejects non-images and disguised files", async () => {
    const { storeImage } = await import("@/lib/uploads/store");
    await expect(storeImage(Buffer.from("<html><script>alert(1)</script></html>".padEnd(64)), "x.png", "misc")).rejects.toThrow(/Unsupported/);
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    await expect(storeImage(svg, "x.svg", "misc")).rejects.toThrow(/Unsupported/);
    // Valid JPEG header but corrupt body
    const fake = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 7)]);
    await expect(storeImage(fake, "x.jpg", "misc")).rejects.toThrow();
  });

  it("finds references inside page content maps", async () => {
    const { isReferenced } = await import("@/lib/uploads/store");
    const { PageContent } = await import("@/models");
    await PageContent.create({ page: "home", content: { heroImage: "/api/uploads/pages/hero-x1-aaaaaaaa.webp", heroTitle: "Hi" } });
    expect(await isReferenced("/api/uploads/pages/hero-x1-aaaaaaaa.webp")).toBe(true);
    expect(await isReferenced("/api/uploads/pages/other-x1-aaaaaaaa.webp")).toBe(false);
  });

  it("enforces the rate limit window", async () => {
    vi.doMock("next/headers", () => ({ headers: async () => new Headers() }));
    const { rateLimit } = await import("@/lib/security/rate-limit");
    const results = [];
    for (let i = 0; i < 4; i++) results.push((await rateLimit("test", "1.2.3.4", 3, 60)).ok);
    expect(results).toEqual([true, true, true, false]);
  });
});
