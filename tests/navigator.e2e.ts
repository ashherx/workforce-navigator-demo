import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function accessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

test("message to plan to request for a person", async ({ page }, info) => {
  await page.goto("/");
  await accessible(page);
  await page.screenshot({ path: info.outputPath("start.png"), fullPage: true });
  await page.getByRole("button", { name: /I work nights in a warehouse/ }).click();
  await page.getByRole("button", { name: "Find my next steps" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("A few quick questions");
  await expect(page.getByLabel("What work do you do now, or did last?")).toHaveValue("warehouse");
  await accessible(page);
  await page.screenshot({ path: info.outputPath("questions.png"), fullPage: true });
  await page.getByRole("button", { name: "Show my plan" }).click();
  await expect(page.getByText("Sample Evening Care Network")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Jobs that build on what you know" })).toBeVisible();
  await accessible(page);
  await page.screenshot({ path: info.outputPath("plan.png"), fullPage: true });
  await page.getByLabel("I agree to share this with a coach").check();
  await page.getByRole("button", { name: "Ask for a coach" }).click();
  await expect(page.getByText("nothing was sent")).toBeVisible();
});

test("urgent messages go to people, not a plan", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Tell us what’s going on in your own words.").fill("My partner hits me and I need a job");
  await page.getByRole("button", { name: "Find my next steps" }).click();
  await expect(page.getByRole("link", { name: "Call 911" })).toBeVisible();
  await accessible(page);
});

test("the list works when the message reader is down", async ({ page }) => {
  await page.route("**/api/understand", (r) => r.abort());
  await page.goto("/");
  await page.getByLabel("Food for my household").check();
  await page.getByRole("button", { name: "Find my next steps" }).click();
  await page.getByLabel("Under 18").check();
  await page.getByRole("button", { name: "Show my plan" }).click();
  await expect(page.getByText("Sample Neighborhood Pantry")).toBeVisible();
  await expect(page.getByText("we don’t collect or share your details")).toBeVisible();
});

test("a staff edit changes the next plan", async ({ page }, info) => {
  await page.goto("/staff");
  await expect(page.getByRole("heading", { name: "2 to review" })).toBeVisible();
  await accessible(page);
  await page.screenshot({ path: info.outputPath("staff.png"), fullPage: true });
  await page.getByRole("button", { name: "Review Sample Evening Care Network" }).click();
  await accessible(page);
  await page.getByLabel("Service", { exact: true }).fill("Late-shift childcare");
  await page.getByRole("button", { name: "Save and mark checked" }).click();
  await expect(page.getByRole("heading", { name: "1 to review" })).toBeVisible();
  await page.goto("/");
  await page.getByLabel("Childcare", { exact: true }).check();
  await page.getByRole("button", { name: "Find my next steps" }).click();
  await page.getByLabel("I need evening or weekend hours").check();
  await page.getByRole("button", { name: "Show my plan" }).click();
  await expect(page.getByRole("heading", { name: "Late-shift childcare" })).toBeVisible();
});
