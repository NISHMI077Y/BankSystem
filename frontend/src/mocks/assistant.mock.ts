/**
 * Fictional assistant prompts and copy. Financial answers are calculated by
 * the assistant service from the existing dashboard/analytics mock data.
 */

export const ASSISTANT_SUGGESTED_QUESTIONS = [
  "What is my current balance?",
  "How much did I spend this month?",
  "Which category has the highest spending?",
  "Summarise my monthly expenses.",
  "How can I improve my savings?",
] as const;

export const ASSISTANT_DISCLAIMER =
  "Informational suggestions only — not guaranteed financial advice. This mock assistant cannot execute banking transactions.";
