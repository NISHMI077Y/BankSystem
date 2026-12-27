import { ShieldAlert } from "lucide-react";

/** Persistent warning that the admin portal is not a production control plane. */
export function AdminMockNotice() {
  return (
    <aside
      aria-label="Admin prototype disclaimer"
      className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning/5 px-4 py-3 text-foreground"
    >
      <ShieldAlert
        className="mt-0.5 h-4 w-4 shrink-0 text-warning"
        aria-hidden="true"
      />
      <p className="text-xs leading-relaxed">
        <strong>Simulated admin prototype.</strong> Users, roles, audit events,
        and service metrics are fictional. No production monitoring or user
        administration is connected; backend authorization is required.
      </p>
    </aside>
  );
}
