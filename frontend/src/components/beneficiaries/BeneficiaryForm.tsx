import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FilterSegment } from "@/components/FilterSegment";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import {
  BANK_OPTIONS,
  beneficiaryFormSchema,
  type BeneficiaryFormValues,
} from "@/services/beneficiary.service";

const SCOPE_OPTIONS = [
  { value: "internal" as const, label: "Internal" },
  { value: "external" as const, label: "External" },
];

interface BeneficiaryFormProps {
  mode: "create" | "edit";
  defaultValues?: BeneficiaryFormValues;
  submitLabel: string;
  onSubmit: (values: BeneficiaryFormValues) => void | Promise<void>;
  onCancel?: () => void;
}

/**
 * Reusable add/edit beneficiary form (RHF + Zod). In edit mode the account
 * number is shown read-only — it is captured once at creation.
 */
export function BeneficiaryForm({
  mode,
  defaultValues,
  submitLabel,
  onSubmit,
  onCancel,
}: BeneficiaryFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BeneficiaryFormValues>({
    resolver: zodResolver(beneficiaryFormSchema(mode)),
    defaultValues: defaultValues ?? {
      name: "",
      accountNumber: "",
      scope: "internal",
      bankName: "NEXUS BANK",
    },
    mode: "onSubmit",
  });

  const scope = watch("scope");
  const accountNumber = watch("accountNumber");

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      noValidate
    >
      <FormField
        label="Full name"
        htmlFor="beneficiary-name"
        error={errors.name?.message}
        required
      >
        <Input
          id="beneficiary-name"
          placeholder="e.g. Amal Perera"
          aria-invalid={Boolean(errors.name) || undefined}
          {...register("name")}
        />
      </FormField>

      {mode === "create" ? (
        <FormField
          label="Account number"
          htmlFor="beneficiary-account"
          error={errors.accountNumber?.message}
          hint="Stored masked (•••• 1234)"
          required
        >
          <Input
            id="beneficiary-account"
            inputMode="numeric"
            placeholder="e.g. 1029384756"
            aria-invalid={Boolean(errors.accountNumber) || undefined}
            {...register("accountNumber")}
          />
        </FormField>
      ) : (
        <FormField label="Account number" htmlFor="beneficiary-account-ro">
          <Input
            id="beneficiary-account-ro"
            value={accountNumber}
            readOnly
            disabled
            className="tabular-nums"
          />
        </FormField>
      )}

      <FormField label="Bank" error={errors.bankName?.message} required>
        <FilterSegment
          ariaLabel="Beneficiary scope"
          value={scope}
          options={SCOPE_OPTIONS}
          onChange={(next) => {
            setValue("scope", next, { shouldValidate: false });
            if (next === "internal") {
              setValue("bankName", "NEXUS BANK", { shouldValidate: false });
            } else if (watch("bankName") === "NEXUS BANK") {
              setValue("bankName", "", { shouldValidate: false });
            }
          }}
        />
        {scope === "internal" ? (
          <p className="mt-2 text-sm text-muted-foreground">
            NEXUS BANK — internal transfer (instant, no extra details needed)
          </p>
        ) : (
          <div className="mt-2">
            <NativeSelect
              id="beneficiary-bank"
              aria-label="Select bank"
              aria-invalid={Boolean(errors.bankName) || undefined}
              {...register("bankName")}
            >
              <option value="">Select a bank</option>
              {BANK_OPTIONS.filter((bank) => bank !== "NEXUS BANK").map(
                (bank) => (
                  <option key={bank} value={bank}>
                    {bank}
                  </option>
                ),
              )}
            </NativeSelect>
          </div>
        )}
      </FormField>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
