import { ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

interface SimulatedNoticeProps {
  /** warning = stronger wording used on the review step. */
  variant?: "info" | "warning";
  className?: string;
}

/**
 * Persistent, clearly worded notice that the transfer flow is simulated.
 * Appears on every screen of the module — never represent mock transfers
 * as real ones.
 */
export function SimulatedNotice({
  variant = "info",
  className,
}: SimulatedNoticeProps) {
  if (variant === "warning") {
    return (
      <Alert variant="warning" className={className}>
        <ShieldCheck aria-hidden="true" />
        <AlertTitle>Simulated transfer</AlertTitle>
        <AlertDescription>
          Confirming only records a demo transfer in this browser. No real
          funds are moved and no banking network is contacted.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert variant="info" className={cn(className)}>
      <ShieldCheck aria-hidden="true" />
      <AlertTitle>Simulated banking demo</AlertTitle>
      <AlertDescription>
        Transfers here are fictional and run entirely in your browser — they
        never touch real accounts or move real money.
      </AlertDescription>
    </Alert>
  );
}
