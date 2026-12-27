import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Users } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import {
  CustomerStatusBadge,
  RiskBadge,
  VerificationStatusBadge,
} from "@/components/employee/EmployeeBadges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatLKR } from "@/lib/format";
import { fetchEmployeeCustomer } from "@/services/employee.service";

function ProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading customer profile" className="space-y-6">
      <Skeleton className="h-12 w-80" />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}

/** Customer profile — /employee/customers/:customerId. */
export default function EmployeeCustomerDetailsPage() {
  const { customerId = "" } = useParams<{ customerId: string }>();
  const customerQuery = useQuery({
    queryKey: ["employee", "customer", customerId],
    queryFn: () => fetchEmployeeCustomer(customerId),
    enabled: Boolean(customerId),
    retry: false,
  });

  if (customerQuery.isPending) return <ProfileSkeleton />;
  if (customerQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load customer profile"
        message={
          customerQuery.error instanceof Error
            ? customerQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void customerQuery.refetch()}
        retrying={customerQuery.isFetching}
      />
    );
  }

  const customer = customerQuery.data;
  if (!customer) {
    return (
      <Card>
        <CardContent>
          <EmptyState
            icon={Users}
            title="Customer not found"
            description="This fictional customer ID does not exist in the employee demo directory."
            action={
              <Button asChild>
                <Link to="/employee/customers">Back to customers</Link>
              </Button>
            }
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        back={{ to: "/employee/customers", label: "Back to customers" }}
        title={customer.name}
        description={`${customer.id} · ${customer.segment} customer · Fictional profile`}
        badge={<CustomerStatusBadge status={customer.status} />}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Customer profile details</h2>
              <Badge variant="secondary">Mock record</Badge>
            </div>
            <dl className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Email address</dt>
                <dd className="mt-1 break-words text-sm font-medium">{customer.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd className="mt-1 text-sm font-medium">{customer.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Location</dt>
                <dd className="mt-1 text-sm font-medium">{customer.location}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Occupation</dt>
                <dd className="mt-1 text-sm font-medium">{customer.occupation}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Customer since</dt>
                <dd className="mt-1 text-sm font-medium">{formatDate(customer.customerSince)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Last activity</dt>
                <dd className="mt-1 text-sm font-medium">{formatDate(customer.lastActivity)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <h2 className="text-sm font-semibold">Verification & risk</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <VerificationStatusBadge status={customer.verificationStatus} />
                <RiskBadge risk={customer.riskLevel} />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                Review the fictional verification queue for document status and mock approve/reject actions.
              </p>
              <Button asChild variant="outline" className="mt-5 w-full">
                <Link to="/employee/verifications">
                  Open verification queue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-navy-900 text-white">
            <CardContent className="p-5">
              <h2 className="text-sm font-semibold">Account summary</h2>
              <dl className="mt-4 space-y-4">
                <div>
                  <dt className="text-xs text-navy-300">Linked accounts</dt>
                  <dd className="mt-1 text-2xl font-semibold tabular-nums">{customer.accounts}</dd>
                </div>
                <div>
                  <dt className="text-xs text-navy-300">Total balance</dt>
                  <dd className="mt-1 text-lg font-semibold tabular-nums">{formatLKR(customer.totalBalance)}</dd>
                </div>
              </dl>
              <p className="mt-4 text-[11px] leading-relaxed text-navy-400">
                Fictional LKR balances for portfolio demonstration only.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
