import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Copy,
  LayoutList,
  Link2,
  MapPin,
  Pencil,
  Phone,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDate, formatInstant, meetingsForDay } from "./data";
import {
  BookingCalendar,
  BookingErrorBanner,
  BookingSummary,
  DurationOptions,
  EmptyState,
  FormatBadge,
  InvitationEditor,
  MeetingCard,
  MeetingList,
  OwnerCalendar,
  RevokeAction,
  TimeSlots,
  WisherDetailsFields,
} from "./shared";
import type { Meeting, PrototypeProps, View } from "./types";

const navigation: Array<{ view: View; label: string; icon: typeof CalendarDays }> = [
  { view: "owner-dashboard", label: "Сегодня", icon: LayoutList },
  { view: "owner-calendar", label: "Calendar", icon: CalendarDays },
  { view: "owner-invitations", label: "Invitations", icon: Link2 },
];

function OwnerShell({ props, children }: { props: PrototypeProps; children: ReactNode }) {
  const nav = (
    <>
      <button
        type="button"
        className="flex items-center gap-3 px-3 text-left"
        onClick={() => props.navigate("owner-dashboard")}
      >
        <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-900 font-semibold text-white">
          Р
        </span>
        <span>
          <span className="block text-sm font-semibold">Регистратура</span>
          <span className="block text-xs text-muted-foreground">Owner workspace</span>
        </span>
      </button>
      <nav aria-label="Owner workspace" className="mt-7 flex gap-1 overflow-x-auto lg:grid">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active =
            props.view === item.view ||
            (item.view === "owner-invitations" && props.view.startsWith("owner-invitation"));
          return (
            <button
              type="button"
              key={item.view}
              aria-current={active ? "page" : undefined}
              onClick={() => props.navigate(item.view)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground hover:bg-muted",
                active && "bg-emerald-900 text-white hover:bg-emerald-900",
              )}
            >
              <Icon aria-hidden="true" className="size-4" /> {item.label}
            </button>
          );
        })}
      </nav>
      <div className="mt-6 hidden rounded-xl border border-dashed p-3 text-xs leading-5 text-muted-foreground lg:block">
        <strong className="block text-foreground">M0</strong>
        Открытый `/owner`, один Owner. Данные prototype живут только в памяти.
      </div>
    </>
  );
  return (
    <div className="min-h-svh bg-stone-50 pb-28 text-foreground">
      <aside className="border-b bg-white p-4 lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:border-r lg:border-b-0 lg:p-5">
        {nav}
      </aside>
      <main className="px-4 py-6 sm:px-7 lg:ml-64 lg:px-9 lg:py-8">{children}</main>
    </div>
  );
}

function WorkspaceTitle({
  kicker,
  title,
  action,
}: {
  kicker: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-medium text-muted-foreground">{kicker}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      {action}
    </div>
  );
}

function AgendaRow({ meeting }: { meeting: Meeting }) {
  return (
    <details className="group border-b last:border-0">
      <summary className="grid cursor-pointer list-none grid-cols-[5.5rem_1fr] gap-3 py-4 sm:grid-cols-[7rem_1fr_auto] sm:items-center">
        <div className="border-r pr-3">
          <p className="font-semibold tabular-nums">{formatInstant(meeting.start)}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">до {formatInstant(meeting.end)}</p>
        </div>
        <div className="min-w-0">
          <h3 className="font-medium">{meeting.title}</h3>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {meeting.wisherName} · {meeting.durationMinutes} мин
          </p>
        </div>
        <div className="col-start-2 sm:col-start-auto">
          <FormatBadge format={meeting.format} />
        </div>
      </summary>
      <div className="mb-4 ml-[6.5rem] grid gap-2 rounded-lg bg-stone-100 p-3 text-sm sm:ml-[8rem]">
        {meeting.format === "offline" ? (
          <p className="flex gap-2">
            <MapPin className="size-4" />
            {meeting.location}
          </p>
        ) : (
          <p className="flex gap-2">
            <Phone className="size-4" />
            Owner {meeting.ownerPhone} · Wisher {meeting.wisherPhone}
          </p>
        )}
        {meeting.comment ? (
          <p className="text-xs leading-5 text-muted-foreground">{meeting.comment}</p>
        ) : null}
      </div>
    </details>
  );
}

