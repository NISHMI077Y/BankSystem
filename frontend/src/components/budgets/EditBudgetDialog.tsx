/**
 * Dialog to edit a budget's limit (amount). RHF + Zod, accessible dialog.
 */

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Button } from "@/components/ui/button";
import { formatLKR } from "@/lib/format";
import { monthLongLabel } from "@/lib/analytics";
import {
  budgetEditSchema,
  type BudgetEditValues,
} from "@/services/budget.service";
import type { Budget } from "@/types/budget.types";

interface EditBudgetDialogProps {
  budget: Budget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (budgetId: string, values: BudgetEditValues) => Promise<void> | void;
  saving?: boolean;
}

export function EditBudgetDialog({
  budget,
  open,
  onOpenChange,
  onSave,
  saving = false,
}: EditBudgetDialogProps) {
  const [localError, setLocalError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BudgetEditValues>({
    resolver: zodResolver(budgetEditSchema),
    defaultValues: { amount: "" },
  });

  useEffect(() => {
    if (budget && open) {
      reset({ amount: String(budget.limit) });
      setLocalError(null);
    }
  }, [budget, open, reset]);

  if (!budget) return null;

  async function submit(values: BudgetEditValues) {
    setLocalError(null);
    try {
      await onSave(budget!.id, values);
      onOpenChange(false);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : "Failed to save");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit {budget.category} budget</DialogTitle>
          <DialogDescription>
            Update the monthly limit for {monthLongLabel(budget.month)}.
            Current limit: {formatLKR(budget.limit)}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
          <FormField
            label="Budget amount (LKR)"
            htmlFor="edit-amount"
            required
            error={errors.amount?.message ?? localError ?? undefined}
          >
            <Input
              id="edit-amount"
              type="text"
              inputMode="decimal"
              aria-invalid={!!errors.amount || !!localError}
              {...register("amount")}
            />
          </FormField>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
