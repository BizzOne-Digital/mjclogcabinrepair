// One-off: converts the client's original photos (client-assets/originals) into optimized site images.
/* eslint-disable @typescript-eslint/no-require-imports */
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const SRC = "client-assets/originals";
const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".jpg")).sort();
const f = (i) => path.join(SRC, files[i]);
const out = (p) => { const o = path.join("public/images", p); fs.mkdirSync(path.dirname(o), { recursive: true }); return o; };

// [index, output, width, height, position]
const JOBS = [
  [50, "services/real-construction.webp", 1200, 900, "centre"],
  [27, "services/real-log-rot-repair.webp", 1200, 900, "centre"],
  [22, "services/real-maintenance.webp", 1200, 900, "centre"],
  [3, "services/real-caulking.webp", 1200, 900, "east"],
  [37, "services/real-staining.webp", 1200, 900, "centre"],
  [40, "about/real-owner-build.webp", 1400, 1100, "west"],
  [42, "about/real-log-home.webp", 1400, 1000, "centre"],
  [50, "projects/new-build-framing.webp", 1400, 1000, "centre"],
  [4, "projects/new-build-walls.webp", 1400, 1000, "centre"],
  [32, "projects/log-home-chimney.webp", 1000, 1400, "centre"],
  [42, "projects/new-build-finished.webp", 1400, 1000, "centre"],
  [48, "projects/lodge-restoration.webp", 1400, 1000, "centre"],
  [3, "projects/cabin-sealing.webp", 1400, 1000, "east"],
  [9, "projects/a-frame-stain.webp", 1400, 1000, "centre"],
  [41, "projects/corner-notch-repair.webp", 1000, 1400, "centre"],
  [24, "projects/sill-log-replacement.webp", 1400, 1000, "centre"],
  [33, "projects/interior-renovation.webp", 1400, 1000, "centre"],
];
(async () => {
  for (const [i, o, w, h, pos] of JOBS) {
    await sharp(f(i)).rotate().resize(w, h, { fit: "cover", position: pos }).modulate({ saturation: 1.05 }).sharpen({ sigma: 0.6 }).webp({ quality: 80 }).toFile(out(o));
    console.log("wrote", o);
  }
  // Logo: make the white background transparent by flood-filling from the edges.
  const { data, info } = await sharp(f(15)).rotate().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const seen = new Uint8Array(W * H);
  const white = (p) => data[p * 4] > 228 && data[p * 4 + 1] > 228 && data[p * 4 + 2] > 228;
  const stack = [];
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
  while (stack.length) {
    const p = stack.pop();
    if (seen[p] || !white(p)) continue;
    seen[p] = 1; data[p * 4 + 3] = 0;
    const x = p % W, y = (p / W) | 0;
    if (x > 0) stack.push(p - 1); if (x < W - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - W); if (y < H - 1) stack.push(p + W);
  }
  await sharp(data, { raw: { width: W, height: H, channels: 4 } }).trim().resize({ height: 400 }).webp({ quality: 92, alphaQuality: 100 }).toFile(out("branding/mjc-logo.webp"));
  console.log("wrote branding/mjc-logo.webp");
})();
