import { expect, test } from "@playwright/test";
import path from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";

const EMAIL = process.env.E2E_ADMIN_EMAIL!;
const PASSWORD = process.env.E2E_ADMIN_PASSWORD!;
test.skip(!EMAIL || !PASSWORD, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run admin tests.");

test.describe.configure({ mode: "serial" });

test("protected routes redirect to login", async ({ page }) => {
  await page.goto("/admin/services");
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test("rejects invalid credentials", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill("definitely-wrong-Password1");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Invalid email or password.")).toBeVisible();
});

test("full admin workflow", async ({ page, context }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  // Inquiry from the public form is visible and manageable
  await page.goto("/admin/inquiries?q=E2E%20Test");
  await page.getByRole("link", { name: /E2E Test Homeowner/ }).first().click();
  await page.getByLabel("Status").selectOption("contacted");
  await page.getByLabel("Internal notes").fill("Called back, booked a site visit.");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Inquiry updated.")).toBeVisible();

  // Create + publish a testimonial; it must appear on the public site immediately
  const name = `Verified Tester ${Date.now().toString(36)}`;
  await page.goto("/admin/testimonials");
  await page.getByRole("button", { name: "Add Testimonial" }).click();
  await page.getByLabel(/Customer name/).fill(name);
  await page.getByLabel(/Review text/).fill("Test review created by the automated end-to-end suite.");
  await page.getByLabel("Published").check();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Testimonial saved.")).toBeVisible();
  const pub = await context.newPage();
  await pub.goto("/testimonials");
  await expect(pub.getByText(name)).toBeVisible();

  // Upload an image into a page content field, save, and verify it renders publicly
  const dir = path.join(process.cwd(), "test-results");
  mkdirSync(dir, { recursive: true });
  const png = path.join(dir, "upload.png");
  // 1x1 PNG
  writeFileSync(png, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64"));
  await page.goto("/admin/pages?page=about");
  const newTitle = `Built on Experience ${Date.now().toString(36)}`;
  await page.getByLabel("Hero Title").fill(newTitle);
  await page.locator('input[type="file"]').first().setInputFiles(png);
  await expect(page.getByText("Image uploaded. Remember to save your changes.")).toBeVisible({ timeout: 20000 });
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Page content saved and published.")).toBeVisible();
  await pub.goto("/about");
  await expect(pub.getByRole("heading", { level: 1 })).toHaveText(newTitle);
  await expect(pub.locator('img[src*="api%2Fuploads%2Fpages"], img[src*="/api/uploads/pages/"]').first()).toBeAttached();

  // Restore defaults: clear the title and remove the uploaded image
  await page.getByLabel("Hero Title").fill("");
  await page.getByRole("button", { name: "Remove" }).first().click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Page content saved and published.")).toBeVisible();
  await pub.goto("/about");
  await expect(pub.getByRole("heading", { level: 1 })).toHaveText("Built on Experience. Driven by Craftsmanship.");

  // Delete the test testimonial with confirmation
  await page.goto("/admin/testimonials");
  await page.getByRole("searchbox").fill(name);
  await page.getByRole("button", { name: "Delete" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Testimonial deleted.")).toBeVisible();
  await pub.goto("/testimonials");
  await expect(pub.getByText(name)).toHaveCount(0);

  // Logout invalidates the session
  await page.goto("/admin");
  await page.getByRole("button", { name: "Log out" }).last().click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
});
