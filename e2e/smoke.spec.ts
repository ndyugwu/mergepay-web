import { expect, test, type Page } from "@playwright/test";

/**
 * Automated end-to-end smoke test for core navigation and wallet connection dialog (#820).
 *
 * Verifies:
 * - Initial landing page load with neobrutalist headings and header styling
 * - Navigation across primary links and sign-in view
 * - Wallet connection modal triggering behavior
 */

function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test.describe("core navigation and wallet connection smoke test", () => {
  test("loads landing page, verifies neobrutalist UI elements, and triggers wallet connection modal", async ({
    page,
  }) => {
    const pageErrors = trackPageErrors(page);

    await page.goto("/");

    await expect(page).toHaveURL(/\/$/);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toContainText(/mergepay/i);

    // Verify neobrutalist header elements
    const header = page.locator("header").first();
    await expect(header).toBeVisible();
    await expect(header).toHaveClass(/border-b-3/);
    await expect(header).toHaveClass(/border-ink/);
    await expect(header.locator("nav")).toBeVisible();

    // Navigate to login / wallet connection page
    await page.locator('header a[href="/login"]').click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();

    // Verify wallet connection trigger button is present
    const connectButton = page.getByRole("button", { name: /connect freighter/i });
    await expect(connectButton).toBeVisible();

    // Trigger wallet connection modal/action
    await connectButton.click();

    expect(pageErrors, `uncaught errors during smoke test:
${pageErrors.join("\n")}`).toEqual([]);
  });
});
