/** Shared types for the informational banking assistant module. */

export type AssistantRole = "customer" | "assistant";

export type AssistantIntent =
  | "greeting"
  | "balance"
  | "monthly-spending"
  | "highest-category"
  | "monthly-summary"
  | "savings"
  | "transaction-refusal"
  | "fallback";

/** One entry in the customer/AI conversation transcript. */
export interface AssistantMessage {
  id: string;
  role: AssistantRole;
  content: string;
}

/**
 * Transport-neutral request shape. A future Spring Boot adapter can use the
 * same fields without changing the chat UI.
 */
export interface AssistantRequest {
  conversationId: string;
  message: string;
}

/** Transport-neutral response shape; the mock service returns rule-based text. */
export interface AssistantResponse {
  message: string;
  intent: AssistantIntent;
}
