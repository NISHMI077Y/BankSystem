/**
 * /budgets/new — create a monthly budget (RHF + Zod). On success, navigate
 * back to the budgets list. Spending is derived later from analytics data.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, PiggyBank } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { BudgetForm } from "@/components/budgets/BudgetForm";
import {
  createBudget,
  type BudgetFormValues,
} from "@/services/budget.service";

export default function NewBudgetPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(values: BudgetFormValues) {
    setSubmitting(true);
    setError(null);
    try {
      await createBudget(values);
      navigate("/budgets");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create the budget.",
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Link
        to="/budgets"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to budgets
      </Link>

      <PageHeader
        title="New budget"
        description="Set a monthly spending limit for a category. Spending is tracked automatically from your transactions."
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
          <BudgetForm onSubmit={handleSubmit} submitting={submitting} />
        </CardContent>
      </Card>
    </div>
  );
}
