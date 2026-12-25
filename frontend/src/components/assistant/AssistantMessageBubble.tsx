import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AssistantMessage } from "@/types/assistant.types";

interface AssistantMessageBubbleProps {
  message: AssistantMessage;
}

/** One customer or assistant entry in the conversation transcript. */
export function AssistantMessageBubble({
  message,
}: AssistantMessageBubbleProps) {
  const isCustomer = message.role === "customer";

  return (
    <li
      data-message-role={message.role}
      className={cn(
        "flex w-full items-start gap-2.5",
        isCustomer ? "justify-end" : "justify-start",
      )}
    >
      {!isCustomer && (
        <span
          className="mt-5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100"
          aria-hidden="true"
        >
          <Bot className="h-4 w-4" />
        </span>
      )}

      <div
        className={cn(
          "max-w-[85%] sm:max-w-[78%]",
          isCustomer && "flex flex-col items-end",
        )}
      >
        <p
          className={cn(
            "mb-1 px-1 text-[11px] font-medium text-muted-foreground",
            isCustomer && "text-right",
          )}
        >
          {isCustomer ? "You" : "NEXUS Assistant"}
        </p>
        <div
          aria-label={isCustomer ? "Customer message" : "Assistant message"}
          className={cn(
            "whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs",
            isCustomer
              ? "rounded-br-md bg-navy-900 text-white"
              : "rounded-bl-md border border-border bg-card text-foreground",
          )}
        >
          {message.content}
        </div>
      </div>

      {isCustomer && (
        <span
          className="mt-5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
          aria-hidden="true"
        >
          <User className="h-4 w-4" />
        </span>
      )}
    </li>
  );
}
