/**
 * Reusable budget create form (RHF + Zod). Used by the new-budget page.
 * Spending is never entered here — it is derived from the analytics data.
 */

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import { ANALYTICS_MONTHS, EXPENSE_CATEGORIES } from "@/mocks/analytics.mock";
import {
  budgetFormSchema,
  type BudgetFormValues,
} from "@/services/budget.service";

const MONTHS = ANALYTICS_MONTHS.map((entry) => entry.month);
const LATEST_MONTH = MONTHS[MONTHS.length - 1];

interface BudgetFormProps {
  onSubmit: (values: BudgetFormValues) => Promise<void> | void;
  submitting?: boolean;
  submitLabel?: string;
}

export function BudgetForm({
  onSubmit,
  submitting = false,
  submitLabel = "Create budget",
}: BudgetFormProps) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: { category: "", month: LATEST_MONTH, amount: "" },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Controller
        control={control}
        name="category"
        render={({ field }) => (
          <FormField label="Spending category" htmlFor="category" required error={errors.category?.message}>
            <NativeSelect
              id="category"
              aria-invalid={!!errors.category}
              value={field.value}
              onChange={field.onChange}
            >
              <option value="" disabled>
                Select a category…
              </option>
              {EXPENSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </NativeSelect>
          </FormField>
        )}
      />

      <Controller
        control={control}
        name="month"
        render={({ field }) => (
          <FormField label="Month" htmlFor="month" required error={errors.month?.message}>
            <NativeSelect
              id="month"
              aria-invalid={!!errors.month}
              value={field.value}
              onChange={field.onChange}
            >
              {MONTHS.map((month) => (
                <option key={month} value={month}>
                  {month}
                </option>
              ))}
            </NativeSelect>
          </FormField>
        )}
      />

      <FormField
        label="Budget amount (LKR)"
        htmlFor="amount"
        required
        error={errors.amount?.message}
      >
        <Input
          id="amount"
          type="text"
          inputMode="decimal"
          placeholder="e.g. 15000"
          aria-invalid={!!errors.amount}
          {...register("amount")}
        />
      </FormField>

      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
