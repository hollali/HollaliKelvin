import { test, expect, type Locator } from "@playwright/test";

async function activeDotIndex(carousel: Locator, count: number) {
  for (let i = 0; i < count; i++) {
    const dot = carousel.getByRole("button", { name: `Go to image ${i + 1}` });
    if ((await dot.getAttribute("aria-current")) === "true") return i;
  }
  return -1;
}

async function center(locator: Locator) {
  await locator.evaluate((el) => el.scrollIntoView({ block: "center" }));
}

/**
 * Opens each phone's Photos app until it finds one with more than one
 * screenshot, since the carousel only renders for multi-image projects.
 */
async function findPhoneCarousel(page: import("@playwright/test").Page) {
  const phones = page.locator(".iphone-frame");
  await expect(phones.first()).toBeVisible({ timeout: 20_000 });

  const phoneCount = await phones.count();
  for (let i = 0; i < phoneCount; i++) {
    const phone = phones.nth(i);
    const unlock = phone.getByRole("button", { name: /^Unlock .* preview$/ });
    if ((await unlock.count()) === 0) continue;

    await center(phone);
    await unlock.click();
    await center(phone);
    await phone.getByRole("button", { name: "Photos" }).click();

    const carousel = phone.locator('[aria-roledescription="carousel"]');
    await carousel
      .waitFor({ state: "visible", timeout: 3_000 })
      .catch(() => undefined);

    if (await carousel.count()) {
      const dotCount = await carousel
        .getByRole("button", { name: /^Go to image/ })
        .count();
      if (dotCount > 1) return { carousel, dotCount };
    }

    await center(phone);
    await phone.getByRole("button", { name: "Back to home screen" }).click();
  }
  return null;
}

test("image carousel supports arrows, dots, and keyboard", async ({ page }) => {
  await page.goto("/projects");

  const found = await findPhoneCarousel(page);
  if (!found) {
    test.skip(true, "no mobile project with multiple images");
    return;
  }
  const { carousel, dotCount } = found;

  await carousel.hover(); // pauses autoplay
  await page.waitForTimeout(150);

  const start = await activeDotIndex(carousel, dotCount);
  expect(start).toBeGreaterThanOrEqual(0);

  await carousel.getByRole("button", { name: "Next image" }).click();
  expect(await activeDotIndex(carousel, dotCount)).toBe((start + 1) % dotCount);

  await carousel.getByRole("button", { name: "Previous image" }).click();
  expect(await activeDotIndex(carousel, dotCount)).toBe(start);

  await carousel.getByRole("button", { name: `Go to image ${dotCount}` }).click();
  expect(await activeDotIndex(carousel, dotCount)).toBe(dotCount - 1);

  await carousel.focus();
  await page.keyboard.press("ArrowRight");
  expect(await activeDotIndex(carousel, dotCount)).toBe(0);
});
