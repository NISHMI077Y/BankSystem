/**
 * /budgets — monthly budget overview + budget history.
 *
 * Spending per budget is derived from the analytics expense matrix, so the
 * "amount spent" / "remaining" figures always reconcile with the spending
 * data. Create/edit flows live on the new page and in the edit dialog.
 */

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Plus, Wallet } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { EmptyState } from "@/components/EmptyState";
import { BudgetCard } from "@/components/budgets/BudgetCard";
import { EditBudgetDialog } from "@/components/budgets/EditBudgetDialog";
import {
  evaluateBudget,
  fetchBudgets,
  updateBudget,
  type BudgetEditValues,
} from "@/services/budget.service";
import { formatLKR } from "@/lib/format";
import { monthLongLabel } from "@/lib/analytics";
import type { Budget } from "@/types/budget.types";

export default function BudgetsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Budget | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["budgets"],
    queryFn: fetchBudgets,
    retry: false,
  });

  const budgets = data ?? [];

  const { currentMonth, currentBudgets, history } = useMemo(() => {
    if (budgets.length === 0) {
      return { currentMonth: "", currentBudgets: [], history: [] as Budget[] };
    }
    const maxMonth = budgets.reduce(
      (max, item) => (item.month > max ? item.month : max),
      budgets[0].month,
    );
    const current = budgets.filter((item) => item.month === maxMonth);
    const prior = budgets
      .filter((item) => item.month !== maxMonth)
      .sort((a, b) => b.month.localeCompare(a.month));
    return { currentMonth: maxMonth, currentBudgets: current, history: prior };
  }, [budgets]);

  const summary = useMemo(() => {
    const limit = currentBudgets.reduce((sum, item) => sum + item.limit, 0);
    const spent = currentBudgets.reduce(
      (sum, item) => sum + evaluateBudget(item).spent,
      0,
    );
    const over = currentBudgets.filter(
      (item) => evaluateBudget(item).status === "over",
    ).length;
    return { limit, spent, remaining: limit - spent, over };
  }, [currentBudgets]);

  const editMutation = useMutation({
    mutationFn: (vars: { id: string; values: BudgetEditValues }) =>
      updateBudget(vars.id, vars.values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
    },
  });

  function openEdit(budget: Budget) {
    setEditing(budget);
    setEditOpen(true);
  }

  async function handleSave(id: string, values: BudgetEditValues) {
    await editMutation.mutateAsync({ id, values });
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-56" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Budget Management" badge={<Badge variant="navy">Simulated</Badge>} />
        <QueryErrorCard
          title="Couldn't load budgets"
          message={error instanceof Error ? error.message : "Please try again."}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budget Management"
        description="Set monthly category limits and track your spending against them."
        badge={<Badge variant="navy">Simulated</Badge>}
        actions={
          <Button onClick={() => navigate("/budgets/new")}>
            <Plus className="h-4 w-4" aria-hidden />
            New budget
          </Button>
        }
      />

      {budgets.length === 0 ? (
        <Card>
          <EmptyState
            icon={Wallet}
            title="No budgets yet"
            description="Create your first monthly budget to start tracking spending by category."
            action={
              <Button onClick={() => navigate("/budgets/new")}>
                <Plus className="h-4 w-4" aria-hidden />
                New budget
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <section aria-label="Current month overview" className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {monthLongLabel(currentMonth)} overview
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">Total limit</p>
                  <p className="text-xl font-semibold tabular-nums">
                    {formatLKR(summary.limit)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">Total spent</p>
                  <p className="text-xl font-semibold tabular-nums">
                    {formatLKR(summary.spent)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">Total remaining</p>
                  <p
                    className={
                      "text-xl font-semibold tabular-nums " +
                      (summary.remaining < 0 ? "text-destructive" : "")
                    }
                  >
                    {formatLKR(summary.remaining)}
                  </p>
                </CardContent>
              </Card>
            </div>

            {summary.over > 0 && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
                {summary.over} budget{summary.over === 1 ? "" : "s"} over limit
                this month.
              </p>
            )}

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {currentBudgets.map((budget) => (
                <BudgetCard key={budget.id} budget={budget} onEdit={openEdit} />
              ))}
            </div>
          </section>

          {history.length > 0 && (
            <section aria-label="Budget history" className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Budget history
              </h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {history.map((budget) => (
                  <BudgetCard key={budget.id} budget={budget} onEdit={openEdit} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <EditBudgetDialog
        budget={editing}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={handleSave}
        saving={editMutation.isPending}
      />
    </div>
  );
}
