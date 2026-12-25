import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ASSISTANT_SUGGESTED_QUESTIONS } from "@/mocks/assistant.mock";

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void;
  disabled?: boolean;
}

/** Quick prompts that send a question without requiring a second click. */
export function SuggestedQuestions({
  onSelect,
  disabled = false,
}: SuggestedQuestionsProps) {
  return (
    <section
      aria-label="Suggested questions"
      className="border-t border-border/80 px-4 py-4 sm:px-6"
    >
      <div className="mb-3 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-brand-600" aria-hidden="true" />
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Suggested questions
        </h3>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {ASSISTANT_SUGGESTED_QUESTIONS.map((question) => (
          <Button
            key={question}
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => onSelect(question)}
            className="h-auto min-h-11 w-full justify-start whitespace-normal px-3 py-2.5 text-left text-xs leading-relaxed sm:text-sm"
          >
            {question}
          </Button>
        ))}
      </div>
    </section>
  );
}