function DashboardB(props: PrototypeProps) {
  const today = meetingsForDay(props.meetings, "2026-12-18");
  return (
    <>
      <WorkspaceTitle
        kicker="Пятница · 18 декабря 2026"
        title="Agenda на сегодня"
        action={
          <Button onClick={props.newInvitation}>
            <Plus /> Invitation
          </Button>
        }
      />
      <div className="grid gap-7 xl:grid-cols-[1fr_20rem]">
        <section className="border-t bg-white px-4">
          {today.length ? (
            today.map((meeting) => <AgendaRow key={meeting.id} meeting={meeting} />)
          ) : (
            <div className="py-6">
              <EmptyState
                title="Agenda пуста"
                description="Сегодня Meetings нет. Следующая запись появится здесь автоматически после создания."
              />
            </div>
          )}
        </section>
        <aside className="h-fit border-l pl-5">
          <h2 className="mb-3 text-sm font-semibold">Перейти к дню</h2>
          <OwnerCalendar
            compact
            month={props.month}
            meetings={props.meetings}
            selectedDay={props.selectedDay}
            onMonthChange={props.setMonth}
            onSelectDay={(day) => {
              props.setSelectedDay(day);
              props.setMonth(day.slice(0, 7));
              props.navigate("owner-calendar");
            }}
          />
        </aside>
      </div>
    </>
  );
}

function CalendarB(props: PrototypeProps) {
  const selected = meetingsForDay(props.meetings, props.selectedDay);
  return (
    <>
      <WorkspaceTitle kicker="Owner · Month" title="Calendar" />
      <section className="border bg-white p-3 sm:p-5">
        <OwnerCalendar
          showMeetingTitles
          month={props.month}
          meetings={props.meetings}
          selectedDay={props.selectedDay}
          onMonthChange={props.setMonth}
          onSelectDay={props.setSelectedDay}
        />
      </section>
      <section className="mt-7">
        <h2 className="mb-3 text-lg font-semibold capitalize">
          {formatDate(props.selectedDay, { weekday: "long" })}
        </h2>
        <MeetingList meetings={selected} emptyTitle="Свободный день" />
      </section>
    </>
  );
}

function InvitationDetailsB({
  props,
  invitationId,
}: {
  props: PrototypeProps;
  invitationId: string;
}) {
  const invitation =
    props.invitations.find((item) => item.id === invitationId) ?? props.invitations[0];
  const history = props.meetings.filter((meeting) => meeting.invitationId === invitation.id);
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
        <div>
          <span
            className={cn(
              "text-xs font-semibold tracking-wider uppercase",
              invitation.status === "active" ? "text-emerald-700" : "text-muted-foreground",
            )}
          >
            {invitation.status}
          </span>
          <h2 className="mt-1 text-xl font-semibold">{invitation.name}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Revision {invitation.revision} · {invitation.publicPath}
          </p>
        </div>
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => props.copyInvitation(invitation.publicPath)}
          >
            <Copy /> Copy
          </Button>
          {invitation.status === "active" ? (
            <Button size="sm" onClick={() => props.editInvitation(invitation.id)}>
              <Pencil /> Edit
            </Button>
          ) : null}
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">{invitation.description}</p>
      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border text-sm">
        <div className="bg-white p-3">
          <p className="text-xs text-muted-foreground">Durations</p>
          <p className="mt-1 font-medium">{invitation.durationsMinutes.join(" · ")} мин</p>
        </div>
        <div className="bg-white p-3">
          <p className="text-xs text-muted-foreground">Formats</p>
          <p className="mt-1 font-medium">{invitation.formats.join(" · ")}</p>
        </div>
        {invitation.defaultOfflineLocation ? (
          <div className="col-span-2 bg-white p-3">
            <p className="text-xs text-muted-foreground">Offline default</p>
            <p className="mt-1">{invitation.defaultOfflineLocation}</p>
          </div>
        ) : null}
        {invitation.ownerPhone ? (
          <div className="col-span-2 bg-white p-3">
            <p className="text-xs text-muted-foreground">Owner phone</p>
            <p className="mt-1">{invitation.ownerPhone}</p>
          </div>
        ) : null}
      </div>
      {invitation.status === "active" ? (
        <div className="mt-3">
          <RevokeAction onRevoke={() => props.revokeInvitation(invitation.id)} />
        </div>
      ) : (
        <p className="mt-3 bg-stone-100 p-3 text-xs text-muted-foreground">
          Revoked навсегда. Параметры и история доступны только для чтения.
        </p>
      )}
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold">Read-only Meetings · {history.length}</h3>
        <MeetingList meetings={history} />
      </div>
    </div>
  );
}

