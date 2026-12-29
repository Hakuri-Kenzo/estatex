import { expect, test } from "@playwright/test";
import { checkPages, watchErrors } from "./helpers";

test("pages fit the screen and links work", async ({ page, baseURL }) => {
  const done = watchErrors(page);
  await checkPages(page, ["/", "/properties/", "/properties/blackwood-house/", "/favourites/", "/admin/"], baseURL!);
  done();
});

test("the homepage sentence searches the catalogue", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Buy or rent").selectOption("rent");
  await page.getByLabel("Country").selectOption("Canada");
  await page.getByRole("button", { name: "Show the 1 match" }).click();
  await expect(page).toHaveURL(/listing=rent.*country=Canada/);
  await expect(page.getByRole("heading", { name: "Sunline Loft" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "1 home" })).toBeVisible();
});

test("filters narrow results and can be cleared", async ({ page, isMobile }) => {
  await page.goto("/properties/");
  await page.getByRole("searchbox").pressSequentially("pool", { delay: 30 });
  await expect(page.getByRole("searchbox")).toHaveValue("pool");
  await expect(page).toHaveURL(/q=pool/);
  await expect(page.getByRole("heading", { name: "Linden Studio" })).toBeHidden();
  await page.getByRole("searchbox").fill("castle on the moon");
  await expect(page.getByRole("heading", { name: "No homes match those filters" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).last().click();
  await expect(page.getByRole("heading", { name: "Linden Studio" })).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  if (isMobile) await page.getByRole("button", { name: /^Filters/ }).click();
  await page.getByRole("button", { name: "5+" }).last().click();
  if (isMobile) await page.getByRole("button", { name: /^Show \d+ homes/ }).click();
  await expect(page).toHaveURL(/beds=5/);
  await expect(page.getByRole("heading", { name: "Linden Studio" })).toBeHidden();
});

test("favourites persist after a reload", async ({ page }) => {
  await page.goto("/properties/casa-marfil/");
  await page.getByRole("button", { name: "Save Casa Marfil" }).click();
  await page.goto("/favourites/");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Casa Marfil" })).toBeVisible();
});

test("an enquiry is validated and reaches the agent inbox", async ({ page }) => {
  await page.goto("/properties/white-court/");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Enter your full name.")).toBeVisible();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await page.getByLabel("Full name").fill("Priya Shah");
  await page.getByLabel("Email").fill("priya@example.com");
  await page.getByLabel("Message").fill("Is the pool permission transferable to a new owner?");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByRole("heading", { name: "Enquiry saved" })).toBeVisible();
  await page.goto("/admin/");
  await page.getByRole("tab", { name: /Enquiries/ }).click();
  await expect(page.getByText("Priya Shah")).toBeVisible();
  await page.getByLabel("Status of the enquiry from Priya Shah").selectOption("Closed");
  await page.reload();
  await page.getByRole("tab", { name: /Enquiries/ }).click();
  await expect(page.getByLabel("Status of the enquiry from Priya Shah")).toHaveValue("Closed");
});

test("agents can add, edit and delete a property", async ({ page }) => {
  await page.goto("/admin/");
  await page.getByRole("tab", { name: /Properties/ }).click();
  await page.getByRole("button", { name: "Add property" }).click();
  await page.getByRole("button", { name: "Publish property" }).click();
  await expect(page.getByText("Add at least one photo link.")).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill("Harbour Mill");
  await page.getByLabel("City").fill("Bergen");
  await page.getByLabel("Country").fill("Norway");
  await page.getByLabel("Price in USD").fill("990000");
  await page.getByLabel("Bedrooms").fill("3");
  await page.getByLabel("Bathrooms").fill("2");
  await page.getByLabel("Area in m²").fill("180");
  await page.getByLabel("Year built").fill("1912");
  await page.getByLabel("Photo links").fill("https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1600");
  await page.getByLabel("Summary").fill("A converted mill on the old harbour.");
  await page.getByRole("button", { name: "Publish property" }).click();
  await page.getByRole("link", { name: "Harbour Mill" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Harbour Mill" })).toBeVisible();

  await page.goto("/admin/");
  await page.getByRole("tab", { name: /Properties/ }).click();
  await page.getByRole("button", { name: "Edit Harbour Mill" }).click();
  await page.getByLabel("Price in USD").fill("950000");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("$950,000")).toBeVisible();
  await page.getByRole("button", { name: "Delete Harbour Mill" }).click();
  await page.getByRole("button", { name: "Delete property" }).click();
  await expect(page.getByRole("link", { name: "Harbour Mill" })).toBeHidden();
});

test("the gallery moves between photos", async ({ page }) => {
  await page.goto("/properties/blackwood-house/");
  await expect(page.getByText("1 / 4")).toBeVisible();
  await page.getByRole("button", { name: "Next photo" }).click();
  await expect(page.getByText("2 / 4")).toBeVisible();
});
