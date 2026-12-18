import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Copy,
  LayoutDashboard,
  Link2,
  Pencil,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDate } from "./data";
import {
  BackButton,
  BookingCalendar,
  BookingErrorBanner,
  BookingSummary,
  DurationOptions,
  EmptyState,
  InvitationEditor,
  MeetingCard,
  MeetingList,
  OwnerCalendar,
  RevokeAction,
  TimeSlots,
  WisherDetailsFields,
} from "./shared";
import type { PrototypeProps, View } from "./types";

const ownerNavigation: Array<{ view: View; label: string; icon: typeof LayoutDashboard }> = [
  { view: "owner-dashboard", label: "Главная", icon: LayoutDashboard },
  { view: "owner-calendar", label: "Календарь", icon: CalendarDays },
  { view: "owner-invitations", label: "Приглашения", icon: Link2 },
];

function OwnerHeader({ view, navigate }: Pick<PrototypeProps, "view" | "navigate">) {
  return (
    <header className="border-b bg-white/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <button
          type="button"
          className="flex items-center gap-2 text-left"
          onClick={() => navigate("owner-dashboard")}
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary font-semibold text-primary-foreground">
            Р
          </span>
          <span>
            <span className="block font-semibold tracking-tight">Регистратура</span>
            <span className="block text-xs text-muted-foreground">Кабинет Owner</span>
          </span>
        </button>
        <nav
          aria-label="Разделы Owner"
          className="flex gap-1 overflow-x-auto rounded-xl bg-muted p-1"
        >
          {ownerNavigation.map((item) => {
            const Icon = item.icon;
            const active =
              view === item.view ||
              (item.view === "owner-invitations" && view.startsWith("owner-invitation"));
            return (
              <button
                type="button"
                key={item.view}
                aria-current={active ? "page" : undefined}
                onClick={() => navigate(item.view)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground",
                  active && "bg-card text-foreground shadow-xs",
                )}
              >
                <Icon aria-hidden="true" className="size-4" /> {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold tracking-[0.12em] text-primary uppercase">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

function Dashboard(props: PrototypeProps) {
  const todayMeetings = props.meetings.filter((meeting) => meeting.start.startsWith("2026-12-18"));
  return (
    <>
      <PageHeading
        eyebrow="Пятница, 18 декабря"
        title="Добрый день, Owner"
        description="Сегодняшние Meetings и ближайший Calendar — без лишних настроек."
        action={
          <Button onClick={props.newInvitation}>
            <Plus /> Создать Invitation
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border bg-white/60 p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Meetings сегодня</h2>
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
              {todayMeetings.length}
            </span>
          </div>
          {todayMeetings.length ? (
            <div className="grid gap-3">
              {todayMeetings.map((meeting) => (
                <MeetingCard key={meeting.id} meeting={meeting} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Сегодня свободно"
              description="На сегодня Meetings нет. Выберите день в мини-Calendar, чтобы увидеть другие записи."
            />
          )}
        </section>
        <section className="rounded-2xl border bg-card p-4 shadow-xs sm:p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold">Мини-Calendar</h2>
            <Button variant="link" size="sm" onClick={() => props.navigate("owner-calendar")}>
              Открыть полный
            </Button>
          </div>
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
          <p className="mt-4 border-t pt-3 text-xs leading-5 text-muted-foreground">
            Нажмите на день, чтобы открыть его Meetings в полном Calendar.
          </p>
        </section>
      </div>
    </>
  );
}

function CalendarView(props: PrototypeProps) {
  const dayMeetings = props.meetings.filter((meeting) =>
    meeting.start.startsWith(props.selectedDay),
  );
  return (
    <>
      <PageHeading
        eyebrow="Owner · Calendar"
        title="Календарь Meetings"
        description="Месячный обзор. День справа показывает полные read-only детали выбранных Meetings."
      />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section className="rounded-2xl border bg-card p-3 shadow-xs sm:p-5">
          <OwnerCalendar
            month={props.month}
            meetings={props.meetings}
            selectedDay={props.selectedDay}
            onMonthChange={props.setMonth}
            onSelectDay={props.setSelectedDay}
          />
        </section>
        <section className="min-w-0">
          <h2 className="mb-4 text-lg font-semibold capitalize">
            {formatDate(props.selectedDay, { weekday: "long" })}
          </h2>
          <MeetingList meetings={dayMeetings} emptyTitle="На этот день Meetings нет" />
        </section>
      </div>
    </>
  );
}

function InvitationsView(props: PrototypeProps) {
  return (
    <>
      <PageHeading
        eyebrow="Owner · Invitations"
        title="Ссылки для записи"
        description="Active и revoked Invitations остаются в одном списке. Token сохраняется при редактировании."
        action={
          <Button onClick={props.newInvitation}>
            <Plus /> Создать Invitation
          </Button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {props.invitations.map((invitation) => {
          const meetingCount = props.meetings.filter(
            (meeting) => meeting.invitationId === invitation.id,
          ).length;
          return (
            <article
              key={invitation.id}
              className={cn(
                "rounded-2xl border bg-card p-5 shadow-xs",
                invitation.status === "revoked" && "bg-muted/40",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium",
                      invitation.status === "active"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {invitation.status === "active" ? "Active" : "Revoked"}
                  </span>
                  <h2 className="mt-3 text-lg font-semibold tracking-tight">{invitation.name}</h2>
                </div>
                <span className="text-xs text-muted-foreground">rev. {invitation.revision}</span>
              </div>
              <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
                {invitation.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {invitation.durationsMinutes.map((duration) => (
                  <span key={duration} className="rounded-md bg-muted px-2 py-1 text-xs">
                    {duration} мин
                  </span>
                ))}
                {invitation.formats.map((format) => (
                  <span
                    key={format}
                    className="rounded-md bg-primary/10 px-2 py-1 text-xs text-primary"
                  >
                    {format === "offline" ? "Офлайн" : "Онлайн"}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => props.navigate("owner-invitation-detail", invitation.id)}
                >
                  Открыть · {meetingCount} Meetings
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => props.copyInvitation(invitation.publicPath)}
                >
                  <Copy /> Копировать ссылку
                </Button>
                {invitation.status === "active" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => props.editInvitation(invitation.id)}
                  >
                    <Pencil /> Изменить
                  </Button>
                ) : null}
              </div>
              {invitation.status === "active" ? (
                <div className="mt-2">
                  <RevokeAction onRevoke={() => props.revokeInvitation(invitation.id)} />
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </>
  );
}

function InvitationDetail(props: PrototypeProps) {
  const invitation =
    props.invitations.find((item) => item.id === props.selectedInvitationId) ??
    props.invitations[0];
  const meetings = props.meetings.filter((meeting) => meeting.invitationId === invitation.id);
  return (
    <>
      <BackButton onClick={() => props.navigate("owner-invitations")}>Все Invitations</BackButton>
      <div className="mt-4">
        <PageHeading
          eyebrow={
            invitation.status === "active" ? "Active Invitation" : "Revoked Invitation · read-only"
          }
          title={invitation.name}
          description={invitation.description || "Описание не задано."}
          action={
            invitation.status === "active" ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => props.copyInvitation(invitation.publicPath)}
                >
                  <Copy /> Копировать
                </Button>
                <Button onClick={() => props.editInvitation(invitation.id)}>
                  <Pencil /> Изменить
                </Button>
              </div>
            ) : undefined
          }
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="h-fit rounded-2xl border bg-card p-5">
          <h2 className="font-semibold">Параметры</h2>
          <dl className="mt-4 grid gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Публичный путь</dt>
              <dd className="mt-1 font-mono text-xs break-all">{invitation.publicPath}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Длительности</dt>
              <dd className="mt-1 font-medium">{invitation.durationsMinutes.join(", ")} мин</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Форматы</dt>
              <dd className="mt-1 font-medium">
                {invitation.formats
                  .map((format) => (format === "offline" ? "Офлайн" : "Онлайн"))
                  .join(", ")}
              </dd>
            </div>
            {invitation.defaultOfflineLocation ? (
              <div>
                <dt className="text-muted-foreground">Место по умолчанию</dt>
                <dd className="mt-1 whitespace-pre-wrap">{invitation.defaultOfflineLocation}</dd>
              </div>
            ) : null}
            {invitation.ownerPhone ? (
              <div>
                <dt className="text-muted-foreground">Телефон Owner</dt>
                <dd className="mt-1">{invitation.ownerPhone}</dd>
              </div>
            ) : null}
          </dl>
          {invitation.status === "active" ? (
            <div className="mt-5 border-t pt-3">
              <RevokeAction onRevoke={() => props.revokeInvitation(invitation.id)} />
            </div>
          ) : (
            <p className="mt-5 rounded-lg bg-muted p-3 text-xs leading-5 text-muted-foreground">
              Редактирование и повторная активация недоступны. История Meetings сохранена.
            </p>
          )}
        </aside>
        <section>
          <h2 className="mb-4 font-semibold">Meetings Invitation · от ранних к поздним</h2>
          <MeetingList meetings={meetings} />
        </section>
      </div>
    </>
  );
}

function EditorView(props: PrototypeProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <BackButton
        onClick={() =>
          props.draft.id
            ? props.navigate("owner-invitation-detail", props.draft.id)
            : props.navigate("owner-invitations")
        }
      >
        Отмена
      </BackButton>
      <div className="mt-4 rounded-2xl border bg-card p-5 shadow-xs sm:p-7">
        <h1 className="text-2xl font-semibold tracking-tight">
          {props.draft.id ? "Изменить Invitation" : "Новая Invitation"}
        </h1>
        <p className="mt-2 mb-6 text-sm leading-6 text-muted-foreground">
          Изменения применяются только к будущим Meetings. Существующие snapshots не переписываются.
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
      </div>
    </div>
  );
}

function OwnerView(props: PrototypeProps) {
  return (
    <div className="min-h-svh bg-background pb-28 text-foreground">
      <OwnerHeader view={props.view} navigate={props.navigate} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {props.view === "owner-dashboard" ? <Dashboard {...props} /> : null}
        {props.view === "owner-calendar" ? <CalendarView {...props} /> : null}
        {props.view === "owner-invitations" ? <InvitationsView {...props} /> : null}
        {props.view === "owner-invitation-detail" ? <InvitationDetail {...props} /> : null}
        {props.view === "owner-invitation-new" || props.view === "owner-invitation-edit" ? (
          <EditorView {...props} />
        ) : null}
      </main>
    </div>
  );
}

function WisherLanding(props: PrototypeProps) {
  const invitation = props.invitations[0];
  return (
    <main className="mx-auto flex min-h-[calc(100svh-7rem)] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className="rounded-full border bg-card px-3 py-1 text-xs font-medium text-primary">
        Invitation для встречи с Owner
      </span>
      <h1 className="mt-6 text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
        Выберите время, которое подходит вам
      </h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
        {invitation.description}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
        {invitation.durationsMinutes.map((duration) => (
          <span key={duration} className="rounded-full bg-muted px-3 py-1.5">
            {duration} мин
          </span>
        ))}
        <span className="rounded-full bg-muted px-3 py-1.5">Офлайн или онлайн</span>
      </div>
      <Button size="lg" className="mt-8 h-12 rounded-full px-7" onClick={props.startBooking}>
        Создать Meeting <ArrowRight />
      </Button>
      <p className="mt-4 text-xs text-muted-foreground">
        Свободные слоты проверяет сервер · Europe/Moscow
      </p>
    </main>
  );
}

function WisherBooking(props: PrototypeProps) {
  const invitation = props.invitations[0];
  const { wisher } = props;
  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <BackButton onClick={() => props.navigate("wisher-landing")}>
        К описанию Invitation
      </BackButton>
      <div className="mt-4 mb-7">
        <p className="text-xs font-semibold tracking-widest text-primary uppercase">
          Новая Meeting
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Запись к Owner</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Выбирайте по порядку — следующий раздел откроется автоматически.
        </p>
      </div>
      {props.bookingError === "stale" ? (
        <div className="mb-5">
          <BookingErrorBanner error="stale" />
        </div>
      ) : null}
      <div className="grid gap-5">
        <section className="rounded-2xl border bg-card p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              1
            </span>
            <h2 className="font-semibold">Длительность</h2>
          </div>
          <DurationOptions
            durations={invitation.durationsMinutes}
            value={wisher.durationMinutes}
            onChange={(durationMinutes) =>
              props.setWisher((current) => ({
                ...current,
                durationMinutes,
                date: undefined,
                start: undefined,
                stage: "day",
              }))
            }
          />
        </section>
        {wisher.durationMinutes ? (
          <section className="rounded-2xl border bg-card p-4 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                2
              </span>
              <h2 className="font-semibold">День</h2>
            </div>
            <BookingCalendar
              value={wisher.date}
              onChange={(date) =>
                props.setWisher((current) => ({
                  ...current,
                  date,
                  start: undefined,
                  stage: "time",
                }))
              }
            />
          </section>
        ) : null}
        {wisher.date && wisher.durationMinutes ? (
          <section className="rounded-2xl border bg-card p-4 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                3
              </span>
              <h2 className="font-semibold">
                Свободное время · {formatDate(wisher.date, { year: undefined })}
              </h2>
            </div>
            {props.bookingError === "conflict" ? (
              <div className="mb-4">
                <BookingErrorBanner error="conflict" />
              </div>
            ) : null}
            <TimeSlots
              date={wisher.date}
              duration={wisher.durationMinutes}
              value={wisher.start}
              onChange={(start) =>
                props.setWisher((current) => ({ ...current, start, stage: "details" }))
              }
            />
          </section>
        ) : null}
        {wisher.start ? (
          <section className="rounded-2xl border bg-card p-4 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                4
              </span>
              <h2 className="font-semibold">Данные Meeting</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-[0.65fr_1.35fr]">
              <aside className="h-fit rounded-xl bg-muted p-4">
                <BookingSummary wisher={wisher} />
              </aside>
              <WisherDetailsFields
                wisher={wisher}
                setWisher={props.setWisher}
                errors={props.bookingErrors}
                error={props.bookingError === "server" ? "server" : undefined}
                onSubmit={props.submitBooking}
              />
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}

function Confirmation(props: PrototypeProps) {
  if (!props.confirmation) {
    return (
      <EmptyState
        title="Подтверждение недоступно"
        description="Оно показывается один раз сразу после создания Meeting."
        action={<Button onClick={props.resetBooking}>Вернуться к Invitation</Button>}
      />
    );
  }
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:py-20">
      <div className="text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-12 text-emerald-600" />
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Meeting забронирована</h1>
        <p className="mt-2 text-muted-foreground">
          Сохраните детали сейчас — постоянной ссылки на подтверждение в M0 нет.
        </p>
      </div>
      <div className="mt-7">
        <MeetingCard meeting={props.confirmation} />
      </div>
      {props.confirmation.format === "online" ? (
        <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-950">
          <strong>Звоните вы.</strong> В назначенное время позвоните Owner по номеру{" "}
          {props.confirmation.ownerPhone}. Owner звонить не будет.
        </div>
      ) : null}
      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <Button variant="outline" onClick={props.resetBooking}>
          К описанию Invitation
        </Button>
        <Button
          onClick={() => {
            props.resetBooking();
            props.startBooking();
          }}
        >
          Записать ещё одну Meeting
        </Button>
      </div>
    </main>
  );
}

function Revoked() {
  return (
    <main className="mx-auto flex min-h-[calc(100svh-7rem)] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted">
        <Link2 aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">Invitation отозвана Owner</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Запись по этой ссылке больше недоступна. Параметры, доступность и телефон Owner скрыты. Уже
        созданные Meetings остаются действительными.
      </p>
    </main>
  );
}

export function VariantA(props: PrototypeProps) {
  if (props.view.startsWith("owner-")) {
    return <OwnerView {...props} />;
  }
  return (
    <div className="min-h-svh bg-background pb-28 text-foreground">
      <header className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-5 sm:px-6">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary font-semibold text-primary-foreground">
          Р
        </span>
        <div>
          <p className="font-semibold">Регистратура</p>
          <p className="text-xs text-muted-foreground">Запись к Owner</p>
        </div>
      </header>
      {props.view === "wisher-landing" ? <WisherLanding {...props} /> : null}
      {props.view === "wisher-booking" ? <WisherBooking {...props} /> : null}
      {props.view === "wisher-confirmation" ? <Confirmation {...props} /> : null}
      {props.view === "wisher-revoked" ? <Revoked /> : null}
    </div>
  );
}

export const variantAName = "Секции и progressive disclosure";
