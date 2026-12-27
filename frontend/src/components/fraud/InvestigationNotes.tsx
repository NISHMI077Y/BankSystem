import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/format";
import {
  fraudNoteSchema,
  type FraudNoteFormValues,
} from "@/services/fraud.service";
import type { FraudInvestigationNote } from "@/types/fraud.types";

interface InvestigationNotesProps {
  notes: FraudInvestigationNote[];
  onAddNote: (body: string) => Promise<boolean>;
  isSaving?: boolean;
}

/** Reusable investigation-note history and RHF + Zod note composer. */
export function InvestigationNotes({
  notes,
  onAddNote,
  isSaving = false,
}: InvestigationNotesProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FraudNoteFormValues>({
    resolver: zodResolver(fraudNoteSchema),
    defaultValues: { body: "" },
  });

  async function submit(values: FraudNoteFormValues) {
    if (isSaving) return;
    const added = await onAddNote(values.body);
    if (added) reset();
  }

  return (
    <div className="space-y-5">
      {notes.length === 0 ? (
        <p className="text-sm text-muted-foreground">No investigation notes yet.</p>
      ) : (
        <ol aria-label="Investigation notes" className="space-y-4">
          {notes.map((note) => (
            <li key={note.id} className="rounded-lg border bg-muted/30 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold">{note.author}</p>
                <p className="text-[11px] text-muted-foreground">
                  {formatDateTime(new Date(note.createdAt))}
                </p>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {note.body}
              </p>
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
        <label htmlFor="investigation-note" className="block text-sm font-medium">
          Add investigation note
        </label>
        <Textarea
          id="investigation-note"
          rows={3}
          maxLength={1000}
          placeholder="Record fictional investigation context…"
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? "investigation-note-error" : undefined}
          {...register("body")}
        />
        {errors.body && (
          <p id="investigation-note-error" role="alert" className="text-xs font-medium text-destructive">
            {errors.body.message}
          </p>
        )}
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Adding…" : "Add note"}
        </Button>
      </form>
    </div>
  );
}
