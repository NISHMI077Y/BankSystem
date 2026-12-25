/**
 * /savings/new — create a savings goal (RHF + Zod). On success, navigate to
 * the goals list. All amounts are LKR; no real account is debited.
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, PiggyBank } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { SavingsGoalForm } from "@/components/savings/SavingsGoalForm";
import {
  createSavingsGoal,
  type SavingsGoalFormValues,
} from "@/services/savings.service";

export default function NewSavingsPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(values: SavingsGoalFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      await createSavingsGoal(values);
      navigate("/savings");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create the goal.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Link
        to="/savings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to savings goals
      </Link>

      <PageHeader
        title="New savings goal"
        description="Define a target amount and date. Add money later with simulated contributions."
        badge={
          <span className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2.5 py-0.5 text-xs font-medium text-white">
            <PiggyBank className="h-3 w-3" aria-hidden />
            Simulated
          </span>
        }
      />

      <Card>
        <CardContent className="p-6">
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive"
            >
              {error}
            </p>
          )}
          <SavingsGoalForm onSubmit={handleSubmit} submitting={submitting} />
        </CardContent>
      </Card>
    </div>
  );
}
