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
import { formatCompactLKR, formatLKR } from "@/lib/format";
import type { MonthlyFinancialPoint } from "@/types/dashboard.types";

interface TooltipRow {
  name?: string;
  value?: number;
  color?: string;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipRow[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border bg-card px-3 py-2 shadow-md">
      <p className="mb-1.5 text-xs font-semibold text-foreground">{label}</p>
      {payload.map((row) => (
        <p
          key={row.name}
          className="flex items-center gap-2 text-xs text-muted-foreground"
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: row.color }}
            aria-hidden="true"
          />
          {row.name}
          <span className="ml-auto font-medium tabular-nums text-foreground">
            {formatLKR(row.value ?? 0)}
          </span>
        </p>
      ))}
    </div>
  );
}

/** Six-month income vs expenses grouped bar chart (Recharts). */
export function IncomeExpenseChart({ data }: { data: MonthlyFinancialPoint[] }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle className="text-base">Income vs Expenses</CardTitle>
          <CardDescription>Last 6 months · simulated</CardDescription>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-brand-500" aria-hidden="true" />
            Income
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-navy-900" aria-hidden="true" />
            Expenses
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div
          className="h-72 w-full"
          role="img"
          aria-label="Bar chart comparing monthly income and expenses for the last six months"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid
                vertical={false}
                stroke="#E2E8F0"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 12 }}
                tickFormatter={formatCompactLKR}
                width={44}
              />
              <Tooltip
                cursor={{ fill: "rgba(59,130,246,0.06)" }}
                content={<ChartTooltip />}
              />
              <Bar
                dataKey="income"
                name="Income"
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
                barSize={14}
              />
              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#14213D"
                radius={[4, 4, 0, 0]}
                barSize={14}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
