import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CURRENT_DATE,
  CURRENT_MONTH,
  addMinutes,
  draftFromInvitation,
  emptyDraft,
  fixtureInvitations,
  fixtureMeetings,
  initialWisher,
} from "./data";
import type {
  FieldErrors,
  Invitation,
  InvitationDraft,
  Meeting,
  PrototypeProps,
  Scenario,
  Variant,
  View,
  WisherState,
} from "./types";
import { VariantA, variantAName } from "./VariantA";
import { VariantB, variantBName } from "./VariantB";
import { VariantC, variantCName } from "./VariantC";

// Three structurally different M0 UX variants on /prototype/m0-ux?variant=A|B|C.
// Throwaway only: in-memory fixtures, no API, no persistence, no production wiring.

const variants: Array<{ id: Variant; name: string }> = [
  { id: "A", name: variantAName },
  { id: "B", name: variantBName },
  { id: "C", name: variantCName },
];
const views: View[] = [
  "owner-dashboard",
  "owner-calendar",
  "owner-invitations",
  "owner-invitation-new",
  "owner-invitation-detail",
  "owner-invitation-edit",
  "wisher-landing",
  "wisher-booking",
  "wisher-confirmation",
  "wisher-revoked",
];
const scenarios: Scenario[] = ["normal", "empty", "validation", "conflict", "server", "stale"];

const viewLabels: Record<View, string> = {
  "owner-dashboard": "Owner · Dashboard",
  "owner-calendar": "Owner · Calendar",
  "owner-invitations": "Owner · Invitations",
  "owner-invitation-new": "Owner · New Invitation",
  "owner-invitation-detail": "Owner · Invitation detail + Meetings",
  "owner-invitation-edit": "Owner · Edit Invitation",
  "wisher-landing": "Wisher · Landing",
  "wisher-booking": "Wisher · Booking",
  "wisher-confirmation": "Wisher · Confirmation",
  "wisher-revoked": "Wisher · Revoked Invitation",
};
const scenarioLabels: Record<Scenario, string> = {
  normal: "Обычные данные",
  empty: "Пустые Meetings",
  validation: "Validation errors",
  conflict: "409 · Slot unavailable",
  server: "500 · Server error",
  stale: "409 · Invitation stale",
};

function paramValue<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  const value = new URLSearchParams(window.location.search).get(key) as T;
  return allowed.includes(value) ? value : fallback;
}

function validBookingFields(wisher: WisherState): FieldErrors {
  const errors: FieldErrors = {};
  if (!wisher.title.trim()) errors.title = "Введите название Meeting";
  if (!wisher.wisherName.trim()) errors.wisherName = "Введите имя Wisher";
  if (wisher.comment.length > 1000) errors.comment = "Не больше 1000 символов";
  if (!wisher.format) errors.format = "Выберите ровно один формат";
  if (wisher.format === "offline" && !wisher.location.trim())
    errors.location = "Укажите итоговое место встречи";
  if (wisher.format === "online" && !/^\+[1-9][0-9]{7,14}$/.test(wisher.wisherPhone))
    errors.wisherPhone = "Используйте E.164, например +79991234567";
  return errors;
}

function validInvitationFields(draft: InvitationDraft): FieldErrors {
  const errors: FieldErrors = {};
  if (!draft.name.trim()) errors.name = "Введите внутреннее имя Invitation";
  if (draft.name.trim().length > 100) errors.name = "Не больше 100 символов";
  if (draft.description.trim().length > 250) errors.description = "Не больше 250 символов";
  if (draft.durationsMinutes.length === 0)
    errors.durationsMinutes = "Выберите хотя бы одну длительность";
  if (draft.formats.length === 0) errors.formats = "Выберите хотя бы один формат";
  if (draft.formats.includes("offline") && draft.defaultOfflineLocation.trim().length > 250)
    errors.defaultOfflineLocation = "Не больше 250 символов";
  if (draft.formats.includes("online") && !/^\+[1-9][0-9]{7,14}$/.test(draft.ownerPhone))
    errors.ownerPhone = "Укажите телефон Owner в формате +79991234567";
  return errors;
}

