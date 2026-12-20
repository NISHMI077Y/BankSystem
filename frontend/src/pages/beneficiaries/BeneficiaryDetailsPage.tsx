import { useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Pencil, Trash2 } from "lucide-react";
import { BeneficiaryForm } from "@/components/beneficiaries/BeneficiaryForm";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import {
  deleteBeneficiary,
  fetchBeneficiaryById,
  updateBeneficiary,
} from "@/services/beneficiary.service";

function DetailsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading beneficiary"
      className="space-y-4 max-w-2xl"
    >
      <Skeleton className="h-10 w-56" />
      <Skeleton className="h-64" />
    </div>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium">{children}</dd>
    </div>
  );
}

/** Beneficiary details + edit + delete — /beneficiaries/:beneficiaryId */
export default function BeneficiaryDetailsPage() {
  const { beneficiaryId = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [mode, setMode] = useState<"view" | "edit">("view");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const beneficiaryQuery = useQuery({
    queryKey: ["beneficiaries", "detail", beneficiaryId],
    queryFn: () => fetchBeneficiaryById(beneficiaryId),
    retry: false,
    staleTime: 0,
    enabled: Boolean(beneficiaryId),
  });

  const beneficiary = beneficiaryQuery.data;

  async function handleSave(values: {
    name: string;
    accountNumber: string;
    scope: "internal" | "external";
    bankName: string;
  }) {
    setEditError(null);
    try {
      const updated = await updateBeneficiary(beneficiaryId, {
        name: values.name,
        scope: values.scope,
        bankName: values.bankName,
      });
      if (!updated) {
        setEditError("Beneficiary not found.");
        return;
      }
      queryClient.setQueryData(
        ["beneficiaries", "detail", beneficiaryId],
        updated,
      );
      void queryClient.invalidateQueries({ queryKey: ["beneficiaries", "list"] });
      setMode("view");
    } catch (error) {
      setEditError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteBeneficiary(beneficiaryId);
      void queryClient.invalidateQueries({ queryKey: ["beneficiaries"] });
      navigate("/beneficiaries");
    } catch (error) {
      setDeleting(false);
      setDeleteOpen(false);
      setEditError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  }

  if (beneficiaryQuery.isPending) return <DetailsSkeleton />;

  if (beneficiaryQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load beneficiary"
        message={
          beneficiaryQuery.error instanceof Error
            ? beneficiaryQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void beneficiaryQuery.refetch()}
        retrying={beneficiaryQuery.isFetching}
      />
    );
  }

  if (!beneficiary) {
    return (
      <div className="max-w-2xl space-y-6">
        <PageHeader
          title="Beneficiary"
          back={{ to: "/beneficiaries", label: "Beneficiaries" }}
        />
        <Card>
          <CardContent>
            <EmptyState
              icon={AlertTriangle}
              title="Beneficiary not found"
              description="This saved payee doesn't exist in the current session. It may have been deleted."
              action={
                <Button asChild>
                  <Link to="/beneficiaries">Back to beneficiaries</Link>
                </Button>
              }
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title={mode === "edit" ? "Edit beneficiary" : beneficiary.name}
        description={
          mode === "edit"
            ? "Update the payee details — the account number cannot change."
            : `${beneficiary.bankName} · ${beneficiary.maskedAccount}`
        }
        badge={<Badge variant="navy">Simulated</Badge>}
        back={{ to: "/beneficiaries", label: "Beneficiaries" }}
        actions={
          mode === "view" ? (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  setEditError(null);
                  setMode("edit");
                }}
              >
                <Pencil aria-hidden="true" />
                Edit
              </Button>
              <Button
                variant="outline"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 aria-hidden="true" />
                Delete
              </Button>
            </>
          ) : undefined
        }
      />

      {editError && (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive"
        >
          {editError}
        </p>
      )}

      {mode === "edit" ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Edit details</CardTitle>
            <CardDescription>
              Simulated update — no real bank record is touched.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BeneficiaryForm
              mode="edit"
              defaultValues={{
                name: beneficiary.name,
                accountNumber: beneficiary.maskedAccount,
                scope: beneficiary.scope,
                bankName: beneficiary.bankName,
              }}
              submitLabel="Save changes"
              onSubmit={handleSave}
              onCancel={() => {
                setEditError(null);
                setMode("view");
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
            {!beneficiary.verified && (
              <CardDescription className="flex items-center gap-1.5 text-warning">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Pending verification — this payee can&apos;t be used in
                transfers yet (simulated).
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <dl className="divide-y divide-border">
              <DetailRow label="Full name">{beneficiary.name}</DetailRow>
              <DetailRow label="Account number">
                <span className="tabular-nums">
                  {beneficiary.maskedAccount}
                </span>
              </DetailRow>
              <DetailRow label="Bank">{beneficiary.bankName}</DetailRow>
              <DetailRow label="Scope">
                <Badge variant="secondary">
                  {beneficiary.scope === "internal" ? "Internal" : "External"}
                </Badge>
              </DetailRow>
              <DetailRow label="Status">
                <Badge
                  variant={beneficiary.verified ? "success" : "warning"}
                >
                  {beneficiary.verified ? "Verified" : "Pending"}
                </Badge>
              </DetailRow>
              <DetailRow label="Saved on">
                {formatDate(beneficiary.createdAt)}
              </DetailRow>
            </dl>
          </CardContent>
        </Card>
      )}

      {/* Delete confirmation */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {beneficiary.name}?</DialogTitle>
            <DialogDescription>
              This removes the payee from your saved beneficiaries. The action
              is simulated — no real bank instruction is ever sent.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={deleting}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={() => void handleDelete()}
            >
              {deleting ? "Deleting…" : "Delete beneficiary"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
