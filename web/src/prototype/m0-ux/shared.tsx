import { useId, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Phone,
  Plus,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  CURRENT_DATE,
  CURRENT_MONTH,
  addMinutes,
  availableStarts,
  formatDate,
  formatInstant,
  isBookableDate,
  meetingsForDay,
  monthCells,
  monthTitle,
  shiftMonth,
} from "./data";
import type { FieldErrors, InvitationDraft, Meeting, MeetingFormat, WisherState } from "./types";

export const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export function FormatBadge({ format }: { format: MeetingFormat }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        format === "offline" ? "bg-amber-100 text-amber-900" : "bg-sky-100 text-sky-900",
      )}
    >
      {format === "offline" ? <MapPin aria-hidden="true" /> : <Phone aria-hidden="true" />}
      {format === "offline" ? "Офлайн" : "Онлайн"}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed bg-white/50 px-6 py-8 text-center">
      <div className="mb-3 text-muted-foreground">
        {icon ?? <CalendarDays aria-hidden="true" />}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function MeetingCard({
  meeting,
  compact = false,
  className,
}: {
  meeting: Meeting;
  compact?: boolean;
  className?: string;
}) {
  return (
    <article className={cn("rounded-xl border bg-card p-4 shadow-xs", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-primary">
            <Clock aria-hidden="true" className="size-3.5" />
            {formatInstant(meeting.start, !compact)} · {formatInstant(meeting.start)}–
            {formatInstant(meeting.end)}
          </div>
          <h3 className="mt-1.5 font-semibold tracking-tight">{meeting.title}</h3>
        </div>
        <FormatBadge format={meeting.format} />
      </div>
      <div className="mt-3 grid gap-1.5 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <User aria-hidden="true" className="size-4" /> {meeting.wisherName} ·{" "}
          {meeting.durationMinutes} мин
        </span>
        {meeting.format === "offline" ? (
          <span className="flex items-start gap-2">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{meeting.location}</span>
          </span>
        ) : (
          <span className="flex items-start gap-2">
            <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              Owner: {meeting.ownerPhone}
              {!compact ? <> · Wisher: {meeting.wisherPhone}</> : null}
            </span>
          </span>
        )}
        {!compact && meeting.comment ? (
          <p className="mt-1 rounded-lg bg-muted/70 p-2.5 text-xs leading-5 text-foreground/80">
            {meeting.comment}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export function OwnerCalendar({
  month,
  meetings,
  selectedDay,
  onSelectDay,
  onMonthChange,
  compact = false,
  showMeetingTitles = false,
}: {
  month: string;
  meetings: Meeting[];
  selectedDay: string;
  onSelectDay: (day: string) => void;
  onMonthChange: (month: string) => void;
  compact?: boolean;
  showMeetingTitles?: boolean;
}) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className={cn("font-semibold capitalize", compact && "text-sm")}>
          {monthTitle(month)}
        </h3>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Предыдущий месяц"
            onClick={() => onMonthChange(shiftMonth(month, -1))}
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Следующий месяц"
            onClick={() => onMonthChange(shiftMonth(month, 1))}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[0.7rem] font-medium text-muted-foreground">
        {weekdays.map((day) => (
          <span key={day} className="py-1">
            {day}
          </span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {monthCells(month).map((date, index) => {
          if (!date) {
            return <span key={`empty-${index}`} className={compact ? "h-9" : "min-h-20"} />;
          }
          const dayMeetings = meetingsForDay(meetings, date);
          const selected = selectedDay === date;
          return (
            <button
              type="button"
              key={date}
              aria-pressed={selected}
              aria-label={`${formatDate(date)}${dayMeetings.length ? `, Meetings: ${dayMeetings.length}` : ""}`}
              onClick={() => onSelectDay(date)}
              className={cn(
                "group rounded-lg border border-transparent text-left transition-colors hover:border-border hover:bg-muted",
                compact
                  ? "flex h-9 items-center justify-center text-xs"
                  : "min-h-20 p-1.5 text-xs sm:min-h-24 sm:p-2",
                selected &&
                  "border-primary bg-primary text-primary-foreground hover:border-primary hover:bg-primary",
                date === CURRENT_DATE && !selected && "border-primary/40 bg-primary/5",
              )}
            >
              <span className="flex items-center justify-between gap-1">
                <span
                  className={cn(
                    "font-medium",
                    date === CURRENT_DATE && "text-primary",
                    selected && "text-primary-foreground",
                  )}
                >
                  {Number(date.slice(-2))}
                </span>
                {!compact && dayMeetings.length > 0 ? (
                  <span
                    className={cn(
                      "rounded-full bg-muted px-1.5 text-[0.65rem]",
                      selected && "bg-white/20",
                    )}
                  >
                    {dayMeetings.length}
                  </span>
                ) : null}
              </span>
              {compact && dayMeetings.length > 0 ? (
                <span
                  className={cn(
                    "absolute mt-5 size-1 rounded-full bg-primary",
                    selected && "bg-white",
                  )}
                />
              ) : null}
              {!compact && showMeetingTitles ? (
                <span className="mt-1 hidden gap-1 sm:grid">
                  {dayMeetings.slice(0, 2).map((meeting) => (
                    <span
                      key={meeting.id}
                      className={cn(
                        "truncate rounded bg-primary/10 px-1.5 py-1 text-[0.65rem] text-primary",
                        selected && "bg-white/15 text-white",
                      )}
                    >
                      {formatInstant(meeting.start)} {meeting.title}
                    </span>
                  ))}
                  {dayMeetings.length > 2 ? (
                    <span className="text-[0.65rem]">+ ещё {dayMeetings.length - 2}</span>
                  ) : null}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FieldError({ children }: { children?: string }) {
  if (!children) {
    return null;
  }
  return (
    <p
      role="alert"
      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-destructive"
    >
      <AlertCircle aria-hidden="true" className="size-3.5" /> {children}
    </p>
  );
}

const inputClass =
  "mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm shadow-xs outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/30 aria-invalid:border-destructive";

export function InvitationEditor({
  draft,
  setDraft,
  errors,
  notice,
  onSave,
  onCancel,
}: {
  draft: InvitationDraft;
  setDraft: Dispatch<SetStateAction<InvitationDraft>>;
  errors: FieldErrors;
  notice?: string;
  onSave: () => void;
  onCancel: () => void;
}) {
  const id = useId();
  const [customDuration, setCustomDuration] = useState("15");
  const [customError, setCustomError] = useState<string>();
  const toggleDuration = (duration: number) => {
    setDraft((current) => ({
      ...current,
      durationsMinutes: current.durationsMinutes.includes(duration)
        ? current.durationsMinutes.filter((value) => value !== duration)
        : [...current.durationsMinutes, duration].sort((a, b) => a - b),
    }));
  };
  const toggleFormat = (format: MeetingFormat) => {
    setDraft((current) => {
      const enabled = current.formats.includes(format);
      return {
        ...current,
        formats: enabled
          ? current.formats.filter((value) => value !== format)
          : [...current.formats, format],
        defaultOfflineLocation:
          format === "offline" && enabled ? "" : current.defaultOfflineLocation,
        ownerPhone: format === "online" && enabled ? "" : current.ownerPhone,
      };
    });
  };
  const addCustomDuration = () => {
    const duration = Number(customDuration);
    if (!Number.isInteger(duration) || duration <= 0 || duration % 15 !== 0) {
      setCustomError("Введите положительное число, кратное 15");
      return;
    }
    if (draft.durationsMinutes.includes(duration)) {
      setCustomError("Такая длительность уже добавлена");
      return;
    }
    setCustomError(undefined);
    setDraft((current) => ({
      ...current,
      durationsMinutes: [...current.durationsMinutes, duration].sort((a, b) => a - b),
    }));
  };

  return (
    <form
      className="grid gap-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      {notice ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          {notice}
        </div>
      ) : null}
      <label className="text-sm font-medium" htmlFor={`${id}-name`}>
        Название Invitation{" "}
        <span className="font-normal text-muted-foreground">(видно только Owner)</span>
        <input
          id={`${id}-name`}
          className={inputClass}
          value={draft.name}
          maxLength={100}
          aria-invalid={Boolean(errors.name)}
          onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
          placeholder="Например, Знакомство и консультация"
        />
        <FieldError>{errors.name}</FieldError>
      </label>
      <label className="text-sm font-medium" htmlFor={`${id}-description`}>
        Описание для Wisher{" "}
        <span className="font-normal text-muted-foreground">(необязательно)</span>
        <textarea
          id={`${id}-description`}
          className={cn(inputClass, "min-h-24 resize-y")}
          value={draft.description}
          maxLength={250}
          onChange={(event) =>
            setDraft((current) => ({ ...current, description: event.target.value }))
          }
          placeholder="Что полезно знать перед встречей?"
        />
        <span className="mt-1 block text-right text-xs font-normal text-muted-foreground">
          {draft.description.length}/250
        </span>
      </label>
      <fieldset>
        <legend className="text-sm font-medium">Фиксированные длительности</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {[15, 30, 45, 60, 90, 120, ...draft.durationsMinutes]
            .filter((value, index, values) => values.indexOf(value) === index)
            .sort((a, b) => a - b)
            .map((duration) => {
              const active = draft.durationsMinutes.includes(duration);
              return (
                <button
                  type="button"
                  key={duration}
                  aria-pressed={active}
                  onClick={() => toggleDuration(duration)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm transition",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background hover:bg-muted",
                  )}
                >
                  {duration} мин
                </button>
              );
            })}
        </div>
        <div className="mt-3 flex flex-wrap items-start gap-2">
          <label className="text-xs text-muted-foreground" htmlFor={`${id}-custom-duration`}>
            Другая длительность, кратная 15
            <input
              id={`${id}-custom-duration`}
              className={cn(inputClass, "w-40")}
              inputMode="numeric"
              value={customDuration}
              onChange={(event) => setCustomDuration(event.target.value)}
            />
          </label>
          <Button type="button" variant="outline" className="mt-6" onClick={addCustomDuration}>
            <Plus /> Добавить
          </Button>
        </div>
        <FieldError>{customError ?? errors.durationsMinutes}</FieldError>
      </fieldset>
      <fieldset>
        <legend className="text-sm font-medium">Разрешённые форматы</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {(["offline", "online"] as const).map((format) => (
            <label
              key={format}
              className="flex cursor-pointer items-center gap-3 rounded-lg border bg-background p-3 text-sm"
            >
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={draft.formats.includes(format)}
                onChange={() => toggleFormat(format)}
              />
              <span className="font-medium">
                {format === "offline" ? "Офлайн" : "Онлайн — телефонный звонок"}
              </span>
            </label>
          ))}
        </div>
        <FieldError>{errors.formats}</FieldError>
      </fieldset>
      {draft.formats.includes("offline") ? (
        <label className="text-sm font-medium" htmlFor={`${id}-location`}>
          Место по умолчанию{" "}
          <span className="font-normal text-muted-foreground">(Wisher сможет изменить)</span>
          <textarea
            id={`${id}-location`}
            className={cn(inputClass, "min-h-20")}
            value={draft.defaultOfflineLocation}
            maxLength={250}
            aria-invalid={Boolean(errors.defaultOfflineLocation)}
            onChange={(event) =>
              setDraft((current) => ({ ...current, defaultOfflineLocation: event.target.value }))
            }
            placeholder="Адрес или описание места"
          />
          <FieldError>{errors.defaultOfflineLocation}</FieldError>
        </label>
      ) : null}
      {draft.formats.includes("online") ? (
        <label className="text-sm font-medium" htmlFor={`${id}-phone`}>
          Телефон Owner в формате E.164
          <input
            id={`${id}-phone`}
            className={inputClass}
            type="tel"
            value={draft.ownerPhone}
            aria-invalid={Boolean(errors.ownerPhone)}
            onChange={(event) =>
              setDraft((current) => ({ ...current, ownerPhone: event.target.value }))
            }
            placeholder="+79991234567"
          />
          <span className="mt-1 block text-xs font-normal text-muted-foreground">
            Wisher сам позвонит на этот номер в назначенное время.
          </span>
          <FieldError>{errors.ownerPhone}</FieldError>
        </label>
      ) : null}
      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit">
          <Check /> {draft.id ? "Сохранить изменения" : "Создать Invitation"}
        </Button>
      </div>
    </form>
  );
}

export function RevokeAction({ onRevoke }: { onRevoke: () => void }) {
  const [confirming, setConfirming] = useState(false);
  if (confirming) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm"
      >
        <p className="font-medium text-destructive">Отозвать Invitation?</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Публичная ссылка перестанет работать. Существующие Meetings останутся без изменений.
          Действие необратимо.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="destructive" onClick={onRevoke}>
            Да, отозвать
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setConfirming(false)}>
            Отмена
          </Button>
        </div>
      </div>
    );
  }
  return (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      className="text-destructive"
      onClick={() => setConfirming(true)}
    >
      Отозвать
    </Button>
  );
}

export function DurationOptions({
  durations,
  value,
  onChange,
}: {
  durations: number[];
  value?: number;
  onChange: (duration: number) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {durations.map((duration) => (
        <button
          type="button"
          key={duration}
          aria-pressed={value === duration}
          onClick={() => onChange(duration)}
          className={cn(
            "flex min-h-20 flex-col items-start justify-center rounded-xl border bg-card px-4 text-left transition hover:border-primary/50",
            value === duration && "border-primary bg-primary/5 ring-2 ring-primary/20",
          )}
        >
          <span className="text-xl font-semibold tracking-tight">{duration}</span>
          <span className="text-xs text-muted-foreground">минут</span>
        </button>
      ))}
    </div>
  );
}

export function BookingCalendar({
  value,
  onChange,
}: {
  value?: string;
  onChange: (date: string) => void;
}) {
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="font-semibold">Декабрь 2026</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Доступно 18–31 декабря, Europe/Moscow
          </p>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
          14 календарных дней
        </span>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
        {weekdays.map((day) => (
          <span key={day} className="py-1">
            {day}
          </span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {monthCells(CURRENT_MONTH).map((date, index) => {
          if (!date) {
            return <span key={`booking-empty-${index}`} className="h-11" />;
          }
          const enabled = isBookableDate(date);
          const selected = date === value;
          return (
            <button
              type="button"
              key={date}
              disabled={!enabled}
              aria-pressed={selected}
              aria-label={formatDate(date)}
              onClick={() => onChange(date)}
              className={cn(
                "h-11 rounded-lg border border-transparent text-sm font-medium transition",
                enabled
                  ? "hover:border-primary/40 hover:bg-primary/5"
                  : "cursor-not-allowed text-muted-foreground/35",
                date === CURRENT_DATE && enabled && "border-primary/40",
                selected && "border-primary bg-primary text-primary-foreground hover:bg-primary",
              )}
            >
              {Number(date.slice(-2))}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Недоступны выходные, даты вне окна и время, которое уже прошло. Meeting должна целиком
        помещаться в рабочий день.
      </p>
    </div>
  );
}

export function TimeSlots({
  date,
  duration,
  value,
  onChange,
}: {
  date: string;
  duration: number;
  value?: string;
  onChange: (start: string) => void;
}) {
  const starts = availableStarts(date, duration);
  if (starts.length === 0) {
    return (
      <EmptyState
        icon={<Clock aria-hidden="true" />}
        title="На этот день нет свободного времени"
        description="Выберите другой день или длительность. Занятые интервалы и чужие Meetings не показываются."
      />
    );
  }
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {starts.map((start) => (
        <button
          type="button"
          key={start}
          aria-pressed={value === start}
          onClick={() => onChange(start)}
          className={cn(
            "rounded-lg border bg-card px-2 py-2.5 text-sm font-medium transition hover:border-primary/50 hover:bg-primary/5",
            value === start && "border-primary bg-primary text-primary-foreground hover:bg-primary",
          )}
        >
          {formatInstant(start)}
        </button>
      ))}
    </div>
  );
}

export function BookingErrorBanner({ error }: { error: "conflict" | "stale" | "server" }) {
  const copy = {
    conflict: {
      title: "Это время только что заняли",
      text: "Данные формы сохранены. Выберите другой свободный слот — доступность уже обновлена.",
    },
    stale: {
      title: "Параметры Invitation изменились",
      text: "Owner обновил условия записи. Начните выбор заново с актуальными длительностями и форматами.",
    },
    server: {
      title: "Не удалось создать Meeting",
      text: "Выбранное время и все поля сохранены. Повторите отправку вручную — автоматических повторов нет.",
    },
  }[error];
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm"
    >
      <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
      <div>
        <p className="font-semibold text-destructive">{copy.title}</p>
        <p className="mt-1 leading-5 text-foreground/75">{copy.text}</p>
      </div>
    </div>
  );
}

export function BookingSummary({ wisher }: { wisher: WisherState }) {
  return (
    <dl className="grid gap-3 text-sm">
      <div className="flex justify-between gap-4">
        <dt className="text-muted-foreground">Длительность</dt>
        <dd className="font-medium">
          {wisher.durationMinutes ? `${wisher.durationMinutes} мин` : "—"}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted-foreground">День</dt>
        <dd className="text-right font-medium">
          {wisher.date ? formatDate(wisher.date, { year: undefined }) : "—"}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted-foreground">Время</dt>
        <dd className="font-medium">
          {wisher.start && wisher.durationMinutes
            ? `${formatInstant(wisher.start)}–${formatInstant(addMinutes(wisher.start, wisher.durationMinutes))}`
            : "—"}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted-foreground">Часовой пояс</dt>
        <dd className="font-medium">Москва, UTC+3</dd>
      </div>
    </dl>
  );
}

export function WisherDetailsFields({
  wisher,
  setWisher,
  errors,
  error,
  onSubmit,
}: {
  wisher: WisherState;
  setWisher: Dispatch<SetStateAction<WisherState>>;
  errors: FieldErrors;
  error?: "server";
  onSubmit: () => void;
}) {
  const id = useId();
  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {error === "server" ? <BookingErrorBanner error="server" /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium" htmlFor={`${id}-title`}>
          Название Meeting
          <input
            id={`${id}-title`}
            className={inputClass}
            value={wisher.title}
            maxLength={100}
            aria-invalid={Boolean(errors.title)}
            onChange={(event) =>
              setWisher((current) => ({ ...current, title: event.target.value }))
            }
            placeholder="О чём встреча?"
          />
          <FieldError>{errors.title}</FieldError>
        </label>
        <label className="text-sm font-medium" htmlFor={`${id}-name`}>
          Ваше имя
          <input
            id={`${id}-name`}
            className={inputClass}
            value={wisher.wisherName}
            maxLength={100}
            aria-invalid={Boolean(errors.wisherName)}
            onChange={(event) =>
              setWisher((current) => ({ ...current, wisherName: event.target.value }))
            }
            placeholder="Как к вам обращаться?"
          />
          <FieldError>{errors.wisherName}</FieldError>
        </label>
      </div>
      <label className="text-sm font-medium" htmlFor={`${id}-comment`}>
        Комментарий <span className="font-normal text-muted-foreground">(необязательно)</span>
        <textarea
          id={`${id}-comment`}
          className={cn(inputClass, "min-h-20")}
          value={wisher.comment}
          maxLength={1000}
          onChange={(event) =>
            setWisher((current) => ({ ...current, comment: event.target.value }))
          }
          placeholder="Контекст, вопросы или ссылки"
        />
        <FieldError>{errors.comment}</FieldError>
      </label>
      <fieldset>
        <legend className="text-sm font-medium">Формат — выберите ровно один</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {(["offline", "online"] as const).map((format) => (
            <label
              key={format}
              htmlFor={`${id}-format-${format}`}
              aria-label={format === "offline" ? "Офлайн" : "Онлайн — телефон"}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border bg-card p-3 text-sm",
                wisher.format === format && "border-primary bg-primary/5 ring-2 ring-primary/15",
              )}
            >
              <input
                id={`${id}-format-${format}`}
                type="radio"
                name={`${id}-format`}
                className="size-4 accent-primary"
                checked={wisher.format === format}
                onChange={() => setWisher((current) => ({ ...current, format }))}
              />
              <span>
                <span className="block font-medium">
                  {format === "offline" ? "Офлайн" : "Онлайн — телефон"}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {format === "offline" ? "Встреча в указанном месте" : "Вы звоните Owner"}
                </span>
              </span>
            </label>
          ))}
        </div>
        <FieldError>{errors.format}</FieldError>
      </fieldset>
      {wisher.format === "offline" ? (
        <label className="text-sm font-medium" htmlFor={`${id}-location`}>
          Итоговое место встречи
          <textarea
            id={`${id}-location`}
            className={cn(inputClass, "min-h-20")}
            value={wisher.location}
            maxLength={250}
            aria-invalid={Boolean(errors.location)}
            onChange={(event) =>
              setWisher((current) => ({ ...current, location: event.target.value }))
            }
          />
          <span className="mt-1 block text-xs font-normal text-muted-foreground">
            Место Owner подставлено по умолчанию; его можно изменить.
          </span>
          <FieldError>{errors.location}</FieldError>
        </label>
      ) : null}
      {wisher.format === "online" ? (
        <div className="grid gap-3">
          <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-950">
            <p className="font-semibold">В назначенное время звоните вы, а не Owner.</p>
            <p className="mt-1 leading-5">
              Номер Owner: <strong>+7 999 000-00-01</strong>. Сервис сам не совершает звонков.
            </p>
          </div>
          <label className="text-sm font-medium" htmlFor={`${id}-phone`}>
            Ваш телефон как запасной контакт
            <input
              id={`${id}-phone`}
              className={inputClass}
              type="tel"
              value={wisher.wisherPhone}
              aria-invalid={Boolean(errors.wisherPhone)}
              onChange={(event) =>
                setWisher((current) => ({ ...current, wisherPhone: event.target.value }))
              }
              placeholder="+79991234567"
            />
            <span className="mt-1 block text-xs font-normal text-muted-foreground">
              Только формат E.164, без пробелов и скобок.
            </span>
            <FieldError>{errors.wisherPhone}</FieldError>
          </label>
        </div>
      ) : null}
      <Button type="submit" size="lg" className="mt-2 w-full sm:w-auto sm:justify-self-end">
        Записаться
      </Button>
    </form>
  );
}

export function BackButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Button type="button" variant="ghost" size="sm" onClick={onClick}>
      <ArrowLeft /> {children}
    </Button>
  );
}

export function MeetingList({
  meetings,
  emptyTitle = "Meetings пока нет",
}: {
  meetings: Meeting[];
  emptyTitle?: string;
}) {
  if (meetings.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description="Здесь появятся забронированные Meetings. Созданные записи сохраняются в истории даже после revoke Invitation."
      />
    );
  }
  return (
    <div className="grid gap-3">
      {meetings.map((meeting) => (
        <MeetingCard key={meeting.id} meeting={meeting} />
      ))}
    </div>
  );
}
