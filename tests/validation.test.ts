import { describe, expect, it } from "vitest";
import { inquirySchema, serviceFromParam } from "@/lib/validations/inquiry";
import { RESOURCE_SCHEMAS, imageUrl, settingsSchema } from "@/lib/validations/admin";
import { safeImage, slugify, telHref } from "@/lib/utils";

const valid = {
  name: "Jane Homeowner",
  email: "jane@example.com",
  phone: "(207) 555-0100",
  location: "Bangor",
  service: "Log Rot Repair",
  contactMethod: "phone",
  message: "Several logs on the south wall are soft and need repair.",
  consent: true,
  website: "",
};

describe("inquiry schema", () => {
  it("accepts a valid inquiry", () => expect(inquirySchema.safeParse(valid).success).toBe(true));
  it("requires consent", () => expect(inquirySchema.safeParse({ ...valid, consent: false }).success).toBe(false));
  it("rejects bad email and phone", () => {
    expect(inquirySchema.safeParse({ ...valid, email: "nope" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...valid, phone: "abc" }).success).toBe(false);
  });
  it("rejects unknown services", () => expect(inquirySchema.safeParse({ ...valid, service: "Roofing" }).success).toBe(false));
  it("flags a filled honeypot", () => expect(inquirySchema.safeParse({ ...valid, website: "http://spam" }).success).toBe(false));
  it("rejects too-short messages", () => expect(inquirySchema.safeParse({ ...valid, message: "hi" }).success).toBe(false));
});

describe("service query parameter mapping", () => {
  it("maps known slugs", () => expect(serviceFromParam("caulking-sealing")).toBe("Caulking & Sealing"));
  it.each(["", null, "unknown", "<script>", "LOG-ROT-REPAIR", "a".repeat(100)])("ignores %s", (v) => expect(serviceFromParam(v)).toBeUndefined());
});

describe("admin validation", () => {
  it("only allows upload or bundled image URLs", () => {
    expect(imageUrl.safeParse("/api/uploads/pages/a-1.webp").success).toBe(true);
    expect(imageUrl.safeParse("/images/hero/hero-desktop.webp").success).toBe(true);
    expect(imageUrl.safeParse("").success).toBe(true);
    for (const bad of ["javascript:alert(1)", "https://evil.com/x.webp", "/api/uploads/pages/../x.webp", "/images/x.svg"]) {
      expect(imageUrl.safeParse(bad).success).toBe(false);
    }
  });
  it("rejects testimonial ratings outside 1-5", () => {
    const base = { name: "A Person", text: "Great work done.", service: "", date: "", photo: "", published: true };
    expect(RESOURCE_SCHEMAS.testimonials.safeParse({ ...base, rating: 6 }).success).toBe(false);
    expect(RESOURCE_SCHEMAS.testimonials.safeParse({ ...base, rating: 5 }).success).toBe(true);
  });
  it("requires https social links", () => {
    const s = { businessName: "MJC", tagline: "", phone: "(207) 631-7411", email: "a@b.co", serviceArea: "", logoUrl: "", footerText: "", instagramUrl: "", youtubeUrl: "", showMobileActionBar: true };
    expect(settingsSchema.safeParse({ ...s, facebookUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...s, facebookUrl: "https://facebook.com/x" }).success).toBe(true);
  });
});

describe("utilities", () => {
  it("builds tel links", () => expect(telHref("(207) 631-7411")).toBe("tel:+12076317411"));
  it("slugifies", () => expect(slugify("Caulking & Sealing!")).toBe("caulking-sealing"));
  it("falls back for untrusted image sources", () => {
    expect(safeImage("https://evil.com/a.png", "/images/x.webp")).toBe("/images/x.webp");
    expect(safeImage("/api/uploads/pages/a.webp", "/images/x.webp")).toBe("/api/uploads/pages/a.webp");
    expect(safeImage(undefined, "/images/x.webp")).toBe("/images/x.webp");
  });
});
