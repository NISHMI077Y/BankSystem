/**
 * /savings — savings goals list with progress and simulated contributions.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus, Target } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { EmptyState } from "@/components/EmptyState";
import { SavingsGoalCard } from "@/components/savings/SavingsGoalCard";
import { formatLKR } from "@/lib/format";
import {
  addContribution,
  fetchSavingsGoals,
  type ContributionValues,
} from "@/services/savings.service";

export default function SavingsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["savings-goals"],
    queryFn: fetchSavingsGoals,
    retry: false,
  });

  const goals = data ?? [];
  const completed = goals.filter((goal) => goal.currentAmount >= goal.targetAmount)
    .length;

  const contributeMutation = useMutation({
    mutationFn: (vars: { id: string; values: ContributionValues }) =>
      addContribution(vars.id, vars.values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["savings-goals"] });
    },
  });

  async function handleContribute(id: string, values: ContributionValues) {
    await contributeMutation.mutateAsync({ id, values });
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-56" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title="Savings Goals" badge={<Badge variant="navy">Simulated</Badge>} />
        <QueryErrorCard
          title="Couldn't load savings goals"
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
        title="Savings Goals"
        description="Set targets, track progress and add simulated contributions."
        badge={<Badge variant="navy">Simulated</Badge>}
        actions={
          <Button onClick={() => navigate("/savings/new")}>
            <Plus className="h-4 w-4" aria-hidden />
            New goal
          </Button>
        }
      />

      {goals.length === 0 ? (
        <Card>
          <EmptyState
            icon={Target}
            title="No savings goals yet"
            description="Create a goal to start tracking progress toward something you care about."
            action={
              <Button onClick={() => navigate("/savings/new")}>
                <Plus className="h-4 w-4" aria-hidden />
                New goal
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <Card className="bg-accent/40">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <span className="text-muted-foreground">
                {goals.length} goal{goals.length === 1 ? "" : "s"} ·{" "}
                {completed} reached
              </span>
              <span className="font-medium">
                Total saved:{" "}
                {formatLKR(
                  goals.reduce((sum, goal) => sum + goal.currentAmount, 0),
                )}
              </span>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {goals.map((goal) => (
              <SavingsGoalCard
                key={goal.id}
                goal={goal}
                onContribute={handleContribute}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
