import { useReducer, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { FormEvent, ReactNode } from "react";
import {
  ApiError,
  type Format,
  type OwnerInvitation,
  type PublicInvitation,
} from "../../api/client";
import {
  useCreateInvitation,
  useInvitation,
  useInvitations,
  usePublicInvitation,
} from "../../api/query";
import { Button } from "@/components/ui/button";
import { BookingWizard } from "../booking/wizard";
import { CopyInvitationLink } from "./copy-link";
import { initialInvitationFormState, invitationFormReducer, toCreateInvitationInput } from "./form";
import { fieldErrorMessage, fieldErrorsForPrefix, invitationErrorMessage } from "./validation";

function formatLabel(format: Format): string {
  return format === "offline" ? "Офлайн" : "Онлайн";
}

function formatList(formats: Format[]): string {
  return formats.map(formatLabel).join(", ");
}

function durationsLabel(durations: number[]): string {
  return durations.map((duration) => `${duration} мин`).join(", ");
}

function StatusBadge({ status }: { status: OwnerInvitation["status"] }) {
  const active = status === "active";
  return (
    <span
      className={
        active
          ? "rounded-full bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground"
          : "rounded-full bg-muted px-2 py-1 text-xs font-medium text-muted-foreground"
      }
    >
      {active ? "Активно" : "Отозвано"}
    </span>
  );
}

function LoadingState({ children }: { children: ReactNode }) {
  return <output className="block text-muted-foreground">{children}</output>;
}

function RetryState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="space-y-3 rounded-xl border border-destructive/30 p-4">
      <p className="text-destructive">{message}</p>
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        Повторить
      </Button>
    </div>
  );
}

