import { ADMIN_ACTION_LABELS } from "@/mocks/admin.mock";
import { formatDateTime } from "@/lib/format";
import type { AdminAuditLog } from "@/types/admin.types";
import { AdminSeverityBadge } from "./AdminBadges";

/** Responsive audit activity table with user, timestamp, and action type. */
export function AdminAuditLogTable({ logs }: { logs: AdminAuditLog[] }) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-medium">Activity</th>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Timestamp</th>
              <th className="px-4 py-3 font-medium">Action type</th>
              <th className="px-5 py-3 font-medium">Severity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {logs.map((log) => (
              <tr key={log.id} data-audit-id={log.id} className="align-middle hover:bg-muted/30">
                <td className="px-5 py-4">
                  <p className="font-medium">{log.activity}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{log.details}</p>
                </td>
                <td className="px-4 py-4">
                  <p>{log.user}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{log.userId}</p>
                </td>
                <td className="px-4 py-4 text-xs text-muted-foreground">
                  {formatDateTime(new Date(log.timestamp))}
                </td>
                <td className="px-4 py-4">{ADMIN_ACTION_LABELS[log.actionType]}</td>
                <td className="px-5 py-4"><AdminSeverityBadge severity={log.severity} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 p-4 md:hidden">
        {logs.map((log) => (
          <li key={log.id} data-audit-id={log.id} className="rounded-lg border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium">{log.activity}</p>
                <p className="mt-1 text-xs text-muted-foreground">{log.details}</p>
              </div>
              <AdminSeverityBadge severity={log.severity} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-muted-foreground">User</dt>
                <dd className="mt-1">{log.user}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Action type</dt>
                <dd className="mt-1">{ADMIN_ACTION_LABELS[log.actionType]}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted-foreground">Timestamp</dt>
                <dd className="mt-1">{formatDateTime(new Date(log.timestamp))}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
