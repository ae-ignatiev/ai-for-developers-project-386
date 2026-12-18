import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { MemoryRouter } from "react-router-dom";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../App";
import { errorEnvelope, ownerInvitation, publicInvitation } from "../../test/fixtures";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  Reflect.deleteProperty(navigator, "clipboard");
});
afterAll(() => server.close());

let writeText: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;

beforeEach(() => {
  writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
});

function installClipboard() {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("Owner invitations list and detail", () => {
  it("copies the origin plus publicPath from the master list", async () => {
    server.use(
      http.get("/api/owner/invitations", () =>
        HttpResponse.json({ invitations: [ownerInvitation({ publicPath: "/i/list-token" })] }),
      ),
    );
    const user = userEvent.setup();
    installClipboard();
    renderAt("/owner/invitations");
    expect(await screen.findByRole("link", { name: "Подбор времени" })).toBeDefined();
    const expected = `${window.location.origin}/i/list-token`;
    expect(screen.getByText(expected)).toBeDefined();

    await user.click(
      screen.getByRole("button", { name: "Скопировать ссылку для «Подбор времени»" }),
    );
    expect(await screen.findByText("Ссылка скопирована")).toBeDefined();
    expect(writeText).toHaveBeenCalledWith(expected);
  });

  it("reports copy failure and offers the exact URL", async () => {
    writeText.mockRejectedValueOnce(new Error("permission denied"));
    server.use(
      http.get("/api/owner/invitations", () =>
        HttpResponse.json({ invitations: [ownerInvitation({ publicPath: "/i/detail-token" })] }),
      ),
      http.get("/api/owner/invitations/id-1", () =>
        HttpResponse.json(ownerInvitation({ publicPath: "/i/detail-token" })),
      ),
    );
    const user = userEvent.setup();
    installClipboard();
    renderAt("/owner/invitations/id-1");
    expect(await screen.findByRole("heading", { name: "Подбор времени" })).toBeDefined();
    await user.click(screen.getByRole("button", { name: "Скопировать ссылку" }));
    const message = await screen.findByText(/Не удалось скопировать ссылку/);
    expect(message.textContent).toContain(`${window.location.origin}/i/detail-token`);
  });

  it("shows a revoked invitation without an active copy action", async () => {
    server.use(
      http.get("/api/owner/invitations/id-1", () =>
        HttpResponse.json(
          ownerInvitation({
            status: "revoked",
            revision: 2,
            revokedAt: "2026-12-20T10:00:00Z",
          }),
        ),
      ),
    );
    renderAt("/owner/invitations/id-1");
    expect(await screen.findByText("Отозвано")).toBeDefined();
    expect(
      screen.getByText("Приглашение отозвано: желающие не могут открыть его по ссылке."),
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: "Скопировать ссылку" })).toBeNull();
  });

  it("shows a clear missing state for an unknown invitation", async () => {
    server.use(
      http.get("/api/owner/invitations/id-1", () =>
        HttpResponse.json(errorEnvelope("invitation_not_found", "Invitation not found"), {
          status: 404,
        }),
      ),
    );
    renderAt("/owner/invitations/id-1");
    expect(await screen.findByText("Приглашение не найдено.")).toBeDefined();
  });
});

