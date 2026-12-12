import { describe, expect, it } from "vitest";
import { isSafeFilename, isUploadFolder, parseUploadUrl, sniffImageType } from "@/lib/uploads/validate";

describe("upload folder whitelist", () => {
  it("accepts only known folders", () => {
    for (const f of ["products", "gallery", "pages", "misc"]) expect(isUploadFolder(f)).toBe(true);
    for (const f of ["", "uploads", "../pages", "Pages", "pages/", null, 1]) expect(isUploadFolder(f)).toBe(false);
  });
});

describe("filename validation and traversal rejection", () => {
  it("accepts generated-style names", () => {
    expect(isSafeFilename("log-cabin-lx2k9a-1a2b3c4d.webp")).toBe(true);
    expect(isSafeFilename("a.jpg")).toBe(true);
  });
  it.each([
    "../secret.webp",
    "..%2fsecret.webp",
    "%2e%2e%2fsecret.webp",
    "a/b.webp",
    "a\\b.webp",
    "image.svg",
    "image.html",
    "image.webp.exe",
    "Image.webp",
    ".hidden.webp",
    "image",
    "a".repeat(120) + ".webp",
    "image.webp?x=1",
  ])("rejects %s", (name) => expect(isSafeFilename(name)).toBe(false));
});

describe("upload URL parsing", () => {
  it("parses valid URLs", () => {
    expect(parseUploadUrl("/api/uploads/pages/hero-abc.webp")).toEqual({ folder: "pages", filename: "hero-abc.webp" });
  });
  it.each(["/api/uploads/etc/passwd.webp", "/api/uploads/pages/../x.webp", "https://evil.com/api/uploads/pages/a.webp", "/images/hero.webp", "", null])(
    "rejects %s",
    (u) => expect(parseUploadUrl(u)).toBeNull(),
  );
});

describe("magic byte sniffing", () => {
  const pad = (b: number[]) => new Uint8Array([...b, ...new Array(16).fill(0)]);
  it("detects real image signatures", () => {
    expect(sniffImageType(pad([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffImageType(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(sniffImageType(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 "))).toBe("image/webp");
    expect(sniffImageType(new TextEncoder().encode("\0\0\0\x1cftypavif\0\0\0\0"))).toBe("image/avif");
  });
  it("rejects HTML, SVG, executables, and short input", () => {
    expect(sniffImageType(new TextEncoder().encode("<html><script>alert(1)</script>"))).toBeNull();
    expect(sniffImageType(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg">'))).toBeNull();
    expect(sniffImageType(pad([0x4d, 0x5a, 0x90, 0x00]))).toBeNull(); // MZ (Windows exe)
    expect(sniffImageType(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });
});
