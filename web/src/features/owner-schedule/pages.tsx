import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import type { Calendar, OwnerMeeting } from "../../api/client";
import { useCalendar, useDashboard } from "../../api/query";
import { dateLabel, groupMeetings, MonthCalendar } from "./calendar";

function MeetingList({
  meetings,
  timeZone,
  empty,
}: {
  meetings: OwnerMeeting[];
  timeZone: string;
  empty: string;
}) {
  const time = new Intl.DateTimeFormat("ru-RU", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  });
  if (meetings.length === 0) return <p className="text-muted-foreground">{empty}</p>;

  return (
    <ul className="space-y-3">
      {meetings.map((meeting) => (
        <li
          key={meeting.id}
          className="space-y-2 rounded-lg border p-3 [overflow-wrap:anywhere] sm:p-4"
        >
          <h3 className="font-semibold">{meeting.title}</h3>
          <div className="flex flex-wrap items-baseline gap-x-3 text-sm text-muted-foreground">
            <span>
              <time dateTime={meeting.start}>{time.format(new Date(meeting.start))}</time>
              {" – "}
              <time dateTime={meeting.end}>{time.format(new Date(meeting.end))}</time>
            </span>
            <span>{meeting.durationMinutes} мин</span>
            <span>{meeting.wisherName}</span>
            <span>{meeting.format === "offline" ? "Офлайн" : "Онлайн"}</span>
          </div>
          {meeting.format === "offline" ? (
            <p>{meeting.location}</p>
          ) : (
            <div className="text-sm">
              <p>Телефон владельца: {meeting.ownerPhone}</p>
              <p>Телефон желающего: {meeting.wisherPhone}</p>
            </div>
          )}
          {meeting.comment && <p className="whitespace-pre-wrap">{meeting.comment}</p>}
        </li>
      ))}
    </ul>
  );
}

function LoadFailure({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="space-y-2">
      <p role="alert" className="text-destructive">
        {message}
      </p>
      <Button type="button" variant="outline" onClick={retry}>
        Повторить
      </Button>
    </div>
  );
}

function MiniCalendar({ currentDate }: { currentDate: string }) {
  const [month, setMonth] = useState<string>();
  const query = useCalendar(month ?? currentDate.slice(0, 7));
  if (query.isPending) return <output>Загрузка мини-календаря…</output>;
  if (query.isError) {
    return (
      <LoadFailure
        message="Не удалось загрузить мини-календарь."
        retry={() => void query.refetch()}
      />
    );
  }
  return (
    <MonthCalendar
      calendar={query.data}
      meetingsByDate={groupMeetings(query.data.meetings, query.data.ownerTimeZone)}
      onChangeMonth={setMonth}
    />
  );
}

export function DashboardPage() {
  const query = useDashboard();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-3xl font-semibold">Главная</h1>
        <Button asChild>
          <Link to="/owner/invitations/new">Создать приглашение</Link>
        </Button>
      </div>
      {query.isPending ? (
        <output>Загрузка повестки…</output>
      ) : query.isError ? (
        <LoadFailure message="Не удалось загрузить повестку." retry={() => void query.refetch()} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <section aria-labelledby="today-agenda" className="min-w-0 space-y-3">
            <h2 id="today-agenda" className="text-xl font-semibold">
              Встречи на сегодня
            </h2>
            <p className="text-sm text-muted-foreground">
              {dateLabel(query.data.currentDate)} · {query.data.ownerTimeZone}
            </p>
            <MeetingList
              meetings={query.data.meetings}
              timeZone={query.data.ownerTimeZone}
              empty="Сегодня встреч нет."
            />
          </section>
          <section className="min-w-0 space-y-3">
            <h2 className="text-xl font-semibold">Перейти к дню</h2>
            <MiniCalendar currentDate={query.data.currentDate} />
          </section>
        </div>
      )}
    </div>
  );
}

export function CalendarPage() {
  const location = useLocation();
  return <CalendarView key={location.key} />;
}

function CalendarView() {
  const [params, setParams] = useSearchParams();
  const month = params.get("month") ?? undefined;
  const query = useCalendar(month);
  const location = useLocation();
  const initialDay = location.state?.selectedDay;
  const [selectedDay, setSelectedDay] = useState<string | undefined>(
    typeof initialDay === "string" ? initialDay : undefined,
  );
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <div className="space-y-6">
      <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold">
        Календарь
      </h1>
      {query.isPending ? (
        <output>Загрузка календаря…</output>
      ) : query.isError ? (
        <>
          <LoadFailure
            message="Не удалось загрузить календарь."
            retry={() => void query.refetch()}
          />
          {month !== undefined && (
            <Link to="/owner/calendar" className="inline-block underline">
              К текущему месяцу
            </Link>
          )}
        </>
      ) : (
        <CalendarDetails
          calendar={query.data}
          selectedDay={selectedDay}
          onSelectDay={setSelectedDay}
          onChangeMonth={(nextMonth) => setParams({ month: nextMonth })}
        />
      )}
    </div>
  );
}

function CalendarDetails({
  calendar,
  selectedDay,
  onSelectDay,
  onChangeMonth,
}: {
  calendar: Calendar;
  selectedDay?: string;
  onChangeMonth: (month: string) => void;
  onSelectDay: (day: string) => void;
}) {
  const { month, currentDate, ownerTimeZone, meetings } = calendar;
  const meetingsByDate = groupMeetings(meetings, ownerTimeZone);
  const defaultDay = currentDate.startsWith(month) ? currentDate : `${month}-01`;
  const day = selectedDay?.startsWith(`${month}-`) ? selectedDay : defaultDay;

  return (
    <>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Встречи месяца</h2>
        <p className="text-sm text-muted-foreground">{ownerTimeZone}</p>
        <MonthCalendar
          calendar={calendar}
          meetingsByDate={meetingsByDate}
          selectedDay={day}
          onSelectDay={onSelectDay}
          onChangeMonth={onChangeMonth}
        />
      </section>
      <section aria-labelledby="calendar-day" className="space-y-3">
        <h2 id="calendar-day" className="text-xl font-semibold capitalize">
          {dateLabel(day)}
        </h2>
        <MeetingList
          meetings={meetingsByDate.get(day) ?? []}
          timeZone={ownerTimeZone}
          empty="На этот день встреч нет."
        />
      </section>
    </>
  );
}
