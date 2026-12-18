import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Owner navigation, history, and public deep links use the embedded SPA", async ({ page }) => {
  await page.goto("/owner");
  await expect(page.getByRole("heading", { name: "Главная" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Кабинет владельца" })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole("link", { name: "Календарь" }).focus();
  await expect(page.getByRole("link", { name: "Календарь" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/owner\/calendar$/);
  await expect(page.getByRole("heading", { name: "Календарь" })).toBeVisible();

  await page.goBack();
  await expect(page.getByRole("heading", { name: "Главная" })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole("heading", { name: "Календарь" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Календарь" })).toBeVisible();

  await page.goto("/owner/invitations/abc");
  await expect(page.getByRole("heading", { name: "Приглашение" })).toBeVisible();
  await page.goto("/i/exampleToken");
  await expect(page.getByRole("heading", { name: "Запись на встречу" })).toBeVisible();
  await page.goto("/missing/page");
  await expect(page.getByRole("heading", { name: "Страница не найдена" })).toBeVisible();
});

test("first screen is keyboard accessible and has no axe violations", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Регистратура" })).toBeVisible();
  await expect(page.getByText("Сервис доступен")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Кабинет владельца" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Главная" })).toBeVisible();
});

test("fallback does not mask API errors or missing assets", async ({ page }) => {
  await page.goto("/owner");
  const api = await page.request.get("/api/missing");
  expect(api.status()).toBe(404);
  expect(api.headers()["content-type"]).toContain("application/json");
  expect((await api.json()).error.code).toBe("not_found");

  const asset = await page.request.get("/assets/missing.js");
  expect(asset.status()).toBe(404);
  expect(await asset.text()).not.toContain("Регистратура");
});
