import type { Dispatch, SetStateAction } from "react";

export type Variant = "A" | "B" | "C";
export type MeetingFormat = "offline" | "online";
export type InvitationStatus = "active" | "revoked";
export type Scenario = "normal" | "empty" | "validation" | "conflict" | "server" | "stale";
export type View =
  | "owner-dashboard"
  | "owner-calendar"
  | "owner-invitations"
  | "owner-invitation-new"
  | "owner-invitation-detail"
  | "owner-invitation-edit"
  | "wisher-landing"
  | "wisher-booking"
  | "wisher-confirmation"
  | "wisher-revoked";
export type BookingStage = "duration" | "day" | "time" | "details";

interface MeetingBase {
  id: string;
  invitationId: string;
  title: string;
  wisherName: string;
  comment?: string;
  start: string;
  end: string;
  durationMinutes: number;
}

export type Meeting = MeetingBase &
  (
    | { format: "offline"; location: string }
    | { format: "online"; ownerPhone: string; wisherPhone: string }
  );

export interface Invitation {
  id: string;
  status: InvitationStatus;
  revision: number;
  publicPath: string;
  name: string;
  description?: string;
  durationsMinutes: number[];
  formats: MeetingFormat[];
  defaultOfflineLocation?: string;
  ownerPhone?: string;
  createdAt: string;
}

export interface InvitationDraft {
  id?: string;
  name: string;
  description: string;
  durationsMinutes: number[];
  formats: MeetingFormat[];
  defaultOfflineLocation: string;
  ownerPhone: string;
}

export interface WisherState {
  stage: BookingStage;
  durationMinutes?: number;
  date?: string;
  start?: string;
  title: string;
  wisherName: string;
  comment: string;
  format?: MeetingFormat;
  location: string;
  wisherPhone: string;
}

export type FieldErrors = Record<string, string>;
export type BookingError = "validation" | "conflict" | "server" | "stale" | undefined;

export interface PrototypeProps {
  view: View;
  scenario: Scenario;
  meetings: Meeting[];
  invitations: Invitation[];
  selectedInvitationId: string;
  selectedDay: string;
  month: string;
  draft: InvitationDraft;
  invitationErrors: FieldErrors;
  invitationNotice?: string;
  wisher: WisherState;
  bookingErrors: FieldErrors;
  bookingError: BookingError;
  confirmation?: Meeting;
  toast?: string;
  navigate: (view: View, invitationId?: string) => void;
  setSelectedDay: (day: string) => void;
  setMonth: (month: string) => void;
  setDraft: Dispatch<SetStateAction<InvitationDraft>>;
  setWisher: Dispatch<SetStateAction<WisherState>>;
  newInvitation: () => void;
  editInvitation: (id: string) => void;
  saveInvitation: () => void;
  revokeInvitation: (id: string) => void;
  copyInvitation: (path: string) => void;
  startBooking: () => void;
  submitBooking: () => void;
  resetBooking: () => void;
}
