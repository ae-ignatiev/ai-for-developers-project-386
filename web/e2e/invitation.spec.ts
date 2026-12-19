import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

test("Owner creates an Invitation, copies its link, and Wisher opens public details", async ({
  page,
}) => {
  const suffix = `${test.info().project.name}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const name = `Приглашение ${suffix}`;
  const description = `Публичное описание ${suffix}`;

  await page.goto("/owner/invitations");
  await expect(page.getByRole("heading", { name: "Приглашения" })).toBeVisible();
  await page.getByRole("link", { name: "Создать приглашение" }).click();
  await expect(page.getByRole("heading", { name: "Новое приглашение" })).toBeVisible();

  await page.getByLabel("Название (только для владельца)").fill(name);
  await page.getByLabel("Описание для желающих (необязательно)").fill(description);
  await page.getByLabel("Место по умолчанию (необязательно)").fill("Переговорная");
  await page.getByRole("button", { name: "Добавить длительность" }).click();
  await page.getByLabel("Длительность 2, минут").fill("60");
  await page.getByRole("checkbox", { name: "Онлайн" }).check();
  await page.getByLabel("Телефон владельца").fill("+79991234567");
  await page.getByRole("button", { name: "Создать приглашение" }).click();

  await expect(page).toHaveURL(/\/owner\/invitations\/[^/]+$/);
  await expect(page.getByRole("heading", { name: "Приглашение", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const origin = new URL(page.url()).origin;
  const displayedLink = (await page.locator("code").textContent())?.trim() ?? "";
  expect(displayedLink).toContain(`${origin}/i/`);
  await page.getByRole("button", { name: "Скопировать ссылку" }).click();
  await expect(page.getByText("Ссылка скопирована")).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(displayedLink);

  await page.goto(copied);
  await expect(page.getByRole("heading", { name: "Запись на встречу" })).toBeVisible();
  await expect(page.getByText(description)).toBeVisible();
  await expect(page.getByText("30 мин")).toBeVisible();
  await expect(page.getByText("60 мин")).toBeVisible();
  await expect(page.getByText("Офлайн", { exact: true })).toBeVisible();
  await expect(page.getByText("Онлайн", { exact: true })).toBeVisible();
  await expect(page.getByText(/место по умолчанию: Переговорная/)).toBeVisible();
  await expect(page.getByText(/желающий звонит владельцу: \+79991234567/)).toBeVisible();
  await expect(page.getByText(name)).toHaveCount(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.goto(`/i/${"x".repeat(43)}`);
  await expect(page.getByRole("heading", { name: "Запись на встречу" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Приглашение не найдено" })).toBeVisible();
});

test("Owner edits an Invitation and revokes it after explicit confirmation", async ({ page }) => {
  const suffix = `${test.info().project.name}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const name = `Приглашение ${suffix}`;
  const editedName = `Приглашение ${suffix} — новая версия`;

  await page.goto("/owner/invitations");
  await page.getByRole("link", { name: "Создать приглашение" }).click();
  await page.getByLabel("Название (только для владельца)").fill(name);
  await page.getByRole("button", { name: "Создать приглашение" }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/owner\/invitations\/[^/]+$/);
  const detailUrl = page.url();
  const origin = new URL(detailUrl).origin;
  const publicLink = (await page.locator("code").textContent())?.trim() ?? "";
  expect(publicLink).toContain(`${origin}/i/`);

  await page.getByRole("link", { name: "Изменить" }).click();
  await expect(page.getByRole("heading", { name: "Редактирование приглашения" })).toBeVisible();
  await expect(page.getByLabel("Название (только для владельца)")).toHaveValue(name);
  await expect(page.getByLabel("Место по умолчанию (необязательно)")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByLabel("Название (только для владельца)").fill(editedName);
  await page.getByRole("checkbox", { name: "Офлайн" }).uncheck();
  await page.getByRole("checkbox", { name: "Офлайн" }).check();
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page).toHaveURL(/\/owner\/invitations\/[^/]+$/);
  await expect(page.getByRole("heading", { name: editedName })).toBeVisible();

  await page.goto(publicLink);
  await expect(page.getByRole("heading", { name: "Запись на встречу" })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.goto(detailUrl);
  await expect(page.getByRole("heading", { name: editedName })).toBeVisible();
  await page.getByRole("button", { name: "Отозвать приглашение" }).click();
  await expect(page.getByRole("group", { name: "Подтверждение отзова приглашения" })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole("button", { name: "Оставить активным" }).click();
  await expect(page.getByRole("group", { name: "Подтверждение отзова приглашения" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Отозвать приглашение" }).click();
  await page.getByRole("button", { name: "Да, отозвать" }).click();

  await expect(page.getByText("Отозвано", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Приглашение отозвано: желающие не могут открыть его по ссылке."),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Изменить" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Отозвать приглашение" })).toHaveCount(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.goto(publicLink);
  await expect(page.getByRole("heading", { name: "Приглашение отозвано" })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
