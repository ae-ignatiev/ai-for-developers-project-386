import { useId, type FormEvent } from "react";
import { cn } from "@/lib/utils";
import type { MeetingCreateInput } from "../../api/client";
import { fieldErrorMessage } from "../invitations/validation";

export type OfflineDraft = Pick<MeetingCreateInput, "title" | "wisherName" | "location"> & {
  comment: string;
};

const fields = [
  { field: "title", label: "Название встречи", required: true, multiline: false },
  { field: "wisherName", label: "Ваше имя", required: true, multiline: false },
  { field: "comment", label: "Комментарий", required: false, multiline: true },
  { field: "location", label: "Место встречи", required: true, multiline: true },
] as const;

export function OfflineMeetingDetails({
  id,
  draft,
  disabled,
  error,
  onChange,
  onSubmit,
}: {
  id: string;
  draft: OfflineDraft;
  disabled: boolean;
  error: unknown;
  onChange: (draft: OfflineDraft) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const prefix = useId();
  return (
    <form id={id} noValidate onSubmit={onSubmit}>
      <fieldset disabled={disabled} className="space-y-4">
        <legend className="mb-2 font-medium">Данные встречи</legend>
        <fieldset>
          <legend className="text-sm font-medium">Формат встречи</legend>
          <label className="mt-1 flex items-center gap-2 text-sm">
            <input type="radio" name="format" value="offline" defaultChecked />
            Офлайн
          </label>
        </fieldset>
        {fields.map(({ field, label, required, multiline }) => {
          const fieldID = `${prefix}-${field}`;
          const message = fieldErrorMessage(error, `/${field}`);
          const props = {
            id: fieldID,
            required,
            value: draft[field],
            "aria-invalid": message ? true : undefined,
            "aria-describedby": message ? `${fieldID}-error` : undefined,
            className: cn(
              "w-full rounded-md border border-input bg-background px-3 py-2 focus-visible:outline-2 focus-visible:outline-primary",
              message && "border-destructive",
            ),
          };
          return (
            <div key={field} className="space-y-1">
              <label htmlFor={fieldID} className="block text-sm font-medium">
                {label}
              </label>
              {multiline ? (
                <textarea
                  {...props}
                  rows={2}
                  onChange={(event) => onChange({ ...draft, [field]: event.target.value })}
                />
              ) : (
                <input
                  {...props}
                  type="text"
                  onChange={(event) => onChange({ ...draft, [field]: event.target.value })}
                />
              )}
              {message ? (
                <p id={`${fieldID}-error`} className="text-sm text-destructive">
                  {message}
                </p>
              ) : null}
            </div>
          );
        })}
      </fieldset>
    </form>
  );
}
