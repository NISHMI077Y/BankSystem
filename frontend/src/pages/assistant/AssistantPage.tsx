/**
 * /assistant — informational banking chat backed by deterministic mock data.
 *
 * The transcript is intentionally local UI state. The service abstraction can
 * later be swapped for a Spring Boot endpoint without changing this component.
 * No banking action is available from the chat.
 */

import { useId, useRef, useState } from "react";
import {
  AlertTriangle,
  Bot,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AssistantComposer } from "@/components/assistant/AssistantComposer";
import { AssistantMessageBubble } from "@/components/assistant/AssistantMessageBubble";
import { SuggestedQuestions } from "@/components/assistant/SuggestedQuestions";
import { TypingIndicator } from "@/components/assistant/TypingIndicator";
import { ASSISTANT_DISCLAIMER } from "@/mocks/assistant.mock";
import { assistantService } from "@/services/assistant.service";
import type { AssistantMessage } from "@/types/assistant.types";

interface ChatError {
  message: string;
  prompt: string;
}

function requestErrorMessage(cause: unknown): string {
  return cause instanceof Error
    ? cause.message
    : "The assistant is temporarily unavailable. Please try again.";
}

export default function AssistantPage() {
  const conversationId = useId();
  const messageSequence = useRef(0);
  const pendingRequest = useRef(false);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState<ChatError | null>(null);
  const [composerResetKey, setComposerResetKey] = useState(0);

  function nextMessage(
    role: AssistantMessage["role"],
    content: string,
  ): AssistantMessage {
    messageSequence.current += 1;
    return {
      id: `${role}-${messageSequence.current}`,
      role,
      content,
    };
  }

  async function sendPrompt(prompt: string, isRetry = false) {
    const question = prompt.trim();
    if (!question) return;
    if (pendingRequest.current) return;

    pendingRequest.current = true;
    setIsTyping(true);
    setChatError(null);

    if (!isRetry) {
      const customerMessage = nextMessage("customer", question);
      setMessages((current) => [...current, customerMessage]);
    }

    try {
      const response = await assistantService.sendMessage({
        conversationId,
        message: question,
      });
      const assistantMessage = nextMessage("assistant", response.message);
      setMessages((current) => [...current, assistantMessage]);
    } catch (cause) {
      // Keep the customer entry and the original prompt so Retry can resend it
      // without adding a duplicate customer bubble.
      setChatError({
        message: requestErrorMessage(cause),
        prompt: question,
      });
    } finally {
      pendingRequest.current = false;
      setIsTyping(false);
    }
  }

  function clearConversation() {
    if (pendingRequest.current) return;
    setMessages([]);
    setChatError(null);
    setComposerResetKey((current) => current + 1);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <PageHeader
        title="AI Banking Assistant"
        description="Ask about your fictional balance, spending, and savings. Replies use deterministic mock rules."
        badge={<Badge variant="navy">Mock assistant</Badge>}
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Card className="flex min-h-[600px] flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3 bg-navy-900 px-4 py-4 text-white sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-300 ring-1 ring-white/15"
                aria-hidden="true"
              >
                <Bot className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold sm:text-base">
                  NEXUS Assistant
                </h2>
                <p className="mt-0.5 text-xs text-navy-300">
                  Mock responses · informational only
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Clear conversation"
              title="Clear conversation"
              disabled={isTyping}
              onClick={clearConversation}
              className="h-9 shrink-0 border-white/20 bg-white/10 px-2.5 text-xs text-white hover:bg-white/20 hover:text-white sm:px-3"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Clear conversation</span>
            </Button>
          </div>

          <div className="flex min-h-[320px] flex-1 flex-col">
            <div
              aria-live="polite"
              className="max-h-[420px] min-h-[260px] flex-1 overflow-y-auto p-4 sm:p-6"
            >
              {messages.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="Start a conversation"
                  description="Ask about your simulated banking information, or choose a suggested question below."
                  className="px-2 py-10"
                />
              ) : (
                <ol
                  aria-label="Conversation history"
                  className="space-y-5"
                >
                  {messages.map((message) => (
                    <AssistantMessageBubble
                      key={message.id}
                      message={message}
                    />
                  ))}
                </ol>
              )}
              {isTyping && (
                <div className="mt-5">
                  <TypingIndicator />
                </div>
              )}
            </div>

            <SuggestedQuestions
              disabled={isTyping}
              onSelect={(question) => void sendPrompt(question)}
            />
          </div>

          {chatError && (
            <div
              role="alert"
              className="mx-4 mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive sm:mx-6"
            >
              <AlertTriangle
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium">Message not sent</p>
                <p className="mt-0.5 text-xs leading-relaxed">
                  {chatError.message}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (chatError) void sendPrompt(chatError.prompt, true);
                }}
                className="border-destructive/30 bg-card text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                Retry
              </Button>
            </div>
          )}

          <AssistantComposer
            key={composerResetKey}
            onSend={(message) => void sendPrompt(message)}
            isTyping={isTyping}
          />
        </Card>

        <aside aria-label="Assistant information" className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-5 w-5 text-brand-600"
                aria-hidden="true"
              />
              <h2 className="text-sm font-semibold">A safe, informational chat</h2>
            </div>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-muted-foreground">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                Uses fictional NEXUS BANK demo data.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                Provides suggestions, not guaranteed financial advice.
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                Cannot transfer money or change accounts.
              </li>
            </ul>
          </Card>
          <Card className="bg-navy-900 p-5 text-white">
            <p className="text-sm font-semibold">Built for the demo</p>
            <p className="mt-2 text-xs leading-relaxed text-navy-300">
              Mock responses only. No LLM API key is stored in the frontend, and
              the chat has no transaction execution capability.
            </p>
          </Card>
        </aside>
      </div>

      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        {ASSISTANT_DISCLAIMER}
      </p>
    </div>
  );
}
