import type { ReactNode } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Link2,
  Pencil,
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
  MeetingList,
  OwnerCalendar,
  RevokeAction,
  TimeSlots,
  WisherDetailsFields,
} from "./shared";
import type { BookingStage, PrototypeProps, View } from "./types";

const navItems: Array<{ view: View; label: string }> = [
  { view: "owner-dashboard", label: "Сегодня" },
  { view: "owner-calendar", label: "Месяц" },
  { view: "owner-invitations", label: "Ссылки" },
];

function OwnerShellC({ props, children }: { props: PrototypeProps; children: ReactNode }) {
  return (
    <div className="min-h-svh bg-[#f7f6f2] pb-32 text-[#25231f]">
      <header className="sticky top-0 z-20 border-b bg-[#f7f6f2]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <button
            type="button"
            className="font-serif text-xl font-bold"
            onClick={() => props.navigate("owner-dashboard")}
          >
            Регистратура
          </button>
          <span className="rounded-full border px-2 py-1 text-[0.65rem] font-medium tracking-wider uppercase">
            Owner
          </span>
        </div>
        <nav aria-label="Навигация Owner" className="mx-auto flex max-w-5xl gap-5 px-4">
          {navItems.map((item) => {
            const active =
              props.view === item.view ||
              (item.view === "owner-invitations" && props.view.startsWith("owner-invitation"));
            return (
              <button
                type="button"
                key={item.view}
                onClick={() => props.navigate(item.view)}
                className={cn(
                  "border-b-2 border-transparent py-2 text-sm text-muted-foreground",
                  active && "border-[#25231f] font-semibold text-[#25231f]",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}

function TitleC({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h1 className="font-serif text-3xl font-bold tracking-tight">{children}</h1>
      {aside}
    </div>
  );
}

function DashboardC(props: PrototypeProps) {
  const ribbonDates = Array.from(
    { length: 7 },
    (_, index) => `2026-12-${String(18 + index).padStart(2, "0")}`,
  );
  const selected = meetingsForDay(props.meetings, props.selectedDay);
  return (
    <>
      <TitleC
        aside={
          <Button size="sm" onClick={props.newInvitation}>
            <Plus /> Invitation
          </Button>
        }
      >
        Ваш день
      </TitleC>
      <section aria-label="Неделя Calendar" className="overflow-x-auto border-y py-3">
        <div className="grid min-w-[35rem] grid-cols-7 gap-2">
          {ribbonDates.map((date) => {
            const count = meetingsForDay(props.meetings, date).length;
            const active = props.selectedDay === date;
            return (
              <button
                type="button"
                key={date}
                aria-pressed={active}
                onClick={() => {
                  props.setSelectedDay(date);
                  if (date !== "2026-12-18") props.navigate("owner-calendar");
                }}
                className={cn(
                  "rounded-full px-2 py-2 text-center",
                  active && "bg-[#25231f] text-white",
                )}
              >
                <span className="block text-[0.65rem] uppercase opacity-60">
                  {new Intl.DateTimeFormat("ru-RU", { weekday: "short", timeZone: "UTC" }).format(
                    new Date(`${date}T12:00:00Z`),
                  )}
                </span>
                <span className="mt-1 block font-serif text-xl">{Number(date.slice(-2))}</span>
                <span className="mt-1 block text-[0.65rem]">
                  {count ? `${count} Meetings` : "—"}
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <div className="mt-7 grid gap-8 md:grid-cols-[1fr_18rem]">
        <section>
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {props.selectedDay === "2026-12-18"
              ? "Сегодня · 18 декабря"
              : formatDate(props.selectedDay)}
          </p>
          <div className="mt-4 border-l pl-4">
            {selected.length ? (
              selected.map((meeting) => (
                <article
                  key={meeting.id}
                  className="relative border-b py-4 first:pt-0 last:border-0"
                >
                  <span className="absolute top-5 -left-[1.35rem] size-2 rounded-full bg-[#25231f]" />
                  <div className="flex flex-wrap items-center gap-2">
                    <time className="font-serif text-lg font-bold">
                      {formatInstant(meeting.start)}
                    </time>
                    <FormatBadge format={meeting.format} />
                  </div>
                  <h2 className="mt-2 font-semibold">{meeting.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {meeting.wisherName} · {meeting.durationMinutes} мин
                  </p>
                  <details className="mt-2 text-sm">
                    <summary className="cursor-pointer text-xs text-muted-foreground">
                      Детали Meeting
                    </summary>
                    <div className="mt-2 bg-white p-3">
                      {meeting.format === "offline"
                        ? meeting.location
                        : `${meeting.ownerPhone} · ${meeting.wisherPhone}`}
                      {meeting.comment ? (
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">
                          {meeting.comment}
                        </p>
                      ) : null}
                    </div>
                  </details>
                </article>
              ))
            ) : (
              <EmptyState title="Время свободно" description="На выбранный день Meetings нет." />
            )}
          </div>
        </section>
        <aside className="border-t pt-5 md:border-t-0 md:border-l md:pl-5 md:pt-0">
          <h2 className="mb-3 font-serif text-lg font-bold">Месяц</h2>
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

function CalendarC(props: PrototypeProps) {
  return (
    <>
      <TitleC>Календарь</TitleC>
      <section className="bg-white p-3 sm:p-5">
        <OwnerCalendar
          month={props.month}
          meetings={props.meetings}
          selectedDay={props.selectedDay}
          onMonthChange={props.setMonth}
          onSelectDay={props.setSelectedDay}
        />
      </section>
      <details open className="mt-6 border-t pt-4">
        <summary className="cursor-pointer font-serif text-xl font-bold capitalize">
          {formatDate(props.selectedDay, { weekday: "long" })}
        </summary>
        <div className="mt-4">
          <MeetingList
            meetings={meetingsForDay(props.meetings, props.selectedDay)}
            emptyTitle="Meetings нет"
          />
        </div>
      </details>
    </>
  );
}

function InvitationsC(props: PrototypeProps) {
  return (
    <>
      <TitleC
        aside={
          <Button size="sm" variant="outline" onClick={props.newInvitation}>
            <Plus /> Новая
          </Button>
        }
      >
        Invitations
      </TitleC>
      <p className="mb-5 max-w-xl text-sm leading-6 text-muted-foreground">
        Раскройте строку для быстрых действий или откройте полную read-only историю Meetings.
      </p>
      <div className="border-t">
        {props.invitations.map((invitation) => {
          const count = props.meetings.filter(
            (meeting) => meeting.invitationId === invitation.id,
          ).length;
          return (
            <details key={invitation.id} className="group border-b">
              <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] gap-3 py-4">
                <div>
                  <span
                    className={cn(
                      "text-[0.65rem] font-semibold tracking-wider uppercase",
                      invitation.status === "active" ? "text-emerald-700" : "text-muted-foreground",
                    )}
                  >
                    {invitation.status}
                  </span>
                  <h2 className="mt-1 font-serif text-xl font-bold">{invitation.name}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {invitation.durationsMinutes.join(" / ")} мин · {count} Meetings
                  </p>
                </div>
                <ChevronDown
                  aria-hidden="true"
                  className="mt-2 size-4 transition group-open:rotate-180"
                />
              </summary>
              <div className="mb-5 bg-white p-4">
                <p className="text-sm leading-6 text-muted-foreground">{invitation.description}</p>
                <p className="mt-3 font-mono text-xs break-all">{invitation.publicPath}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => props.navigate("owner-invitation-detail", invitation.id)}
                  >
                    Открыть историю
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => props.copyInvitation(invitation.publicPath)}
                  >
                    <Copy /> Copy
                  </Button>
                  {invitation.status === "active" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => props.editInvitation(invitation.id)}
                    >
                      <Pencil /> Edit
                    </Button>
                  ) : null}
                </div>
                {invitation.status === "active" ? (
                  <div className="mt-3">
                    <RevokeAction onRevoke={() => props.revokeInvitation(invitation.id)} />
                  </div>
                ) : null}
              </div>
            </details>
          );
        })}
      </div>
    </>
  );
}

function InvitationDetailC(props: PrototypeProps) {
  const invitation =
    props.invitations.find((item) => item.id === props.selectedInvitationId) ??
    props.invitations[0];
  const history = props.meetings.filter((meeting) => meeting.invitationId === invitation.id);
  return (
    <>
      <button
        type="button"
        className="mb-4 text-sm text-muted-foreground"
        onClick={() => props.navigate("owner-invitations")}
      >
        ← Все Invitations
      </button>
      <TitleC aside={<span className="text-xs uppercase">{invitation.status}</span>}>
        {invitation.name}
      </TitleC>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => props.copyInvitation(invitation.publicPath)}
        >
          <Copy /> Copy link
        </Button>
        {invitation.status === "active" ? (
          <Button size="sm" onClick={() => props.editInvitation(invitation.id)}>
            <Pencil /> Edit
          </Button>
        ) : null}
      </div>
      <section className="mt-6 border-y py-5">
        <p className="text-sm leading-6 text-muted-foreground">{invitation.description}</p>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted-foreground">Длительности</dt>
            <dd className="mt-1 font-medium">{invitation.durationsMinutes.join(" / ")} мин</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Форматы</dt>
            <dd className="mt-1 font-medium">{invitation.formats.join(" / ")}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-muted-foreground">
              Public path · revision {invitation.revision}
            </dt>
            <dd className="mt-1 font-mono text-xs">{invitation.publicPath}</dd>
          </div>
          {invitation.defaultOfflineLocation ? (
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Offline default</dt>
              <dd className="mt-1">{invitation.defaultOfflineLocation}</dd>
            </div>
          ) : null}
          {invitation.ownerPhone ? (
            <div>
              <dt className="text-xs text-muted-foreground">Owner phone</dt>
              <dd className="mt-1">{invitation.ownerPhone}</dd>
            </div>
          ) : null}
        </dl>
        {invitation.status === "active" ? (
          <div className="mt-4">
            <RevokeAction onRevoke={() => props.revokeInvitation(invitation.id)} />
          </div>
        ) : null}
      </section>
      <section className="mt-6">
        <h2 className="mb-4 font-serif text-2xl font-bold">История Meetings</h2>
        <MeetingList meetings={history} />
      </section>
    </>
  );
}

function OwnerC(props: PrototypeProps) {
  let content: ReactNode;
  if (props.view === "owner-dashboard") content = <DashboardC {...props} />;
  else if (props.view === "owner-calendar") content = <CalendarC {...props} />;
  else if (props.view === "owner-invitations") content = <InvitationsC {...props} />;
  else if (props.view === "owner-invitation-detail") content = <InvitationDetailC {...props} />;
  else
    content = (
      <>
        <TitleC>{props.draft.id ? "Изменить Invitation" : "Новая Invitation"}</TitleC>
        <p className="mb-6 text-sm leading-6 text-muted-foreground">
          Все обязательные решения собраны в одной линейной форме. Старые Meetings не изменятся.
        </p>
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
      </>
    );
  return <OwnerShellC props={props}>{content}</OwnerShellC>;
}

function WisherHeaderC() {
  return (
    <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
      <span className="font-serif text-xl font-bold">Регистратура</span>
      <span className="text-xs text-muted-foreground">Europe/Moscow</span>
    </header>
  );
}

function LandingC(props: PrototypeProps) {
  return (
    <main className="mx-auto max-w-xl px-5 py-12 sm:py-20">
      <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
        Вас приглашает Owner
      </p>
      <h1 className="mt-4 font-serif text-5xl leading-[1.05] font-bold tracking-tight">
        Давайте найдём время.
      </h1>
      <p className="mt-6 text-base leading-7 text-muted-foreground">
        {props.invitations[0].description}
      </p>
      <div className="mt-8 border-y py-5">
        <p className="text-xs text-muted-foreground">Можно выбрать</p>
        <p className="mt-2 font-serif text-xl font-bold">
          {props.invitations[0].durationsMinutes.join(" · ")} минут
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Офлайн или телефонный звонок</p>
      </div>
      <Button size="lg" className="mt-8 h-13 w-full rounded-full" onClick={props.startBooking}>
        Создать Meeting <ArrowRight />
      </Button>
      <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
        Три выбора и одна форма. Свободное время подтверждает backend.
      </p>
    </main>
  );
}

const stages: Array<{ id: BookingStage; title: string }> = [
  { id: "duration", title: "Длительность" },
  { id: "day", title: "День" },
  { id: "time", title: "Время" },
  { id: "details", title: "Детали" },
];

function completedValue(props: PrototypeProps, stage: BookingStage): string {
  if (stage === "duration")
    return props.wisher.durationMinutes ? `${props.wisher.durationMinutes} мин` : "";
  if (stage === "day")
    return props.wisher.date ? formatDate(props.wisher.date, { year: undefined }) : "";
  if (stage === "time") return props.wisher.start ? formatInstant(props.wisher.start) : "";
  return "";
}

function BookingC(props: PrototypeProps) {
  const invitation = props.invitations[0];
  const currentIndex = stages.findIndex((stage) => stage.id === props.wisher.stage);
  const canNext =
    props.wisher.stage === "duration"
      ? Boolean(props.wisher.durationMinutes)
      : props.wisher.stage === "day"
        ? Boolean(props.wisher.date)
        : props.wisher.stage === "time"
          ? Boolean(props.wisher.start)
          : false;
  const next = () => {
    const nextStage = stages[Math.min(currentIndex + 1, stages.length - 1)].id;
    props.setWisher((current) => ({ ...current, stage: nextStage }));
  };
  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <button
        type="button"
        className="text-sm text-muted-foreground"
        onClick={() => props.navigate("wisher-landing")}
      >
        ← Отменить запись
      </button>
      <h1 className="mt-5 font-serif text-3xl font-bold">Новая Meeting</h1>
      <div className="mt-6 border-t">
        {stages.map((stage, index) => {
          const current = stage.id === props.wisher.stage;
          const completed = index < currentIndex;
          const future = index > currentIndex;
          return (
            <section key={stage.id} className="border-b">
              {completed ? (
                <button
                  type="button"
                  className="flex w-full items-center gap-3 py-4 text-left"
                  onClick={() => props.setWisher((value) => ({ ...value, stage: stage.id }))}
                >
                  <span className="flex size-6 items-center justify-center rounded-full bg-emerald-700 text-white">
                    <Check className="size-3.5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-xs text-muted-foreground">{stage.title}</span>
                    <span className="font-medium">{completedValue(props, stage.id)}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">Изменить</span>
                </button>
              ) : (
                <div className={cn("flex items-center gap-3 py-4", future && "opacity-40")}>
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full border text-xs",
                      current && "border-[#25231f] bg-[#25231f] text-white",
                    )}
                  >
                    {index + 1}
                  </span>
                  <h2 className={cn("font-serif text-xl font-bold", current && "text-2xl")}>
                    {stage.title}
                  </h2>
                </div>
              )}
              {current ? (
                <div className="pb-6">
                  {stage.id === "duration" ? (
                    <>
                      {props.bookingError === "stale" ? (
                        <div className="mb-4">
                          <BookingErrorBanner error="stale" />
                        </div>
                      ) : null}
                      <DurationOptions
                        durations={invitation.durationsMinutes}
                        value={props.wisher.durationMinutes}
                        onChange={(durationMinutes) =>
                          props.setWisher((value) => ({
                            ...value,
                            durationMinutes,
                            date: undefined,
                            start: undefined,
                          }))
                        }
                      />
                    </>
                  ) : null}
                  {stage.id === "day" ? (
                    <BookingCalendar
                      value={props.wisher.date}
                      onChange={(date) =>
                        props.setWisher((value) => ({ ...value, date, start: undefined }))
                      }
                    />
                  ) : null}
                  {stage.id === "time" && props.wisher.date && props.wisher.durationMinutes ? (
                    <>
                      {props.bookingError === "conflict" ? (
                        <div className="mb-4">
                          <BookingErrorBanner error="conflict" />
                        </div>
                      ) : null}
                      <TimeSlots
                        date={props.wisher.date}
                        duration={props.wisher.durationMinutes}
                        value={props.wisher.start}
                        onChange={(start) => props.setWisher((value) => ({ ...value, start }))}
                      />
                    </>
                  ) : null}
                  {stage.id === "details" && props.wisher.start ? (
                    <WisherDetailsFields
                      wisher={props.wisher}
                      setWisher={props.setWisher}
                      errors={props.bookingErrors}
                      error={props.bookingError === "server" ? "server" : undefined}
                      onSubmit={props.submitBooking}
                    />
                  ) : null}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
      {props.wisher.stage !== "details" ? (
        <div className="fixed inset-x-0 bottom-20 z-30 border-t bg-[#f7f6f2]/95 p-3 backdrop-blur sm:bottom-24">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <div className="min-w-0 text-xs text-muted-foreground">
              <span className="block truncate">
                {props.wisher.durationMinutes
                  ? `${props.wisher.durationMinutes} мин`
                  : "Выберите длительность"}
                {props.wisher.date
                  ? ` · ${formatDate(props.wisher.date, { year: undefined })}`
                  : ""}
                {props.wisher.start ? ` · ${formatInstant(props.wisher.start)}` : ""}
              </span>
              <span>Europe/Moscow</span>
            </div>
            <Button disabled={!canNext} onClick={next}>
              Далее <ArrowRight />
            </Button>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function ConfirmationC(props: PrototypeProps) {
  if (!props.confirmation)
    return (
      <EmptyState
        title="Подтверждение не восстанавливается"
        description="Оно доступно только сразу после успешной записи."
        action={<Button onClick={props.resetBooking}>Вернуться</Button>}
      />
    );
  const meeting = props.confirmation;
  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:py-16">
      <div className="border-2 border-dashed border-[#25231f] bg-white p-6 sm:p-8">
        <CheckCircle2 aria-hidden="true" className="size-9 text-emerald-700" />
        <p className="mt-5 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          Meeting подтверждена
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold">{meeting.title}</h1>
        <div className="mt-6 border-y border-dashed py-5">
          <BookingSummary
            wisher={{
              ...props.wisher,
              durationMinutes: meeting.durationMinutes,
              date: meeting.start.slice(0, 10),
              start: meeting.start,
            }}
          />
        </div>
        <dl className="mt-5 grid gap-3 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Wisher</dt>
            <dd className="mt-1 font-medium">{meeting.wisherName}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Формат</dt>
            <dd className="mt-1">
              <FormatBadge format={meeting.format} />
            </dd>
          </div>
          {meeting.format === "offline" ? (
            <div>
              <dt className="text-xs text-muted-foreground">Место</dt>
              <dd className="mt-1">{meeting.location}</dd>
            </div>
          ) : (
            <div>
              <dt className="text-xs text-muted-foreground">Телефоны</dt>
              <dd className="mt-1">
                Owner {meeting.ownerPhone}
                <br />
                Wisher {meeting.wisherPhone}
              </dd>
            </div>
          )}
        </dl>
        {meeting.format === "online" ? (
          <p className="mt-5 bg-sky-50 p-3 text-sm leading-6 text-sky-950">
            <strong>Вы звоните Owner.</strong> Сервис звонок не выполняет, а ваш телефон нужен как
            запасной контакт.
          </p>
        ) : null}
        <p className="mt-5 text-xs leading-5 text-muted-foreground">
          Сохраните этот экран. Постоянного Meeting URL и восстановления подтверждения нет.
        </p>
      </div>
      <Button className="mt-6 w-full" onClick={props.resetBooking}>
        Готово
      </Button>
    </main>
  );
}

export function VariantC(props: PrototypeProps) {
  if (props.view.startsWith("owner-")) return <OwnerC {...props} />;
  return (
    <div className="min-h-svh bg-[#f7f6f2] pb-36 text-[#25231f]">
      <WisherHeaderC />
      {props.view === "wisher-landing" ? <LandingC {...props} /> : null}
      {props.view === "wisher-booking" ? <BookingC {...props} /> : null}
      {props.view === "wisher-confirmation" ? <ConfirmationC {...props} /> : null}
      {props.view === "wisher-revoked" ? (
        <main className="mx-auto max-w-md px-5 py-20">
          <Link2 aria-hidden="true" />
          <h1 className="mt-5 font-serif text-4xl font-bold">Invitation отозвана.</h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Owner закрыл запись по этой ссылке. Её параметры и контакты больше не показываются.
          </p>
        </main>
      ) : null}
    </div>
  );
}

export const variantCName = "Линейный mobile-first flow";
