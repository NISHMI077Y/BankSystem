import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  CustomerStatusBadge,
  VerificationStatusBadge,
} from "@/components/employee/EmployeeBadges";
import { formatDate } from "@/lib/format";
import type { EmployeeCustomer } from "@/types/employee.types";

/** Reusable fictional customer context for an investigation. */
export function FraudCustomerCard({ customer }: { customer: EmployeeCustomer }) {
  return (
    <Card data-customer-id={customer.id}>
      <CardContent className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Customer information</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Fictional employee-portal record
            </p>
          </div>
          <CustomerStatusBadge status={customer.status} />
        </div>

        <div className="mt-4">
          <p className="text-base font-semibold">{customer.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{customer.id}</p>
        </div>

        <dl className="mt-5 space-y-4 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Email</dt>
            <dd className="mt-1 break-words">{customer.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Phone</dt>
            <dd className="mt-1">{customer.phone}</dd>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-xs text-muted-foreground">Segment</dt>
              <dd className="mt-1 capitalize">{customer.segment}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Location</dt>
              <dd className="mt-1">{customer.location}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Occupation</dt>
              <dd className="mt-1">{customer.occupation}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Customer since</dt>
              <dd className="mt-1">{formatDate(customer.customerSince)}</dd>
            </div>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Verification</dt>
            <dd className="mt-2">
              <VerificationStatusBadge status={customer.verificationStatus} />
            </dd>
          </div>
        </dl>

        <Button asChild variant="outline" size="sm" className="mt-5 w-full">
          <Link to={`/employee/customers/${customer.id}`}>
            View customer profile
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
