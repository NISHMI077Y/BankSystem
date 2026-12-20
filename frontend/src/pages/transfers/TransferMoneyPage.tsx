import { useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { ArrowLeftRight, Info } from "lucide-react";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SimulatedNotice } from "@/components/transfers/SimulatedNotice";
import { formatLKR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { fetchAccounts } from "@/services/accounts.service";
import {
  TRANSFER_FEES,
  TRANSFER_MAX_AMOUNT,
  TRANSFER_TYPE_DESCRIPTIONS,
  TRANSFER_TYPE_LABELS,
} from "@/mocks/transfers.mock";
import { listBeneficiariesSync } from "@/services/beneficiary.service";
import { setTransferDraft } from "@/services/transfer.service";
import type { BankAccount } from "@/types/dashboard.types";
import type { TransferFormValues, TransferType } from "@/types/transfer.types";

const TRANSFER_TYPES: TransferType[] = ["standard", "instant", "scheduled"];

function createTransferSchema(accounts: BankAccount[]) {
  return z
    .object({
      sourceAccountId: z.string().min(1, "Select a source account"),
      beneficiaryId: z.string().min(1, "Select a beneficiary"),
      amount: z
        .string()
        .min(1, "Enter a transfer amount")
        .regex(
          /^\d+(\.\d{1,2})?$/,
          "Enter a valid amount (e.g. 1500 or 1500.50)",
        )
        .refine((value) => Number(value) > 0, "Amount must be greater than 0"),
      type: z.enum(["standard", "instant", "scheduled"]),
      description: z
        .string()
        .max(200, "Description must be 200 characters or less"),
    })
    .superRefine((data, ctx) => {
      const amount = Number(data.amount);
      if (!Number.isFinite(amount) || amount <= 0) return;

      const account = accounts.find(
        (candidate) => candidate.id === data.sourceAccountId,
      );
      if (!account) return;

      if (amount > TRANSFER_MAX_AMOUNT) {
        ctx.addIssue({
          code: "custom",
          path: ["amount"],
          message: `Transfers are limited to ${formatLKR(TRANSFER_MAX_AMOUNT)} per transaction`,
        });
        return;
      }

      const fee = TRANSFER_FEES[data.type];
      if (amount + fee > account.balance) {
        ctx.addIssue({
          code: "custom",
          path: ["amount"],
          message: `Insufficient balance — available ${formatLKR(account.balance)} (including the ${formatLKR(fee)} fee)`,
        });
      }
    });
}

function FormSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading transfer form"
      className="space-y-5"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-11" />
        </div>
      ))}
      <Skeleton className="h-12" />
    </div>
  );
}

