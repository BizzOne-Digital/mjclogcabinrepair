import { expect, test, type Page } from "@playwright/test";

const PAGES = ["/", "/about", "/services", "/testimonials", "/contact"];
const WIDTHS = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

test.describe("public pages", () => {
  for (const path of PAGES) {
    test(`${path} renders with one h1, metadata, and no console errors`, async ({ page }) => {
      const errors = trackErrors(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page).toHaveTitle(/MJC Log Cabin Repair/);
      expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toContain(path === "/" ? "" : path);
      await page.mouse.wheel(0, 20000);
      await page.waitForTimeout(600);
      const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== "lazy").map((i) => i.src));
      expect(broken).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  for (const width of WIDTHS) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of PAGES) {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }

  test("phone and email links are correct", async ({ page }) => {
    await page.goto("/");
    expect(await page.locator('a[href="tel:+12076317411"]').count()).toBeGreaterThan(2);
    expect(await page.locator('a[href="mailto:mjclogcabinrepair@aol.com"]').count()).toBeGreaterThan(0);
  });

  test("no invented testimonials from the mockup", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/John R\.|Karen M\.|David L\./)).toHaveCount(0);
  });

  test("mobile navigation opens, locks scroll, and closes on navigation", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Site navigation" });
    await expect(drawer).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    await drawer.getByRole("link", { name: "Services" }).click();
    await expect(page).toHaveURL(/\/services$/);
    await expect(drawer).toBeHidden();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Site navigation" })).toBeHidden();
  });

  test("gallery lightbox supports keyboard navigation", async ({ page }) => {
    await page.goto("/");
    const first = page.getByRole("button", { name: /^View larger:/ }).first();
    await first.scrollIntoViewIfNeeded();
    await first.click();
    const dialog = page.locator("dialog[open]");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/^1 \/ \d+$/)).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByText(/^2 \/ \d+$/)).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(dialog.getByText(/^1 \/ \d+$/)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });

  test("FAQ accordion toggles", async ({ page }) => {
    await page.goto("/");
    const q = page.getByRole("button", { name: "Do you provide winter snow plowing?" });
    await q.scrollIntoViewIfNeeded();
    await expect(q).toHaveAttribute("aria-expanded", "false");
    await q.click();
    await expect(q).toHaveAttribute("aria-expanded", "true");
  });

  test("service quote button preselects the service", async ({ page }) => {
    await page.goto("/services");
    await page.locator("#log-rot-repair").getByRole("link", { name: /Request a Quote/ }).click();
    await expect(page).toHaveURL(/service=log-rot-repair/);
    await expect(page.getByLabel(/Service Required/)).toHaveValue("Log Rot Repair");
  });

  test("invalid service parameter is ignored", async ({ page }) => {
    await page.goto("/contact?service=<script>");
    await expect(page.getByLabel(/Service Required/)).toHaveValue("");
  });

  test("contact form validates, then submits successfully", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Submit Quote Request" }).click();
    await expect(page.getByText("Please enter your full name.")).toBeVisible();
    await expect(page.getByText("Please agree to be contacted about your request.")).toBeVisible();

    await page.getByLabel(/Full Name/).fill("E2E Test Homeowner");
    await page.getByLabel(/Email Address/).fill("e2e-test@example.com");
    await page.getByLabel(/Phone Number/).fill("(207) 555-0199");
    await page.getByLabel(/Property Location/).fill("Augusta");
    await page.getByLabel(/Service Required/).selectOption("Caulking & Sealing");
    await page.getByRole("radio", { name: "Email" }).check();
    await page.getByLabel(/Project Description/).fill(`Gaps between logs on the north side need resealing. Run ${Date.now()}`);
    await page.getByRole("checkbox", { name: /I agree/ }).check();
    await page.getByRole("button", { name: "Submit Quote Request" }).click();
    await expect(page.getByText("Thank you. Your request has been received.")).toBeVisible({ timeout: 15000 });
  });
});
