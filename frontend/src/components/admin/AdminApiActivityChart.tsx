import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AdminApiActivityPoint } from "@/types/admin.types";

/** Mock API request/error visualization for the monitoring screen. */
export function AdminApiActivityChart({ points }: { points: AdminApiActivityPoint[] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle className="text-base">API activity</CardTitle>
          <CardDescription>Fictional requests and errors · last 6 intervals</CardDescription>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-brand-500" aria-hidden="true" />
            Requests
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-destructive" aria-hidden="true" />
            Errors
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div
          className="h-72 w-full"
          role="img"
          aria-label="Bar chart of fictional API requests and errors"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={points} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barGap={4}>
              <CartesianGrid vertical={false} stroke="#E2E8F0" strokeDasharray="3 3" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 12 }} dy={8} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 12 }} width={48} />
              <Tooltip cursor={{ fill: "rgba(59,130,246,0.06)" }} />
              <Bar dataKey="requests" name="API requests" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={16} />
              <Bar dataKey="errors" name="Errors" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <table className="sr-only">
          <caption>Fictional API activity</caption>
          <thead><tr><th>Interval</th><th>Requests</th><th>Errors</th></tr></thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.label}>
                <th scope="row">{point.label}</th>
                <td>{point.requests}</td>
                <td>{point.errors}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
