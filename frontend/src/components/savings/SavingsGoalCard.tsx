/**
 * Single savings goal tile: target, current, progress, a simulated
 * contribution dialog and a completion state.
 */

import { useState } from "react";
import { CheckCircle2, Plus, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { formatLKR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  contributionSchema,
  evaluateGoal,
  type ContributionValues,
} from "@/services/savings.service";
import type { SavingsGoal } from "@/types/savings.types";

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  onContribute: (
    goalId: string,
    values: ContributionValues,
  ) => Promise<void> | void;
}

const STATUS_META: Record<
  ReturnType<typeof evaluateGoal>["status"],
  { label: string; badge: "success" | "warning" | "navy"; bar: string }
> = {
  completed: { label: "Goal reached", badge: "success", bar: "bg-success" },
  almost: { label: "Almost there", badge: "warning", bar: "bg-warning" },
  "in-progress": { label: "In progress", badge: "navy", bar: "bg-brand-500" },
};

export function SavingsGoalCard({ goal, onContribute }: SavingsGoalCardProps) {
  const { percent, status } = evaluateGoal(goal);
  const meta = STATUS_META[status];
  const completed = status === "completed";
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContributionValues>({
    resolver: zodResolver(contributionSchema),
    defaultValues: { amount: "" },
  });

  async function submit(values: ContributionValues) {
    setSaving(true);
    setLocalError(null);
    try {
      await onContribute(goal.id, values);
      reset({ amount: "" });
      setOpen(false);
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : "Contribution failed",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 ring-1 ring-brand-100"
            aria-hidden="true"
          >
            <Target className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{goal.name}</p>
            <p className="text-xs text-muted-foreground">
              Target {formatLKR(goal.targetAmount)} by{" "}
              {new Date(`${goal.targetDate}T00:00:00`).toLocaleDateString(
                "en-LK",
                { year: "numeric", month: "short", day: "numeric" },
              )}
            </p>
          </div>
        </div>
        {completed ? (
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="h-3 w-3" aria-hidden /> Goal reached
          </Badge>
        ) : (
          <Badge variant={meta.badge}>{meta.label}</Badge>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-lg font-semibold tabular-nums">
            {formatLKR(goal.currentAmount)}
          </span>
          <span className="text-xs tabular-nums text-muted-foreground">
            of {formatLKR(goal.targetAmount)}
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={`${goal.name} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(percent, 100)}
          aria-valuetext={`${percent}% saved`}
          className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className={cn("h-full rounded-full transition-all", meta.bar)}
            style={{ width: `${Math.min(percent, 100)}%` }}
          />
        </div>
        <p className="text-xs tabular-nums text-muted-foreground">
          {percent}% saved · {goal.contributions.length} contribution
          {goal.contributions.length === 1 ? "" : "s"}
        </p>

        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => {
            setLocalError(null);
            setOpen(true);
          }}
          disabled={completed}
        >
          <Plus className="h-4 w-4" aria-hidden />
          {completed ? "Goal reached" : "Add contribution"}
        </Button>
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add contribution to {goal.name}</DialogTitle>
            <DialogDescription>
              Simulate a deposit (LKR). This is demo data and is not a real
              transaction.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
            <FormField
              label="Contribution amount (LKR)"
              htmlFor="contribution-amount"
              required
              error={errors.amount?.message ?? localError ?? undefined}
            >
              <Input
                id="contribution-amount"
                type="text"
                inputMode="decimal"
                placeholder="e.g. 10000"
                aria-invalid={!!errors.amount || !!localError}
                {...register("amount")}
              />
            </FormField>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Add contribution"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
