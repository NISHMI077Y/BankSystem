import type { KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  assistantMessageSchema,
  type AssistantMessageFormValues,
} from "@/services/assistant.service";

interface AssistantComposerProps {
  onSend: (message: string) => void;
  isTyping: boolean;
}

/** RHF + Zod message input with Enter-to-send and an accessible send button. */
export function AssistantComposer({
  onSend,
  isTyping,
}: AssistantComposerProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AssistantMessageFormValues>({
    resolver: zodResolver(assistantMessageSchema),
    defaultValues: { message: "" },
  });

  function submit(values: AssistantMessageFormValues) {
    if (isTyping) return;
    onSend(values.message);
    reset();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!isTyping) void handleSubmit(submit)();
    }
  }

  return (
    <div className="border-t border-border bg-card p-4 sm:p-6">
      <form
        onSubmit={handleSubmit(submit)}
        className="space-y-2"
        noValidate
      >
        <label htmlFor="assistant-message" className="sr-only">
          Message
        </label>
        <div className="flex items-end gap-2">
          <Textarea
            id="assistant-message"
            rows={2}
            maxLength={500}
            placeholder="Ask about your balance, spending, or savings…"
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "assistant-input-error" : undefined}
            className="min-h-20 min-w-0 flex-1 resize-none"
            {...register("message")}
            onKeyDown={handleKeyDown}
          />
          <Button
            type="submit"
            disabled={isTyping}
            aria-label="Send message"
            className="h-11 shrink-0 px-4"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{isTyping ? "Sending…" : "Send"}</span>
          </Button>
        </div>
        {errors.message && (
          <p
            id="assistant-input-error"
            role="alert"
            className="text-xs font-medium text-destructive"
          >
            {errors.message.message}
          </p>
        )}
        <p className="text-[11px] text-muted-foreground">
          Enter to send · Shift + Enter for a new line · Up to 500 characters
        </p>
      </form>
    </div>
  );
}
