import * as React from "react";
import { cn } from "@/lib/utils";

export interface OtpInputProps {
  /** Number of digit boxes (default 6). */
  length?: number;
  /** Controlled value — digits only, e.g. "123456". */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Renders the error state on every box. */
  invalid?: boolean;
  id?: string;
  name?: string;
  ariaLabel?: string;
  onBlur?: React.FocusEventHandler<HTMLDivElement>;
  className?: string;
}

const digitsOnly = (input: string) => input.replace(/\D/g, "");

/**
 * Reusable OTP input group:
 * - auto-advances focus on typing
 * - backspace clears / moves back
 * - pastes a full code into the boxes
 */
export function OtpInput({
  length = 6,
  value,
  onChange,
  disabled = false,
  autoFocus = false,
  invalid = false,
  id,
  name,
  ariaLabel = "Verification code",
  onBlur,
  className,
}: OtpInputProps) {
  const inputsRef = React.useRef<Array<HTMLInputElement | null>>([]);

  const digits = React.useMemo(
    () => Array.from({ length }, (_, i) => value[i] ?? ""),
    [value, length],
  );

  const focusInput = React.useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, length - 1));
      const input = inputsRef.current[clamped];
      input?.focus();
      input?.select();
    },
    [length],
  );

  const handleChange = (index: number, raw: string) => {
    const clean = digitsOnly(raw);
    const next = [...digits];

    if (clean.length === 0) {
      next[index] = "";
      onChange(next.join(""));
      return;
    }

    if (clean.length > 1) {
      // Autofill / multi-digit entry: fill consecutive boxes from this index.
      let filled = 0;
      while (filled < clean.length && index + filled < length) {
        next[index + filled] = clean[filled];
        filled += 1;
      }
      onChange(next.join(""));
      focusInput(Math.min(index + filled - 1, length - 1));
      return;
    }

    next[index] = clean;
    onChange(next.join(""));
    if (index < length - 1) {
      focusInput(index + 1);
    }
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        onChange(next.join(""));
        if (index > 0) focusInput(index - 1);
      } else if (index > 0) {
        next[index - 1] = "";
        onChange(next.join(""));
        focusInput(index - 1);
      }
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusInput(index - 1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusInput(index + 1);
    }
  };

  const handlePaste = (
    index: number,
    event: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();
    const pasted = digitsOnly(event.clipboardData.getData("text"));
    if (!pasted) return;

    // A complete code always fills from the first box.
    const start = pasted.length >= length ? 0 : index;
    const next = [...digits];
    let filled = 0;
    while (filled < pasted.length && start + filled < length) {
      next[start + filled] = pasted[filled];
      filled += 1;
    }
    onChange(next.join(""));
    focusInput(Math.min(start + filled - 1, length - 1));
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      onBlur={onBlur}
      className={cn("flex items-center gap-2", className)}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputsRef.current[index] = element;
          }}
          id={index === 0 ? id : undefined}
          name={index === 0 ? name : undefined}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digit}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={`${ariaLabel} digit ${index + 1}`}
          aria-invalid={invalid || undefined}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onFocus={(event) => event.currentTarget.select()}
          onPaste={(event) => handlePaste(index, event)}
          className={cn(
            "h-12 min-w-0 flex-1 rounded-md border bg-card text-center text-lg font-semibold text-foreground shadow-xs transition-[color,border-color,box-shadow] outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60",
            invalid
              ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20"
              : "border-input",
          )}
        />
      ))}
    </div>
  );
}
