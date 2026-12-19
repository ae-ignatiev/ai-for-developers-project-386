import { useEffect, useRef } from "react";
import type { MeetingConfirmation } from "../../api/client";

function instantLabel(instant: string) {
  return `${instant.slice(0, 10)} ${instant.slice(11, 16)} (UTC${instant.endsWith("Z") ? "+00:00" : instant.slice(-6)})`;
}

export function BookingConfirmation({
  meeting,
  ownerTimeZone,
}: {
  meeting: MeetingConfirmation;
  ownerTimeZone: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const rows = [
    { label: "Название встречи", value: meeting.title },
    { label: "Ваше имя", value: meeting.wisherName },
    { label: "Начало", value: instantLabel(meeting.start) },
    { label: "Окончание", value: instantLabel(meeting.end) },
    { label: "Длительность", value: `${meeting.durationMinutes} мин` },
    { label: "Часовой пояс", value: ownerTimeZone },
    { label: "Формат", value: "Офлайн" },
    { label: "Место встречи", value: meeting.location },
    { label: "Комментарий", value: meeting.comment },
  ];
  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-5 sm:p-8">
      <h2 tabIndex={-1} ref={heading} className="text-2xl font-semibold">
        Встреча назначена
      </h2>
      <p>Сохраните детали встречи: после ухода или обновления страницы подтверждение исчезнет.</p>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {rows.map(({ label, value }) =>
          value ? (
            <div key={label} className="min-w-0">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium whitespace-pre-wrap [overflow-wrap:anywhere]">{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
    </section>
  );
}
