import type { Invitation, InvitationDraft, Meeting, WisherState } from "./types";

export const CURRENT_DATE = "2026-12-18";
export const CURRENT_MONTH = "2026-12";
export const WINDOW_END = "2026-12-31";
export const OWNER_TIME_ZONE = "Europe/Moscow";
export const ACTIVE_PUBLIC_PATH = "/i/demo-active";

export const fixtureInvitations: Invitation[] = [
  {
    id: "inv-consultation",
    status: "active",
    revision: 3,
    publicPath: ACTIVE_PUBLIC_PATH,
    name: "Знакомство и консультация",
    description:
      "Обсудим вашу задачу и найдём следующий шаг. Выберите удобные длительность, день и формат встречи.",
    durationsMinutes: [30, 45, 60],
    formats: ["offline", "online"],
    defaultOfflineLocation: "Москва, Никольская 10, офис 4",
    ownerPhone: "+79990000001",
    createdAt: "2026-12-10T09:00:00Z",
  },
  {
    id: "inv-architecture",
    status: "active",
    revision: 1,
    publicPath: "/i/demo-architecture",
    name: "Разбор архитектуры",
    description: "Предметный разбор вашей системы. Перед встречей добавьте контекст в комментарий.",
    durationsMinutes: [60, 90],
    formats: ["online"],
    ownerPhone: "+79990000002",
    createdAt: "2026-12-12T11:30:00Z",
  },
  {
    id: "inv-autumn",
    status: "revoked",
    revision: 4,
    publicPath: "/i/demo-revoked",
    name: "Осенние встречи",
    description: "Архивная Invitation: ссылка отозвана, история Meetings сохранена.",
    durationsMinutes: [30],
    formats: ["offline"],
    defaultOfflineLocation: "Переговорная «Север»",
    createdAt: "2026-10-01T08:00:00Z",
  },
];

export const fixtureMeetings: Meeting[] = [
  {
    id: "m-100",
    invitationId: "inv-consultation",
    title: "Знакомство с продуктом",
    wisherName: "Анна Смирнова",
    comment: "Хочу обсудить запись клиентов в несколько филиалов.",
    start: "2026-12-18T10:00:00+03:00",
    end: "2026-12-18T10:45:00+03:00",
    durationMinutes: 45,
    format: "offline",
    location: "Кафе «Точка», Никольская 10",
  },
  {
    id: "m-101",
    invitationId: "inv-consultation",
    title: "Разбор архитектуры",
    wisherName: "Игорь Волков",
    comment: "Контекст: Go, PostgreSQL и интеграция с внешним календарём.",
    start: "2026-12-18T13:00:00+03:00",
    end: "2026-12-18T14:00:00+03:00",
    durationMinutes: 60,
    format: "online",
    ownerPhone: "+79990000001",
    wisherPhone: "+79991234567",
  },
  {
    id: "m-102",
    invitationId: "inv-architecture",
    title: "Короткая консультация",
    wisherName: "Марат Галиев",
    start: "2026-12-18T16:30:00+03:00",
    end: "2026-12-18T17:00:00+03:00",
    durationMinutes: 30,
    format: "online",
    ownerPhone: "+79990000002",
    wisherPhone: "+79997654321",
  },
  {
    id: "m-103",
    invitationId: "inv-consultation",
    title: "План запуска пилота",
    wisherName: "Ольга Орлова",
    comment: "Нужен список решений, которые нельзя откладывать на M1.",
    start: "2026-12-21T11:00:00+03:00",
    end: "2026-12-21T12:00:00+03:00",
    durationMinutes: 60,
    format: "online",
    ownerPhone: "+79990000001",
    wisherPhone: "+79995554433",
  },
  {
    id: "m-104",
    invitationId: "inv-architecture",
    title: "Ревью API",
    wisherName: "Павел Лебедев",
    start: "2026-12-23T15:00:00+03:00",
    end: "2026-12-23T16:30:00+03:00",
    durationMinutes: 90,
    format: "online",
    ownerPhone: "+79990000002",
    wisherPhone: "+79993332211",
  },
  {
    id: "m-090",
    invitationId: "inv-autumn",
    title: "Итоги осеннего пилота",
    wisherName: "Елена Белова",
    comment: "Сохранённая Meeting после revoke Invitation.",
    start: "2026-12-04T12:00:00+03:00",
    end: "2026-12-04T12:30:00+03:00",
    durationMinutes: 30,
    format: "offline",
    location: "Переговорная «Север»",
  },
];

