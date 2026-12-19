import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { invitationInput } from "../src/test/fixtures";

test("Wisher chooses duration, day and start in order and can change those choices", async ({
  page,
  request,
}) => {
  const created = await request.post("/api/owner/invitations", { data: invitationInput() });
  expect(created.status()).toBe(201);
  const { publicPath } = await created.json();
  await page.goto(publicPath);
  await page.getByRole("button", { name: "Выбрать время" }).click();

  const next = page.getByRole("button", { name: "Продолжить" });
  const back = page.getByRole("button", { name: "Назад" });
  const summary = page.getByRole("complementary");
  await expect(next).toBeDisabled();
  await page.getByRole("button", { name: "30 минут" }).click();
  await next.click();
  await expect(next).toBeDisabled();
  await expect(summary.getByText("30 мин")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const weekday = page
    .getByRole("button", {
      name: /^(понедельник|вторник|среда|четверг|пятница),/i,
      disabled: false,
    })
    .last();
  const weekdayName = await weekday.getAttribute("aria-label");
  await weekday.click();
  await next.click();
  await expect(next).toBeDisabled();
  await page.getByRole("button", { name: "09:00", exact: true }).click();
  await next.click();
  await expect(page.getByRole("heading", { name: "Осталось рассказать о встрече" })).toBeVisible();
  await expect(summary.getByText("09:00–09:30")).toBeVisible();
  await back.click();
  await expect(page.getByRole("button", { name: "09:00", pressed: true })).toBeVisible();
  await back.click();
  await expect(page.getByRole("button", { name: weekdayName ?? "", pressed: true })).toBeVisible();
  await back.click();
  await page.getByRole("button", { name: "60 минут" }).click();
  await next.click();
  await expect(next).toBeDisabled();
  await expect(summary.getByText("09:00–09:30")).toHaveCount(0);

  await page
    .getByRole("button", { name: /^(суббота|воскресенье),/i, disabled: false })
    .first()
    .click();
  await next.click();
  await expect(page.getByText("На этот день нет свободного времени")).toBeVisible();
  await expect(page.getByRole("button", { name: /^\d{2}:\d{2}$/ })).toHaveCount(0);
  await expect(next).toBeDisabled();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
