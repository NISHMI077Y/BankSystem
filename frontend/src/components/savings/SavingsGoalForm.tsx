/**
 * Reusable savings-goal create form (RHF + Zod). Used by the new-goal page.
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  savingsGoalSchema,
  type SavingsGoalFormValues,
} from "@/services/savings.service";

interface SavingsGoalFormProps {
  onSubmit: (values: SavingsGoalFormValues) => Promise<void> | void;
  submitting?: boolean;
}

export function SavingsGoalForm({
  onSubmit,
  submitting = false,
}: SavingsGoalFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SavingsGoalFormValues>({
    resolver: zodResolver(savingsGoalSchema),
    defaultValues: { name: "", targetAmount: "", currentAmount: "", targetDate: "" },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField
        label="Goal name"
        htmlFor="goal-name"
        required
        error={errors.name?.message}
      >
        <Input
          id="goal-name"
          type="text"
          placeholder="e.g. Emergency fund"
          aria-invalid={!!errors.name}
          {...register("name")}
        />
      </FormField>

      <FormField
        label="Target amount (LKR)"
        htmlFor="target-amount"
        required
        error={errors.targetAmount?.message}
      >
        <Input
          id="target-amount"
          type="text"
          inputMode="decimal"
          placeholder="e.g. 600000"
          aria-invalid={!!errors.targetAmount}
          {...register("targetAmount")}
        />
      </FormField>

      <FormField
        label="Current savings (LKR)"
        htmlFor="current-amount"
        hint="Optional"
        error={errors.currentAmount?.message}
      >
        <Input
          id="current-amount"
          type="text"
          inputMode="decimal"
          placeholder="e.g. 0"
          aria-invalid={!!errors.currentAmount}
          {...register("currentAmount")}
        />
      </FormField>

      <FormField
        label="Target date"
        htmlFor="target-date"
        required
        error={errors.targetDate?.message}
      >
        <Input
          id="target-date"
          type="date"
          aria-invalid={!!errors.targetDate}
          {...register("targetDate")}
        />
      </FormField>

      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? "Creating…" : "Create goal"}
      </Button>
    </form>
  );
}