export const emptyDraft: InvitationDraft = {
  name: "",
  description: "",
  durationsMinutes: [],
  formats: [],
  defaultOfflineLocation: "",
  ownerPhone: "",
};

export const initialWisher: WisherState = {
  stage: "duration",
  title: "",
  wisherName: "",
  comment: "",
  location: "Москва, Никольская 10, офис 4",
  wisherPhone: "",
};

export function draftFromInvitation(invitation: Invitation): InvitationDraft {
  return {
    id: invitation.id,
    name: invitation.name,
    description: invitation.description ?? "",
    durationsMinutes: [...invitation.durationsMinutes],
    formats: [...invitation.formats],
    defaultOfflineLocation: invitation.defaultOfflineLocation ?? "",
    ownerPhone: invitation.ownerPhone ?? "",
  };
}

export function meetingsForDay(meetings: Meeting[], date: string): Meeting[] {
  return meetings.filter((meeting) => meeting.start.slice(0, 10) === date);
}

export function meetingsForMonth(meetings: Meeting[], month: string): Meeting[] {
  return meetings.filter((meeting) => meeting.start.startsWith(month));
}

export function formatDate(date: string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
    ...options,
  }).format(new Date(`${date}T12:00:00Z`));
}

export function formatInstant(instant: string, includeDate = false): string {
  return new Intl.DateTimeFormat("ru-RU", {
    ...(includeDate ? { day: "numeric", month: "long" } : {}),
    hour: "2-digit",
    minute: "2-digit",
    timeZone: OWNER_TIME_ZONE,
  }).format(new Date(instant));
}

export function addMinutes(instant: string, minutes: number): string {
  return new Date(new Date(instant).getTime() + minutes * 60_000).toISOString();
}

export function shiftMonth(month: string, amount: number): string {
  const [year, monthNumber] = month.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, monthNumber - 1 + amount, 1));
  return shifted.toISOString().slice(0, 7);
}

export function monthCells(month: string): Array<string | undefined> {
  const [year, monthNumber] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, monthNumber - 1, 1));
  const leading = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const cells: Array<string | undefined> = Array.from({ length: leading }, () => undefined);
  for (let day = 1; day <= days; day += 1) {
    cells.push(`${month}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) {
    cells.push(undefined);
  }
  return cells;
}

export function monthTitle(month: string): string {
  const title = new Intl.DateTimeFormat("ru-RU", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T12:00:00Z`));
  return title.charAt(0).toUpperCase() + title.slice(1);
}

export function isWeekend(date: string): boolean {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

export function isBookableDate(date: string): boolean {
  return date >= CURRENT_DATE && date <= WINDOW_END && !isWeekend(date);
}

const slotsByDate: Record<string, string[]> = {
  "2026-12-18": ["12:00", "12:15", "14:15", "15:00", "17:00"],
  "2026-12-21": ["09:00", "09:30", "10:00", "11:30", "14:00", "16:30"],
  "2026-12-22": ["09:15", "10:30", "12:00", "13:45", "15:30", "17:00"],
  "2026-12-23": ["09:00", "10:00", "11:00", "12:30", "16:00"],
  "2026-12-24": [],
  "2026-12-25": ["09:30", "11:15", "13:00", "14:45", "16:30"],
};

export function availableStarts(date: string, durationMinutes: number): string[] {
  if (!isBookableDate(date)) {
    return [];
  }
  const times = slotsByDate[date] ?? ["09:00", "10:30", "13:00", "15:30"];
  return times
    .filter((time) => !(durationMinutes >= 90 && time === "17:00"))
    .map((time) => `${date}T${time}:00+03:00`);
}