describe("Create Invitation form", () => {
  it("shows conditional format fields and clears them when disabled", async () => {
    const user = userEvent.setup();
    renderAt("/owner/invitations/new");
    expect(screen.getByRole("heading", { name: "Новое приглашение" })).toBeDefined();
    expect(screen.getByLabelText("Место по умолчанию (необязательно)")).toBeDefined();
    expect(screen.queryByLabelText("Телефон владельца")).toBeNull();

    await user.type(screen.getByLabelText("Место по умолчанию (необязательно)"), "Офис");
    await user.click(screen.getByRole("checkbox", { name: "Онлайн" }));
    expect(screen.getByLabelText("Телефон владельца")).toBeDefined();
    expect(screen.getByLabelText("Место по умолчанию (необязательно)")).toHaveValue("Офис");

    await user.click(screen.getByRole("checkbox", { name: "Офлайн" }));
    expect(screen.queryByLabelText("Место по умолчанию (необязательно)")).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: "Офлайн" }));
    expect(screen.getByLabelText("Место по умолчанию (необязательно)")).toHaveValue("");

    await user.type(screen.getByLabelText("Телефон владельца"), "+79991234567");
    await user.click(screen.getByRole("checkbox", { name: "Онлайн" }));
    expect(screen.queryByLabelText("Телефон владельца")).toBeNull();
    await user.click(screen.getByRole("checkbox", { name: "Онлайн" }));
    expect(screen.getByLabelText("Телефон владельца")).toHaveValue("");
  });

  it("submits the form payload and opens the created invitation", async () => {
    const created = ownerInvitation({ id: "created-id", publicPath: "/i/created-token" });
    let posted: unknown;
    server.use(
      http.post("/api/owner/invitations", async ({ request }) => {
        posted = await request.json();
        return HttpResponse.json(created, { status: 201 });
      }),
      http.get("/api/owner/invitations/created-id", () => HttpResponse.json(created)),
    );
    const user = userEvent.setup();
    renderAt("/owner/invitations/new");

    await user.type(screen.getByLabelText("Название (только для владельца)"), "Подбор времени");
    await user.type(
      screen.getByLabelText("Описание для желающих (необязательно)"),
      "Короткое описание",
    );
    await user.type(screen.getByLabelText("Место по умолчанию (необязательно)"), "Офис");
    await user.click(screen.getByRole("button", { name: "Добавить длительность" }));
    const durationInputs = screen.getAllByLabelText(/Длительность \d+, минут/);
    expect(durationInputs).toHaveLength(2);
    await user.type(durationInputs[1], "60");
    await user.click(screen.getByRole("checkbox", { name: "Онлайн" }));
    await user.type(screen.getByLabelText("Телефон владельца"), "+79991234567");
    await user.click(screen.getByRole("button", { name: "Создать приглашение" }));

    expect(await screen.findByRole("heading", { name: "Подбор времени" })).toBeDefined();
    expect(posted).toEqual({
      name: "Подбор времени",
      description: "Короткое описание",
      durationsMinutes: [30, 60],
      formats: ["offline", "online"],
      defaultOfflineLocation: "Офис",
      ownerPhone: "+79991234567",
    });
  });

  it("maps server field errors and keeps entered input without retrying", async () => {
    let requests = 0;
    server.use(
      http.post("/api/owner/invitations", () => {
        requests += 1;
        return HttpResponse.json(
          errorEnvelope("validation_failed", "Request validation failed", [
            { path: "/description", code: "too_long" },
            { path: "/durationsMinutes/0", code: "invalid" },
            { path: "/formats", code: "required" },
            { path: "/name", code: "too_long" },
            { path: "/ownerPhone", code: "invalid" },
            { path: "/defaultOfflineLocation", code: "too_long" },
          ]),
          { status: 422 },
        );
      }),
    );
    const user = userEvent.setup();
    renderAt("/owner/invitations/new");

    const name = screen.getByLabelText("Название (только для владельца)");
    const description = screen.getByLabelText("Описание для желающих (необязательно)");
    const duration = screen.getByLabelText("Длительность 1, минут");
    const location = screen.getByLabelText("Место по умолчанию (необязательно)");
    await user.type(name, "Слишком длинное имя");
    await user.type(description, "Слишком длинное описание");
    await user.clear(duration);
    await user.type(duration, "22");
    await user.type(location, "Очень длинное место");
    await user.click(screen.getByRole("checkbox", { name: "Онлайн" }));
    const phone = screen.getByLabelText("Телефон владельца");
    await user.type(phone, "+7");
    await user.click(screen.getByRole("button", { name: "Создать приглашение" }));

    expect(await screen.findByText("Проверьте правильность заполнения полей.")).toBeDefined();
    expect(name).toHaveValue("Слишком длинное имя");
    expect(name.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById("invitation-name-error")?.textContent).toBe(
      "Слишком длинное значение",
    );
    expect(document.getElementById("invitation-description-error")?.textContent).toBe(
      "Слишком длинное значение",
    );
    expect(document.getElementById("duration-0-error")?.textContent).toBe("Некорректное значение");
    expect(document.getElementById("formats-error")?.textContent).toBe("Обязательное поле");
    expect(document.getElementById("invitation-location-error")?.textContent).toBe(
      "Слишком длинное значение",
    );
    expect(document.getElementById("invitation-owner-phone-error")?.textContent).toBe(
      "Некорректное значение",
    );
    expect(description).toHaveValue("Слишком длинное описание");
    expect(duration).toHaveValue(22);
    expect(location).toHaveValue("Очень длинное место");
    expect(phone).toHaveValue("+7");
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(requests).toBe(1);
  });
});

describe("Public Invitation landing", () => {
  it("shows only public parameters and hides internal Invitation data", async () => {
    server.use(
      http.get("/api/public/invitations/secret-token", () =>
        HttpResponse.json(
          publicInvitation({
            description: "Публичное описание",
            durationsMinutes: [30, 60],
            formats: ["offline", "online"],
            defaultOfflineLocation: "Офис",
            ownerPhone: "+79991234567",
          }),
        ),
      ),
    );
    renderAt("/i/secret-token");
    expect(await screen.findByText("Публичное описание")).toBeDefined();
    expect(screen.getByRole("heading", { name: "Запись на встречу" })).toBeDefined();
    expect(screen.getByText("30 мин")).toBeDefined();
    expect(screen.getByText("60 мин")).toBeDefined();
    expect(screen.getByText("Офлайн")).toBeDefined();
    expect(screen.getByText("Онлайн")).toBeDefined();
    expect(screen.getByText(/место по умолчанию: Офис/)).toBeDefined();
    expect(screen.getByText(/желающий звонит владельцу: \+79991234567/)).toBeDefined();
    expect(screen.queryByText("Подбор времени")).toBeNull();
    expect(screen.queryByText(/id-1/)).toBeNull();
    expect(screen.queryByText(/secret-token/)).toBeNull();
  });

  it("shows missing and revoked states without active content", async () => {
    server.use(
      http.get("/api/public/invitations/missing-token", () =>
        HttpResponse.json(errorEnvelope("invitation_not_found", "Invitation not found"), {
          status: 404,
        }),
      ),
      http.get("/api/public/invitations/revoked-token", () =>
        HttpResponse.json(errorEnvelope("invitation_revoked", "Invitation revoked"), {
          status: 410,
        }),
      ),
    );
    const missing = renderAt("/i/missing-token");
    expect(await screen.findByText("Приглашение не найдено")).toBeDefined();
    expect(screen.queryByText("Публичное описание")).toBeNull();
    missing.unmount();

    renderAt("/i/revoked-token");
    expect(await screen.findByText("Приглашение отозвано")).toBeDefined();
    expect(screen.queryByText("Публичное описание")).toBeNull();
  });
});