function presetWisher(scenario: Scenario): WisherState {
  if (scenario === "validation") {
    return {
      ...initialWisher,
      stage: "details",
      durationMinutes: 45,
      date: "2026-12-21",
      start: "2026-12-21T10:00:00+03:00",
      format: "online",
      wisherPhone: "89991234567",
    };
  }
  if (scenario === "conflict" || scenario === "server" || scenario === "stale") {
    return {
      ...initialWisher,
      stage: scenario === "stale" ? "duration" : scenario === "conflict" ? "time" : "details",
      durationMinutes: scenario === "stale" ? undefined : 45,
      date: scenario === "stale" ? undefined : "2026-12-21",
      start: scenario === "server" ? "2026-12-21T10:00:00+03:00" : undefined,
      title: "План запуска пилота",
      wisherName: "Анна Смирнова",
      comment: "Контекст сохраняется после ошибки.",
      format: "online",
      wisherPhone: "+79991234567",
    };
  }
  return initialWisher;
}

export function M0UxPrototype() {
  const [variant, setVariant] = useState<Variant>(() =>
    paramValue("variant", ["A", "B", "C"], "A"),
  );
  const [view, setView] = useState<View>(() => paramValue("view", views, "owner-dashboard"));
  const [scenario, setScenario] = useState<Scenario>(() =>
    paramValue("scenario", scenarios, "normal"),
  );
  const [invitations, setInvitations] = useState<Invitation[]>(fixtureInvitations);
  const [meetings, setMeetings] = useState<Meeting[]>(fixtureMeetings);
  const [selectedInvitationId, setSelectedInvitationId] = useState(fixtureInvitations[0].id);
  const [selectedDay, setSelectedDay] = useState(CURRENT_DATE);
  const [month, setMonth] = useState(CURRENT_MONTH);
  const [draft, setDraft] = useState<InvitationDraft>(() =>
    view === "owner-invitation-edit" ? draftFromInvitation(fixtureInvitations[0]) : emptyDraft,
  );
  const [invitationErrors, setInvitationErrors] = useState<FieldErrors>((): FieldErrors =>
    scenario === "validation"
      ? {
          name: "Введите внутреннее имя Invitation",
          durationsMinutes: "Выберите хотя бы одну длительность",
          formats: "Выберите хотя бы один формат",
        }
      : {},
  );
  const [invitationNotice, setInvitationNotice] = useState<string | undefined>(() =>
    scenario === "server" && (view === "owner-invitation-new" || view === "owner-invitation-edit")
      ? "Сервер временно недоступен. Все поля сохранены; повторите сохранение вручную."
      : undefined,
  );
  const [wisher, setWisher] = useState<WisherState>(() => presetWisher(scenario));
  const [bookingErrors, setBookingErrors] = useState<FieldErrors>((): FieldErrors =>
    scenario === "validation"
      ? {
          title: "Введите название Meeting",
          wisherName: "Введите имя Wisher",
          wisherPhone: "Используйте E.164, например +79991234567",
        }
      : {},
  );
  const [bookingError, setBookingError] = useState<PrototypeProps["bookingError"]>(() =>
    scenario === "normal" || scenario === "empty" ? undefined : scenario,
  );
  const [confirmation, setConfirmation] = useState<Meeting>();
  const [toast, setToast] = useState<string>();

  const visibleMeetings = useMemo(
    () =>
      scenario === "empty"
        ? []
        : [...meetings].sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id)),
    [meetings, scenario],
  );

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("variant", variant);
    params.set("view", view);
    if (scenario !== "normal") params.set("scenario", scenario);
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }, [scenario, variant, view]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(undefined), 2800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const cycleVariant = (direction: number) => {
    const index = variants.findIndex((item) => item.id === variant);
    setVariant(variants[(index + direction + variants.length) % variants.length].id);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)
      )
        return;
      if (event.key === "ArrowLeft") cycleVariant(-1);
      if (event.key === "ArrowRight") cycleVariant(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const navigate = (nextView: View, invitationId?: string) => {
    if (invitationId) setSelectedInvitationId(invitationId);
    setInvitationErrors({});
    setInvitationNotice(undefined);
    setView(nextView);
  };

  const newInvitation = () => {
    setDraft(emptyDraft);
    setInvitationErrors({});
    setInvitationNotice(undefined);
    navigate("owner-invitation-new");
  };

  const editInvitation = (id: string) => {
    const invitation = invitations.find((item) => item.id === id);
    if (!invitation || invitation.status === "revoked") return;
    setSelectedInvitationId(id);
    setDraft(draftFromInvitation(invitation));
    navigate("owner-invitation-edit", id);
  };

  const saveInvitation = () => {
    const errors = validInvitationFields(draft);
    setInvitationErrors(errors);
    setInvitationNotice(undefined);
    if (Object.keys(errors).length > 0) return;
    if (scenario === "server") {
      setInvitationNotice(
        "Сервер временно недоступен. Все поля сохранены; повторите сохранение вручную.",
      );
      return;
    }
    const clean: Omit<Invitation, "id" | "status" | "revision" | "publicPath" | "createdAt"> = {
      name: draft.name.trim(),
      description: draft.description.trim() || undefined,
      durationsMinutes: [...draft.durationsMinutes].sort((a, b) => a - b),
      formats: (["offline", "online"] as const).filter((format) => draft.formats.includes(format)),
      defaultOfflineLocation: draft.formats.includes("offline")
        ? draft.defaultOfflineLocation.trim() || undefined
        : undefined,
      ownerPhone: draft.formats.includes("online") ? draft.ownerPhone : undefined,
    };
    if (draft.id) {
      const id = draft.id;
      setInvitations((current) =>
        current.map((item) =>
          item.id === id ? { ...item, ...clean, revision: item.revision + 1 } : item,
        ),
      );
      setSelectedInvitationId(id);
      setToast("Invitation обновлена; существующие Meetings не изменились");
      navigate("owner-invitation-detail", id);
    } else {
      const suffix = Date.now().toString(36);
      const invitation: Invitation = {
        ...clean,
        id: `inv-${suffix}`,
        status: "active",
        revision: 1,
        publicPath: `/i/prototype-${suffix}`,
        createdAt: new Date().toISOString(),
      };
      setInvitations((current) => [invitation, ...current]);
      setSelectedInvitationId(invitation.id);
      setToast("Invitation создана — ссылку можно копировать");
      navigate("owner-invitation-detail", invitation.id);
    }
  };

  const revokeInvitation = (id: string) => {
    setInvitations((current) =>
      current.map((item) =>
        item.id === id && item.status === "active"
          ? { ...item, status: "revoked", revision: item.revision + 1 }
          : item,
      ),
    );
    setToast("Invitation отозвана; Meetings сохранены");
  };

  const copyInvitation = (path: string) => {
    const link = `${window.location.origin}${path}`;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(link).then(
        () => setToast("Ссылка скопирована в буфер обмена"),
        () => setToast(link),
      );
    } else {
      setToast(link);
    }
  };

  const startBooking = () => {
    setWisher({ ...initialWisher, location: invitations[0].defaultOfflineLocation ?? "" });
    setBookingErrors({});
    setBookingError(undefined);
    setConfirmation(undefined);
    navigate("wisher-booking");
  };

  const resetBooking = () => {
    setWisher(initialWisher);
    setBookingErrors({});
    setBookingError(undefined);
    setConfirmation(undefined);
    setScenario("normal");
    navigate("wisher-landing");
  };

  const submitBooking = () => {
    const errors = validBookingFields(wisher);
    setBookingErrors(errors);
    setBookingError(Object.keys(errors).length ? "validation" : undefined);
    if (
      Object.keys(errors).length > 0 ||
      !wisher.format ||
      !wisher.start ||
      !wisher.durationMinutes ||
      !wisher.date
    )
      return;
    if (scenario === "conflict") {
      setWisher((current) => ({ ...current, stage: "time", start: undefined }));
      setBookingError("conflict");
      return;
    }
    if (scenario === "server") {
      setBookingError("server");
      return;
    }
    if (scenario === "stale") {
      setWisher((current) => ({
        ...current,
        stage: "duration",
        durationMinutes: undefined,
        date: undefined,
        start: undefined,
      }));
      setBookingError("stale");
      return;
    }
    const invitation = invitations[0];
    const base = {
      id: `m-prototype-${Date.now().toString(36)}`,
      invitationId: invitation.id,
      title: wisher.title.trim(),
      wisherName: wisher.wisherName.trim(),
      comment: wisher.comment.trim() || undefined,
      start: wisher.start,
      end: addMinutes(wisher.start, wisher.durationMinutes),
      durationMinutes: wisher.durationMinutes,
    };
    const meeting: Meeting =
      wisher.format === "offline"
        ? { ...base, format: "offline", location: wisher.location.trim() }
        : {
            ...base,
            format: "online",
            ownerPhone: invitation.ownerPhone ?? "+79990000001",
            wisherPhone: wisher.wisherPhone,
          };
    setMeetings((current) => [...current, meeting]);
    setConfirmation(meeting);
    setBookingError(undefined);
    setBookingErrors({});
    navigate("wisher-confirmation");
  };

  const changeScenario = (nextScenario: Scenario) => {
    setScenario(nextScenario);
    setInvitationErrors({});
    setInvitationNotice(undefined);
    setBookingErrors({});
    setBookingError(undefined);
    if (nextScenario === "validation") {
      setInvitationErrors({
        name: "Введите внутреннее имя Invitation",
        durationsMinutes: "Выберите хотя бы одну длительность",
        formats: "Выберите хотя бы один формат",
      });
      setBookingErrors({
        title: "Введите название Meeting",
        wisherName: "Введите имя Wisher",
        wisherPhone: "Используйте E.164, например +79991234567",
      });
      setWisher((current) => ({
        ...current,
        stage: "details",
        durationMinutes: 45,
        date: "2026-12-21",
        start: "2026-12-21T10:00:00+03:00",
        title: "",
        wisherName: "",
        format: "online",
        wisherPhone: "89991234567",
      }));
      setBookingError("validation");
    }
    if (nextScenario === "conflict" || nextScenario === "server" || nextScenario === "stale") {
      if (
        nextScenario === "server" &&
        (view === "owner-invitation-new" || view === "owner-invitation-edit")
      ) {
        setInvitationNotice(
          "Сервер временно недоступен. Все поля сохранены; повторите сохранение вручную.",
        );
        return;
      }
      setWisher((current) => ({
        ...current,
        stage:
          nextScenario === "stale" ? "duration" : nextScenario === "conflict" ? "time" : "details",
        durationMinutes: nextScenario === "stale" ? undefined : 45,
        date: nextScenario === "stale" ? undefined : "2026-12-21",
        start: nextScenario === "server" ? "2026-12-21T10:00:00+03:00" : undefined,
        title: "План запуска пилота",
        wisherName: "Анна Смирнова",
        comment: "Контекст сохраняется после ошибки.",
        format: "online",
        wisherPhone: "+79991234567",
      }));
      setBookingError(nextScenario);
      navigate("wisher-booking");
    }
  };

  const goToView = (nextView: View) => {
    if (nextView === "owner-invitation-new") newInvitation();
    else if (nextView === "owner-invitation-edit") editInvitation(selectedInvitationId);
    else if (nextView === "wisher-booking") startBooking();
    else navigate(nextView);
  };

  const props: PrototypeProps = {
    view,
    scenario,
    meetings: visibleMeetings,
    invitations,
    selectedInvitationId,
    selectedDay,
    month,
    draft,
    invitationErrors,
    invitationNotice,
    wisher,
    bookingErrors,
    bookingError,
    confirmation,
    toast,
    navigate,
    setSelectedDay,
    setMonth,
    setDraft,
    setWisher,
    newInvitation,
    editInvitation,
    saveInvitation,
    revokeInvitation,
    copyInvitation,
    startBooking,
    submitBooking,
    resetBooking,
  };

  const currentVariant = variants.find((item) => item.id === variant) ?? variants[0];
  return (
    <>
      {import.meta.env.DEV ? (
        <div className="relative z-40 border-b border-neutral-700 bg-neutral-900 px-3 py-2 text-white shadow-lg">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 text-xs">
            <span className="mr-2 flex items-center gap-1.5 font-semibold text-amber-300">
              <FlaskConical aria-hidden="true" className="size-4" /> THROWAWAY PROTOTYPE
            </span>
            <label className="flex items-center gap-1.5">
              Экран
              <select
                className="rounded border border-neutral-600 bg-neutral-800 px-2 py-1.5"
                value={view}
                onChange={(event) => goToView(event.target.value as View)}
              >
                {views.map((item) => (
                  <option key={item} value={item}>
                    {viewLabels[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5">
              Состояние
              <select
                className="rounded border border-neutral-600 bg-neutral-800 px-2 py-1.5"
                value={scenario}
                onChange={(event) => changeScenario(event.target.value as Scenario)}
              >
                {scenarios.map((item) => (
                  <option key={item} value={item}>
                    {scenarioLabels[item]}
                  </option>
                ))}
              </select>
            </label>
            <a
              className="ml-auto text-neutral-300 underline underline-offset-2"
              href="/"
              onClick={(event) => event.preventDefault()}
            >
              Issue #4 · assets only
            </a>
          </div>
          <details className="mx-auto mt-2 max-w-7xl text-xs text-neutral-300">
            <summary className="cursor-pointer">Полное prototype state</summary>
            <pre className="mt-2 max-h-64 overflow-auto rounded bg-neutral-950 p-3 text-[0.65rem]">
              {JSON.stringify(
                {
                  variant,
                  view,
                  scenario,
                  selectedDay,
                  selectedInvitationId,
                  draft,
                  wisher,
                  confirmation,
                },
                null,
                2,
              )}
            </pre>
          </details>
        </div>
      ) : null}
      {variant === "A" ? <VariantA {...props} /> : null}
      {variant === "B" ? <VariantB {...props} /> : null}
      {variant === "C" ? <VariantC {...props} /> : null}
      {toast ? (
        <output
          aria-live="polite"
          className="fixed top-4 right-4 z-50 max-w-sm rounded-xl bg-neutral-900 px-4 py-3 text-sm break-all text-white shadow-xl"
        >
          {toast}
        </output>
      ) : null}
      {import.meta.env.DEV ? (
        <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-neutral-600 bg-neutral-950 p-1.5 text-white shadow-2xl">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="rounded-full text-white hover:bg-neutral-800 hover:text-white"
            aria-label="Предыдущий вариант"
            onClick={() => cycleVariant(-1)}
          >
            <ChevronLeft />
          </Button>
          <div className="min-w-0 px-2 text-center">
            <p className="text-[0.65rem] font-semibold text-amber-300">VARIANT {variant}</p>
            <p className="max-w-40 truncate text-xs sm:max-w-64">{currentVariant.name}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="rounded-full text-white hover:bg-neutral-800 hover:text-white"
            aria-label="Следующий вариант"
            onClick={() => cycleVariant(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      ) : null}
    </>
  );
}
