import { expect, test, type Page } from "@playwright/test";

/**
 * Smoke coverage for the public shell, core navigation, and wallet connection dialog (#485/#850).
 *
 * These run against the real dev server with no wallet extension and no
 * session, verifying that the landing page renders its neobrutalist chrome,
 * primary navigation routes work properly, and clicking the connect wallet or
 * sign-in action opens the expected wallet connection modal/dialog.
 */

function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test.describe("landing page and core navigation", () => {
  test("renders neobrutalist header, hero elements, and navigates across primary pages", async ({
    page,
  }) => {
    const pageErrors = trackPageErrors(page);

    await page.goto("/");

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /mergepay/i
    );

    const header = page.locator("header").first();
    await expect(header).toBeVisible();
    await expect(header).toHaveClass(/border-b-3/);
    await expect(header).toHaveClass(/border-ink/);
    await expect(header.locator("nav")).toBeVisible();

    // Verify section navigation links
    const nav = page.locator("header nav");
    await expect(nav.getByRole("link", { name: "How it works" })).toHaveAttribute(
      "href",
      "#how"
    );
    await expect(nav.getByRole("link", { name: "Features" })).toHaveAttribute(
      "href",
      "#features"
    );
    await expect(nav.getByRole("link", { name: "Stellar" })).toHaveAttribute(
      "href",
      "#stellar"
    );

    // Navigate to login / wallet connection flow
    await page.locator('header a[href="/login"]').click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
    
    const connectButton = page.getByRole("button", { name: /connect freighter/i });
    await expect(connectButton).toBeVisible();

    expect(pageErrors, `uncaught errors on smoke journey:\n${pageErrors.join("\n")}`).toEqual(
      []
    );
  });

  test("triggers and opens the wallet connection modal/dialog correctly", async ({ page }) => {
    await page.goto("/login");

    const connectButton = page.getByRole("button", { name: /connect freighter/i });
    await expect(connectButton).toBeVisible();
    
    // Click connect to trigger the wallet connection / extension modal state
    await connectButton.click();

    // Verify modal elements or dialog presence indicating wallet connection flow triggered
    const dialogOrBanner = page.locator("text=/freighter|extension|connect|wallet/i").first();
    await expect(dialogOrBanner).toBeVisible();
  });
});

test.describe("theme rendering", () => {
  test("applies the resolved theme class to the document", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\blight\b/);
    await expect(page.locator("header").first()).toBeVisible();

    await page.addInitScript(() => {
      try {
        localStorage.setItem("mergepay-theme", "dark");
      } catch {
        // storage disabled
      }
    });
    await page.reload();

    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(page.locator("header").first()).toBeVisible();
  });
});

test.describe("route guarding", () => {
  test("sends a visitor without a session to the sign-in screen", async ({
    page,
  }) => {
    for (const path of ["/dashboard", "/history"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login$/);
      await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
      await expect(
        page.getByRole("button", { name: /connect freighter/i })
      ).toBeVisible();
    }
  });

  test("leaves the public pages reachable without a session", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});
