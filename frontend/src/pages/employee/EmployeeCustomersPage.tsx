import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { CustomerList } from "@/components/employee/CustomerList";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchEmployeeCustomers } from "@/services/employee.service";
import type { CustomerSegment, CustomerStatus } from "@/types/employee.types";

type StatusFilter = "all" | CustomerStatus;
type SegmentFilter = "all" | CustomerSegment;

function CustomersSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading employee customers" className="space-y-5">
      <Skeleton className="h-12 w-64" />
      <Skeleton className="h-12" />
      <Skeleton className="h-96" />
    </div>
  );
}

/** Customer statistics directory — /employee/customers. */
export default function EmployeeCustomersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [segmentFilter, setSegmentFilter] = useState<SegmentFilter>("all");

  const customersQuery = useQuery({
    queryKey: ["employee", "customers"],
    queryFn: fetchEmployeeCustomers,
    retry: false,
  });

  const customers = customersQuery.data ?? [];
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return customers.filter((customer) => {
      const matchesSearch =
        needle.length === 0 ||
        customer.name.toLowerCase().includes(needle) ||
        customer.email.toLowerCase().includes(needle) ||
        customer.id.toLowerCase().includes(needle) ||
        customer.location.toLowerCase().includes(needle) ||
        customer.occupation.toLowerCase().includes(needle);
      const matchesStatus =
        statusFilter === "all" || customer.status === statusFilter;
      const matchesSegment =
        segmentFilter === "all" || customer.segment === segmentFilter;
      return matchesSearch && matchesStatus && matchesSegment;
    });
  }, [customers, search, statusFilter, segmentFilter]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter !== "all" ||
    segmentFilter !== "all";

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setSegmentFilter("all");
  }

  if (customersQuery.isPending) return <CustomersSkeleton />;
  if (customersQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load customers"
        message={
          customersQuery.error instanceof Error
            ? customersQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void customersQuery.refetch()}
        retrying={customersQuery.isFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Search fictional customer profiles and filter by operational status or segment."
        badge={<Badge variant="navy">Simulated</Badge>}
      />

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_190px_190px]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Search customers"
            placeholder="Search name, email, ID, location or occupation"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
        <NativeSelect
          aria-label="Filter customers by status"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as StatusFilter)
          }
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
        </NativeSelect>
        <NativeSelect
          aria-label="Filter customers by segment"
          value={segmentFilter}
          onChange={(event) =>
            setSegmentFilter(event.target.value as SegmentFilter)
          }
        >
          <option value="all">All segments</option>
          <option value="personal">Personal</option>
          <option value="premium">Premium</option>
          <option value="business">Business</option>
        </NativeSelect>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {filtered.length} of {customers.length} customers
        </p>
        {hasActiveFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {customers.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Users}
              title="No customers yet"
              description="Fictional customer profiles will appear here."
            />
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Search}
              title="No customers match"
              description="Try a different search term or clear the filters."
              action={
                <Button type="button" variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <CustomerList customers={filtered} />
        </Card>
      )}
    </div>
  );
}
