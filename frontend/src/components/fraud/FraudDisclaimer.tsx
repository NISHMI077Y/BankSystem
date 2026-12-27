import { AlertTriangle } from "lucide-react";
import { FRAUD_DISCLAIMER } from "@/mocks/fraud.mock";

/** Persistent warning that demo scores are not a crime-detection system. */
export function FraudDisclaimer() {
  return (
    <aside
      aria-label="Fraud data disclaimer"
      className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning/5 px-4 py-3 text-foreground"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
      <p className="text-xs leading-relaxed">{FRAUD_DISCLAIMER}</p>
    </aside>
  );
}