export function InvitationsPage() {
  const query = useInvitations();
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-3xl font-semibold">Приглашения</h1>
        <Button asChild>
          <Link to="/owner/invitations/new">Создать приглашение</Link>
        </Button>
      </div>
      {query.isPending ? (
        <LoadingState>Загрузка приглашений…</LoadingState>
      ) : query.isError ? (
        <RetryState
          message="Не удалось загрузить приглашения."
          onRetry={() => void query.refetch()}
        />
      ) : query.data.invitations.length === 0 ? (
        <p className="text-muted-foreground">Приглашений пока нет.</p>
      ) : (
        <ul className="space-y-4">
          {query.data.invitations.map((invitation) => (
            <li
              key={invitation.id}
              className="space-y-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  className="font-medium underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  to={`/owner/invitations/${invitation.id}`}
                >
                  {invitation.name}
                </Link>
                <StatusBadge status={invitation.status} />
              </div>
              <p className="text-sm text-muted-foreground">
                {formatList(invitation.formats)} · {durationsLabel(invitation.durationsMinutes)}
              </p>
              {invitation.status === "active" ? (
                <CopyInvitationLink
                  publicPath={invitation.publicPath}
                  label={`Скопировать ссылку для «${invitation.name}»`}
                />
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function InvitationDetailPage() {
  const { id = "" } = useParams();
  const query = useInvitation(id);
  const notFound = query.error instanceof ApiError && query.error.status === 404;

  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <Link
          className="text-sm underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          to="/owner/invitations"
        >
          ← К приглашениям
        </Link>
        <h1 className="text-3xl font-semibold">Приглашение</h1>
      </div>
      {query.isPending ? (
        <LoadingState>Загрузка приглашения…</LoadingState>
      ) : query.isError ? (
        notFound ? (
          <p className="text-muted-foreground">Приглашение не найдено.</p>
        ) : (
          <RetryState
            message="Не удалось загрузить приглашение."
            onRetry={() => void query.refetch()}
          />
        )
      ) : (
        <InvitationDetails invitation={query.data} />
      )}
    </section>
  );
}

function InvitationDetails({ invitation }: { invitation: OwnerInvitation }) {
  return (
    <article className="space-y-6 rounded-xl border border-border bg-card p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{invitation.name}</h2>
        <StatusBadge status={invitation.status} />
      </header>
      {invitation.description ? (
        <section className="space-y-1">
          <h3 className="text-sm font-medium text-muted-foreground">Описание для желающих</h3>
          <p className="whitespace-pre-line">{invitation.description}</p>
        </section>
      ) : null}
      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-medium text-muted-foreground">Длительности</dt>
          <dd>{durationsLabel(invitation.durationsMinutes)}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-muted-foreground">Форматы встречи</dt>
          <dd>{formatList(invitation.formats)}</dd>
        </div>
        {invitation.defaultOfflineLocation ? (
          <div>
            <dt className="text-sm font-medium text-muted-foreground">Место по умолчанию</dt>
            <dd>{invitation.defaultOfflineLocation}</dd>
          </div>
        ) : null}
        {invitation.ownerPhone ? (
          <div>
            <dt className="text-sm font-medium text-muted-foreground">Телефон владельца</dt>
            <dd>{invitation.ownerPhone}</dd>
          </div>
        ) : null}
      </dl>
      {invitation.status === "active" ? (
        <section className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">Публичная ссылка</h3>
          <CopyInvitationLink publicPath={invitation.publicPath} />
        </section>
      ) : (
        <p className="text-muted-foreground">
          Приглашение отозвано: желающие не могут открыть его по ссылке.
        </p>
      )}
    </article>
  );
}

function DurationRow({
  index,
  value,
  error,
  onChange,
  onRemove,
}: {
  index: number;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onRemove: () => void;
}) {
  const id = `duration-${index}`;
  const errorId = `${id}-error`;
  return (
    <li className="space-y-1">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-40 flex-1">
          <label className="block text-sm font-medium" htmlFor={id}>
            Длительность {index + 1}, минут
          </label>
          <input
            id={id}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 focus-visible:outline-2 focus-visible:outline-primary"
            type="number"
            inputMode="numeric"
            min={1}
            value={value}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={`Удалить длительность ${index + 1}`}
          onClick={onRemove}
        >
          Удалить
        </Button>
      </div>
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  );
}

export function CreateInvitationPage() {
  const [state, dispatch] = useReducer(invitationFormReducer, initialInvitationFormState);
  const mutation = useCreateInvitation();
  const navigate = useNavigate();
  const errors = mutation.error;

  const nameError = fieldErrorMessage(errors, "/name");
  const descriptionError = fieldErrorMessage(errors, "/description");
  const durationsError = fieldErrorsForPrefix(errors, "/durationsMinutes");
  const formatsError = fieldErrorsForPrefix(errors, "/formats");
  const locationError = fieldErrorMessage(errors, "/defaultOfflineLocation");
  const phoneError = fieldErrorMessage(errors, "/ownerPhone");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate(toCreateInvitationInput(state), {
      onSuccess: (created) => {
        void navigate(`/owner/invitations/${created.id}`);
      },
    });
  }

  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <Link
          className="text-sm underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          to="/owner/invitations"
        >
          ← К приглашениям
        </Link>
        <h1 className="text-3xl font-semibold">Новое приглашение</h1>
      </div>
      <form className="max-w-2xl space-y-6" noValidate onSubmit={handleSubmit}>
        <div className="space-y-1">
          <label className="block text-sm font-medium" htmlFor="invitation-name">
            Название (только для владельца)
          </label>
          <input
            id="invitation-name"
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 focus-visible:outline-2 focus-visible:outline-primary"
            type="text"
            value={state.name}
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? "invitation-name-error" : "invitation-name-hint"}
            onChange={(event) => dispatch({ type: "setName", value: event.target.value })}
          />
          <p id="invitation-name-hint" className="text-sm text-muted-foreground">
            Одна строка, до 100 символов. Желающие это название не видят.
          </p>
          {nameError ? (
            <p id="invitation-name-error" className="text-sm text-destructive">
              {nameError}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium" htmlFor="invitation-description">
            Описание для желающих (необязательно)
          </label>
          <textarea
            id="invitation-description"
            className="mt-1 min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 focus-visible:outline-2 focus-visible:outline-primary"
            value={state.description}
            aria-invalid={descriptionError ? true : undefined}
            aria-describedby={
              descriptionError ? "invitation-description-error" : "invitation-description-hint"
            }
            onChange={(event) => dispatch({ type: "setDescription", value: event.target.value })}
          />
          <p id="invitation-description-hint" className="text-sm text-muted-foreground">
            До 250 символов. Будет видно на публичной странице приглашения.
          </p>
          {descriptionError ? (
            <p id="invitation-description-error" className="text-sm text-destructive">
              {descriptionError}
            </p>
          ) : null}
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Длительности встречи</legend>
          <p className="text-sm text-muted-foreground">
            Добавьте одну или несколько длительностей в минутах.
          </p>
          {durationsError ? <p className="text-sm text-destructive">{durationsError}</p> : null}
          <ul className="space-y-3">
            {state.durations.map((duration, index) => (
              <DurationRow
                key={index}
                index={index}
                value={duration}
                error={fieldErrorMessage(errors, `/durationsMinutes/${index}`)}
                onChange={(value) => dispatch({ type: "setDuration", index, value })}
                onRemove={() => dispatch({ type: "removeDuration", index })}
              />
            ))}
          </ul>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => dispatch({ type: "addDuration" })}
          >
            Добавить длительность
          </Button>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Форматы встречи</legend>
          <p className="text-sm text-muted-foreground">Выберите один или оба формата.</p>
          {formatsError ? (
            <p id="formats-error" className="text-sm text-destructive">
              {formatsError}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={state.offline}
                aria-invalid={formatsError ? true : undefined}
                aria-describedby={formatsError ? "formats-error" : undefined}
                onChange={(event) =>
                  dispatch({ type: "setOffline", checked: event.target.checked })
                }
              />
              Офлайн
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={state.online}
                aria-invalid={formatsError ? true : undefined}
                aria-describedby={formatsError ? "formats-error" : undefined}
                onChange={(event) => dispatch({ type: "setOnline", checked: event.target.checked })}
              />
              Онлайн
            </label>
          </div>
        </fieldset>

        {state.offline ? (
          <div className="space-y-1">
            <label className="block text-sm font-medium" htmlFor="invitation-location">
              Место по умолчанию (необязательно)
            </label>
            <input
              id="invitation-location"
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 focus-visible:outline-2 focus-visible:outline-primary"
              type="text"
              value={state.defaultOfflineLocation}
              aria-invalid={locationError ? true : undefined}
              aria-describedby={
                locationError ? "invitation-location-error" : "invitation-location-hint"
              }
              onChange={(event) =>
                dispatch({ type: "setDefaultOfflineLocation", value: event.target.value })
              }
            />
            <p id="invitation-location-hint" className="text-sm text-muted-foreground">
              Желающий сможет изменить это место при записи.
            </p>
            {locationError ? (
              <p id="invitation-location-error" className="text-sm text-destructive">
                {locationError}
              </p>
            ) : null}
          </div>
        ) : null}

        {state.online ? (
          <div className="space-y-1">
            <label className="block text-sm font-medium" htmlFor="invitation-owner-phone">
              Телефон владельца
            </label>
            <input
              id="invitation-owner-phone"
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 focus-visible:outline-2 focus-visible:outline-primary"
              type="tel"
              value={state.ownerPhone}
              aria-invalid={phoneError ? true : undefined}
              aria-describedby={
                phoneError ? "invitation-owner-phone-error" : "invitation-owner-phone-hint"
              }
              onChange={(event) => dispatch({ type: "setOwnerPhone", value: event.target.value })}
            />
            <p id="invitation-owner-phone-hint" className="text-sm text-muted-foreground">
              Только международный формат, например +79991234567.
            </p>
            {phoneError ? (
              <p id="invitation-owner-phone-error" className="text-sm text-destructive">
                {phoneError}
              </p>
            ) : null}
          </div>
        ) : null}

        {mutation.isError ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/30 p-3 text-sm text-destructive"
          >
            {invitationErrorMessage(mutation.error)}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Создаём…" : "Создать приглашение"}
          </Button>
          <Link
            className="text-sm underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            to="/owner/invitations"
          >
            Отмена
          </Link>
        </div>
      </form>
    </section>
  );
}

export function PublicInvitationPage() {
  const { token = "" } = useParams();
  const query = usePublicInvitation(token);
  const notFound = query.error instanceof ApiError && query.error.status === 404;
  const revoked = query.error instanceof ApiError && query.error.status === 410;
  // The wizard is local screen state; switching tokens leaves it closed again.
  const [wizardToken, setWizardToken] = useState<string | null>(null);

  return (
    <main
      className={`mx-auto space-y-6 p-6 sm:p-10 ${wizardToken === token ? "max-w-5xl" : "max-w-2xl"}`}
    >
      <div className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Регистратура</p>
        <h1 className="text-3xl font-semibold">Запись на встречу</h1>
      </div>
      {query.isPending ? (
        <LoadingState>Загружаем приглашение…</LoadingState>
      ) : query.isError ? (
        notFound ? (
          <div className="space-y-2 rounded-xl border border-border bg-card p-4">
            <h2 className="text-xl font-semibold">Приглашение не найдено</h2>
            <p className="text-muted-foreground">
              Ссылка не найдена. Проверьте адрес или запросите новую ссылку у владельца.
            </p>
          </div>
        ) : revoked ? (
          <div className="space-y-2 rounded-xl border border-border bg-card p-4">
            <h2 className="text-xl font-semibold">Приглашение отозвано</h2>
            <p className="text-muted-foreground">
              Владелец отозвал это приглашение. Записаться по ссылке больше нельзя.
            </p>
          </div>
        ) : (
          <RetryState
            message="Не удалось загрузить приглашение."
            onRetry={() => void query.refetch()}
          />
        )
      ) : wizardToken === token ? (
        <BookingWizard token={token} invitation={query.data} onExit={() => setWizardToken(null)} />
      ) : (
        <PublicInvitationDetails invitation={query.data} onStart={() => setWizardToken(token)} />
      )}
    </main>
  );
}

function PublicInvitationDetails({
  invitation,
  onStart,
}: {
  invitation: PublicInvitation;
  onStart: () => void;
}) {
  return (
    <article className="space-y-6 rounded-xl border border-border bg-card p-4 sm:p-6">
      {invitation.description ? (
        <p className="whitespace-pre-line text-lg">{invitation.description}</p>
      ) : null}
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Длительность встречи</h2>
        <ul className="flex flex-wrap gap-2">
          {invitation.durationsMinutes.map((duration) => (
            <li key={duration} className="rounded-full bg-secondary px-3 py-1 text-sm">
              {duration} мин
            </li>
          ))}
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Формат встречи</h2>
        <ul className="space-y-2">
          {invitation.formats.map((format) => (
            <li key={format}>
              <span className="font-medium">{formatLabel(format)}</span>
              {format === "offline" && invitation.defaultOfflineLocation ? (
                <span className="text-muted-foreground">
                  {" "}
                  · место по умолчанию: {invitation.defaultOfflineLocation}
                </span>
              ) : null}
              {format === "online" && invitation.ownerPhone ? (
                <span className="text-muted-foreground">
                  {" "}
                  · желающий звонит владельцу: {invitation.ownerPhone}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
      <Button type="button" onClick={onStart}>
        Выбрать время
      </Button>
    </article>
  );
}