function InvitationsB(props: PrototypeProps) {
  const selected = props.selectedInvitationId || props.invitations[0].id;
  return (
    <>
      <WorkspaceTitle
        kicker="Owner · Secret links"
        title="Invitations"
        action={
          <Button onClick={props.newInvitation}>
            <Plus /> New Invitation
          </Button>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-[19rem_1fr]">
        <div className="border-y bg-white">
          {props.invitations.map((invitation) => (
            <button
              type="button"
              key={invitation.id}
              onClick={() => props.navigate("owner-invitation-detail", invitation.id)}
              aria-pressed={selected === invitation.id}
              className={cn(
                "block w-full border-b p-4 text-left last:border-0 hover:bg-stone-100",
                selected === invitation.id && "border-l-2 border-l-emerald-800 bg-emerald-50",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-medium">{invitation.name}</span>
                <span className="text-[0.65rem] text-muted-foreground uppercase">
                  {invitation.status}
                </span>
              </span>
              <span className="mt-2 block text-xs text-muted-foreground">
                {invitation.durationsMinutes.join("/")} мин ·{" "}
                {props.meetings.filter((meeting) => meeting.invitationId === invitation.id).length}{" "}
                Meetings
              </span>
            </button>
          ))}
        </div>
        <section className="border-t bg-white p-4 sm:p-6">
          <InvitationDetailsB props={props} invitationId={selected} />
        </section>
      </div>
    </>
  );
}

function EditorB(props: PrototypeProps) {
  return (
    <>
      <WorkspaceTitle
        kicker="Owner · Full replacement"
        title={props.draft.id ? "Edit Invitation" : "Create Invitation"}
      />
      <div className="grid items-start gap-7 xl:grid-cols-[1fr_18rem]">
        <section className="border-t bg-white p-4 sm:p-6">
          <InvitationEditor
            draft={props.draft}
            setDraft={props.setDraft}
            errors={props.invitationErrors}
            notice={props.invitationNotice}
            onSave={props.saveInvitation}
            onCancel={() =>
              props.draft.id
                ? props.navigate("owner-invitation-detail", props.draft.id)
                : props.navigate("owner-invitations")
            }
          />
        </section>
        <aside className="border-l pl-5 text-sm">
          <h2 className="font-semibold">Перед публикацией</h2>
          <ul className="mt-3 grid gap-3 text-xs leading-5 text-muted-foreground">
            <li>Имя останется внутренней меткой Owner.</li>
            <li>Нужна хотя бы одна уникальная длительность и один формат.</li>
            <li>Token и URL не изменятся при edit.</li>
            <li>Существующие Meetings сохранят старые phone/location snapshots.</li>
          </ul>
        </aside>
      </div>
    </>
  );
}

function OwnerB(props: PrototypeProps) {
  let content: ReactNode;
  if (props.view === "owner-dashboard") content = <DashboardB {...props} />;
  else if (props.view === "owner-calendar") content = <CalendarB {...props} />;
  else if (props.view === "owner-invitations" || props.view === "owner-invitation-detail")
    content = <InvitationsB {...props} />;
  else content = <EditorB {...props} />;
  return <OwnerShell props={props}>{content}</OwnerShell>;
}

const stageCopy = {
  duration: {
    number: 1,
    title: "Сколько времени нужно?",
    hint: "Owner предлагает только фиксированные длительности.",
  },
  day: {
    number: 2,
    title: "Какой день подходит?",
    hint: "Окно включает сегодня и следующие 13 календарных дат.",
  },
  time: {
    number: 3,
    title: "Выберите свободный старт",
    hint: "Показаны только доступные моменты, без чужих Meetings.",
  },
  details: {
    number: 4,
    title: "Осталось рассказать о Meeting",
    hint: "Проверьте время слева и заполните данные.",
  },
} as const;

function WizardB(props: PrototypeProps) {
  const invitation = props.invitations[0];
  const { wisher } = props;
  const stage = stageCopy[wisher.stage];
  const goBack = () => {
    const previous = {
      duration: "duration",
      day: "duration",
      time: "day",
      details: "time",
    } as const;
    props.setWisher((current) => ({ ...current, stage: previous[current.stage] }));
  };
  const goNext = () => {
    const next = { duration: "day", day: "time", time: "details", details: "details" } as const;
    props.setWisher((current) => ({ ...current, stage: next[current.stage] }));
  };
  const canContinue =
    wisher.stage === "duration"
      ? Boolean(wisher.durationMinutes)
      : wisher.stage === "day"
        ? Boolean(wisher.date)
        : wisher.stage === "time"
          ? Boolean(wisher.start)
          : false;
  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[19rem_1fr] lg:py-14">
      <aside className="h-fit lg:sticky lg:top-8">
        <button
          type="button"
          className="text-xs text-muted-foreground hover:text-foreground"
          onClick={() => props.navigate("wisher-landing")}
        >
          ← Все детали Invitation
        </button>
        <h1 className="mt-4 text-xl font-semibold">Запись к Owner</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{invitation.description}</p>
        <div className="mt-6 border-y py-5">
          <BookingSummary wisher={wisher} />
        </div>
        <ol className="mt-5 grid grid-cols-4 gap-1 lg:grid-cols-1 lg:gap-3">
          {(["duration", "day", "time", "details"] as const).map((item, index) => (
            <li
              key={item}
              className={cn(
                "flex items-center gap-2 text-xs text-muted-foreground",
                wisher.stage === item && "font-semibold text-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-5 items-center justify-center rounded-full border text-[0.65rem]",
                  wisher.stage === item && "border-emerald-900 bg-emerald-900 text-white",
                )}
              >
                {index + 1}
              </span>
              <span className="hidden lg:inline">{stageCopy[item].title}</span>
            </li>
          ))}
        </ol>
      </aside>
      <section className="min-w-0 border-t bg-white p-5 sm:p-8">
        <p className="text-xs font-semibold text-emerald-800">Шаг {stage.number} из 4</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">{stage.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{stage.hint}</p>
        <div className="mt-7">
          {wisher.stage === "duration" ? (
            <>
              {props.bookingError === "stale" ? (
                <div className="mb-5">
                  <BookingErrorBanner error="stale" />
                </div>
              ) : null}
              <DurationOptions
                durations={invitation.durationsMinutes}
                value={wisher.durationMinutes}
                onChange={(durationMinutes) =>
                  props.setWisher((current) => ({
                    ...current,
                    durationMinutes,
                    date: undefined,
                    start: undefined,
                  }))
                }
              />
            </>
          ) : null}
          {wisher.stage === "day" ? (
            <BookingCalendar
              value={wisher.date}
              onChange={(date) =>
                props.setWisher((current) => ({ ...current, date, start: undefined }))
              }
            />
          ) : null}
          {wisher.stage === "time" && wisher.date && wisher.durationMinutes ? (
            <>
              {props.bookingError === "conflict" ? (
                <div className="mb-5">
                  <BookingErrorBanner error="conflict" />
                </div>
              ) : null}
              <TimeSlots
                date={wisher.date}
                duration={wisher.durationMinutes}
                value={wisher.start}
                onChange={(start) => props.setWisher((current) => ({ ...current, start }))}
              />
            </>
          ) : null}
          {wisher.stage === "details" && wisher.start ? (
            <WisherDetailsFields
              wisher={wisher}
              setWisher={props.setWisher}
              errors={props.bookingErrors}
              error={props.bookingError === "server" ? "server" : undefined}
              onSubmit={props.submitBooking}
            />
          ) : null}
        </div>
        {wisher.stage !== "details" ? (
          <div className="mt-8 flex items-center justify-between border-t pt-5">
            <Button variant="ghost" disabled={wisher.stage === "duration"} onClick={goBack}>
              <ArrowLeft /> Назад
            </Button>
            <Button disabled={!canContinue} onClick={goNext}>
              Продолжить <ArrowRight />
            </Button>
          </div>
        ) : (
          <div className="mt-5 border-t pt-4">
            <Button variant="ghost" size="sm" onClick={goBack}>
              <ArrowLeft /> Изменить время
            </Button>
          </div>
        )}
      </section>
    </main>
  );
}

function ConfirmationB(props: PrototypeProps) {
  if (!props.confirmation)
    return (
      <EmptyState
        title="Подтверждение уже недоступно"
        description="В M0 оно не восстанавливается после ухода со страницы."
        action={<Button onClick={props.resetBooking}>На landing</Button>}
      />
    );
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-20">
      <div className="border-l-4 border-emerald-700 pl-5">
        <p className="text-sm font-medium text-emerald-800">201 · Meeting создана</p>
        <h1 className="mt-2 text-3xl font-semibold">Запись подтверждена</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Скопируйте детали: отдельного Meeting URL нет.
        </p>
      </div>
      <div className="mt-8">
        <MeetingCard meeting={props.confirmation} />
      </div>
      {props.confirmation.format === "online" ? (
        <div className="mt-5 border border-sky-200 bg-sky-50 p-4 text-sm leading-6">
          <strong>Wisher звонит Owner:</strong> {props.confirmation.ownerPhone}. Сервис и Owner
          исходящий звонок не выполняют.
        </div>
      ) : null}
      <div className="mt-7 flex gap-2">
        <Button onClick={props.resetBooking}>Готово</Button>
        <Button
          variant="outline"
          onClick={() => {
            props.resetBooking();
            props.startBooking();
          }}
        >
          Ещё одна Meeting
        </Button>
      </div>
    </main>
  );
}

function WisherLandingB(props: PrototypeProps) {
  return (
    <main className="grid min-h-svh lg:grid-cols-[0.8fr_1.2fr]">
      <section className="flex flex-col justify-between bg-emerald-950 p-7 text-white sm:p-12">
        <span className="text-lg font-semibold">Регистратура</span>
        <div className="py-16">
          <p className="text-xs tracking-[0.2em] text-emerald-300 uppercase">
            One Owner · your time
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance">
            Встреча без переписки о времени
          </h1>
        </div>
        <p className="text-xs text-emerald-200">
          Europe/Moscow · фиксированные слоты · один формат
        </p>
      </section>
      <section className="flex items-center bg-white p-7 sm:p-12 lg:p-20">
        <div className="max-w-lg">
          <p className="text-sm font-medium text-emerald-800">Invitation от Owner</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Планирование встречи</h2>
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            {props.invitations[0].description}
          </p>
          <div className="mt-7 grid grid-cols-3 gap-px border bg-border">
            {props.invitations[0].durationsMinutes.map((duration) => (
              <div key={duration} className="bg-white p-4 text-center">
                <strong className="block text-xl">{duration}</strong>
                <span className="text-xs text-muted-foreground">минут</span>
              </div>
            ))}
          </div>
          <Button size="lg" className="mt-8 w-full sm:w-auto" onClick={props.startBooking}>
            Выбрать время <ArrowRight />
          </Button>
        </div>
      </section>
    </main>
  );
}

export function VariantB(props: PrototypeProps) {
  if (props.view.startsWith("owner-")) return <OwnerB {...props} />;
  if (props.view === "wisher-landing")
    return (
      <div className="pb-28">
        <WisherLandingB {...props} />
      </div>
    );
  if (props.view === "wisher-booking")
    return (
      <div className="min-h-svh bg-stone-50 pb-28">
        <WizardB {...props} />
      </div>
    );
  if (props.view === "wisher-confirmation")
    return (
      <div className="min-h-svh bg-white pb-28">
        <ConfirmationB {...props} />
      </div>
    );
  return (
    <main className="flex min-h-svh items-center justify-center bg-stone-100 px-4 pb-28">
      <div className="max-w-md border-t-4 border-stone-500 bg-white p-7">
        <Link2 aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-semibold">Ссылка больше не действует</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Owner отозвал Invitation. Новые Meetings недоступны; параметры и контакты скрыты.
        </p>
      </div>
    </main>
  );
}

export const variantBName = "Agenda, sidebar и wizard";