/** Transfer Money — /transfers */
export default function TransferMoneyPage() {
  const navigate = useNavigate();

  const accountsQuery = useQuery({
    queryKey: ["accounts", "list"],
    queryFn: fetchAccounts,
    retry: false,
    staleTime: 30_000,
  });

  const accounts = accountsQuery.data ?? [];

  const schema = useMemo(() => createTransferSchema(accounts), [accounts]);

  const {
    control,
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TransferFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      sourceAccountId: "",
      beneficiaryId: "",
      amount: "",
      type: "standard",
      description: "",
    },
  });

  const sourceAccountId = watch("sourceAccountId");
  const beneficiaryId = watch("beneficiaryId");
  const type = watch("type");
  const amountRaw = watch("amount");

  const selectedAccount = accounts.find(
    (account) => account.id === sourceAccountId,
  );
  const beneficiaries = listBeneficiariesSync();
  const selectedBeneficiary = beneficiaries.find(
    (beneficiary) => beneficiary.id === beneficiaryId,
  );
  const amount = Number(amountRaw);
  const fee = TRANSFER_FEES[type];
  const showTotals =
    Number.isFinite(amount) &&
    amount > 0 &&
    /^\d+(\.\d{1,2})?$/.test(amountRaw);

  function onSubmit(values: TransferFormValues) {
    if (isSubmitting) return;
    setTransferDraft({
      sourceAccountId: values.sourceAccountId,
      beneficiaryId: values.beneficiaryId,
      amount: Number(values.amount),
      type: values.type,
      description: values.description.trim(),
    });
    navigate("/transfers/review");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              Transfer Money
            </h1>
            <Badge variant="navy">Simulated</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Send funds to a saved beneficiary — this demo never moves real
            money.
          </p>
        </div>
      </div>

      <SimulatedNotice />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ------------------------------ Form ------------------------------ */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">New transfer</CardTitle>
            <CardDescription>
              All fields are validated before review
            </CardDescription>
          </CardHeader>
          <CardContent>
            {accountsQuery.isPending ? (
              <FormSkeleton />
            ) : accountsQuery.isError ? (
              <p role="alert" className="text-sm text-destructive">
                Couldn&apos;t load your accounts. Please refresh the page.
              </p>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5"
                noValidate
              >
                <FormField
                  label="From account"
                  htmlFor="source-account"
                  error={errors.sourceAccountId?.message}
                  required
                >
                  <Controller
                    control={control}
                    name="sourceAccountId"
                    render={({ field }) => (
                      <NativeSelect
                        id="source-account"
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        aria-invalid={Boolean(errors.sourceAccountId) || undefined}
                      >
                        <option value="">Select an account</option>
                        {accounts.map((account) => (
                          <option key={account.id} value={account.id}>
                            {account.name} · {account.maskedNumber} —{" "}
                            {formatLKR(account.balance)}
                          </option>
                        ))}
                      </NativeSelect>
                    )}
                  />
                </FormField>

                {selectedAccount && (
                  <p className="-mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    Available balance:{" "}
                    <span className="font-medium text-foreground tabular-nums">
                      {formatLKR(selectedAccount.balance)}
                    </span>
                  </p>
                )}

                <FormField
                  label="Beneficiary"
                  htmlFor="beneficiary"
                  error={errors.beneficiaryId?.message}
                  required
                >
                  <Controller
                    control={control}
                    name="beneficiaryId"
                    render={({ field }) => (
                      <NativeSelect
                        id="beneficiary"
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        aria-invalid={Boolean(errors.beneficiaryId) || undefined}
                      >
                        <option value="">Select a beneficiary</option>
                        {beneficiaries.map((beneficiary) => (
                          <option
                            key={beneficiary.id}
                            value={beneficiary.id}
                            disabled={!beneficiary.verified}
                          >
                            {beneficiary.name} · {beneficiary.bankName} ·{" "}
                            {beneficiary.maskedAccount}
                            {beneficiary.verified
                              ? ""
                              : " — pending verification"}
                          </option>
                        ))}
                      </NativeSelect>
                    )}
                  />
                </FormField>

                {selectedBeneficiary && (
                  <p className="-mt-2 text-xs text-muted-foreground">
                    {selectedBeneficiary.scope === "internal"
                      ? "NEXUS BANK account · internal transfer"
                      : "External bank · fictional institution"}
                  </p>
                )}

                <FormField
                  label="Amount"
                  htmlFor="amount"
                  error={errors.amount?.message}
                  hint={showTotals ? `+ ${formatLKR(fee)} fee` : undefined}
                  required
                >
                  <div className="relative">
                    <span
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground"
                      aria-hidden="true"
                    >
                      LKR
                    </span>
                    <Input
                      id="amount"
                      inputMode="decimal"
                      placeholder="0.00"
                      className="pl-14 tabular-nums"
                      aria-invalid={Boolean(errors.amount) || undefined}
                      {...register("amount")}
                    />
                  </div>
                </FormField>

                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium leading-none">
                    Transfer type
                    <span className="ml-0.5 text-destructive" aria-hidden="true">
                      *
                    </span>
                  </legend>
                  <Controller
                    control={control}
                    name="type"
                    render={({ field }) => (
                      <div className="grid gap-2 sm:grid-cols-3">
                        {TRANSFER_TYPES.map((option) => {
                          const active = field.value === option;
                          return (
                            <label
                              key={option}
                              className={cn(
                                "flex cursor-pointer gap-2.5 rounded-lg border p-3 transition-colors",
                                active
                                  ? "border-primary bg-accent"
                                  : "border-border bg-card hover:bg-muted",
                              )}
                            >
                              <input
                                type="radio"
                                value={option}
                                checked={active}
                                onChange={() => field.onChange(option)}
                                onFocus={field.onBlur}
                                className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                              />
                              <span className="min-w-0">
                                <span className="block text-sm font-medium">
                                  {TRANSFER_TYPE_LABELS[option]}
                                </span>
                                <span className="block text-xs leading-snug text-muted-foreground">
                                  {TRANSFER_TYPE_DESCRIPTIONS[option]}
                                </span>
                                <span className="mt-1 block text-xs font-medium text-foreground tabular-nums">
                                  Fee {formatLKR(TRANSFER_FEES[option])}
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  />
                </fieldset>

                <FormField
                  label="Description"
                  htmlFor="description"
                  error={errors.description?.message}
                  hint={`${watch("description").length}/200`}
                >
                  <Textarea
                    id="description"
                    placeholder="What's this transfer for? (optional)"
                    maxLength={200}
                    {...register("description")}
                  />
                </FormField>

                {/* Live totals */}
                {showTotals && (
                  <div
                    aria-live="polite"
                    className="rounded-lg border bg-background p-4 text-sm"
                  >
                    <div className="flex justify-between py-0.5">
                      <span className="text-muted-foreground">Amount</span>
                      <span className="tabular-nums">{formatLKR(amount)}</span>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <span className="text-muted-foreground">
                        Transfer fee (fictional)
                      </span>
                      <span className="tabular-nums">{formatLKR(fee)}</span>
                    </div>
                    <div className="mt-1 flex justify-between border-t border-border pt-2 font-semibold">
                      <span>Total debit</span>
                      <span className="tabular-nums">
                        {formatLKR(amount + fee)}
                      </span>
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={accountsQuery.isPending || isSubmitting}
                >
                  <ArrowLeftRight aria-hidden="true" />
                  Review transfer
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* --------------------------- Side panel --------------------------- */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Before you send</CardTitle>
              <CardDescription>Quick reference for this demo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="rounded-lg border bg-background p-3.5">
                <p className="text-xs text-muted-foreground">
                  Selected account balance
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {selectedAccount
                    ? formatLKR(selectedAccount.balance)
                    : "—"}
                </p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {selectedAccount
                    ? `${selectedAccount.name} · ${selectedAccount.maskedNumber}`
                    : "Choose an account to see its balance"}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Fee schedule (fictional)
                </p>
                <ul className="space-y-1.5">
                  {TRANSFER_TYPES.map((option) => (
                    <li
                      key={option}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-muted-foreground">
                        {TRANSFER_TYPE_LABELS[option]} ·{" "}
                        {TRANSFER_TYPE_DESCRIPTIONS[option]}
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatLKR(TRANSFER_FEES[option])}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                Demo limit: {formatLKR(TRANSFER_MAX_AMOUNT)} per transaction.
                Balances and beneficiaries are fictional.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
