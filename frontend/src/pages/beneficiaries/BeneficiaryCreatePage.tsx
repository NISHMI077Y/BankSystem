import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { BeneficiaryForm } from "@/components/beneficiaries/BeneficiaryForm";
import { PageHeader } from "@/components/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createBeneficiary } from "@/services/beneficiary.service";

/** Add beneficiary — /beneficiaries/new */
export default function BeneficiaryCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleCreate(values: {
    name: string;
    accountNumber: string;
    scope: "internal" | "external";
    bankName: string;
  }) {
    setSubmitError(null);
    try {
      const created = await createBeneficiary({
        name: values.name,
        accountNumber: values.accountNumber,
        scope: values.scope,
        bankName: values.bankName,
      });
      void queryClient.invalidateQueries({ queryKey: ["beneficiaries"] });
      navigate(`/beneficiaries/${created.id}`);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title="Add beneficiary"
        description="Save a fictional payee for simulated transfers."
        back={{ to: "/beneficiaries", label: "Beneficiaries" }}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Beneficiary details</CardTitle>
          <CardDescription>
            New payees start as <strong>pending verification</strong> — the
            whole flow is simulated and stays in your browser.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitError && (
            <p
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {submitError}
            </p>
          )}
          <BeneficiaryForm
            mode="create"
            submitLabel="Add beneficiary"
            onSubmit={handleCreate}
            onCancel={() => navigate("/beneficiaries")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
