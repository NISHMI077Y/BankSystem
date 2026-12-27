import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { AdminUserTable } from "@/components/admin/AdminUserTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_ROLE_LABELS } from "@/mocks/admin.mock";
import { adminService } from "@/services/admin.service";
import type { CustomerSegment } from "@/types/employee.types";
import type {
  AdminRoleId,
  AdminUserStatus,
  AdminUserType,
} from "@/types/admin.types";

type StatusFilter = "all" | AdminUserStatus;
type SegmentFilter = "all" | CustomerSegment;
type RoleFilter = "all" | AdminRoleId;

const EMPLOYEE_ROLE_OPTIONS: AdminRoleId[] = [
  "super_admin",
  "operations",
  "relationship_manager",
  "auditor",
];
const SEGMENT_OPTIONS: CustomerSegment[] = ["personal", "premium", "business"];

function DirectorySkeleton({ userType }: { userType: AdminUserType }) {
  return (
    <div aria-busy="true" aria-label={`Loading admin ${userType} directory`} className="space-y-5">
      <Skeleton className="h-12 w-72" />
      <Skeleton className="h-12" />
      <Skeleton className="h-96" />
    </div>
  );
}

/** Reusable customer/employee management directory. */
export function AdminUserDirectoryPage({ userType }: { userType: AdminUserType }) {
  const isCustomer = userType === "customer";
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [segmentFilter, setSegmentFilter] = useState<SegmentFilter>("all");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");

  const usersQuery = useQuery({
    queryKey: ["admin", "users", userType],
    queryFn: () => adminService.fetchUsers(userType),
    retry: false,
  });

  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data]);
  const filteredUsers = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch =
        needle.length === 0 ||
        [user.name, user.email, user.id, user.location, user.roleLabel, user.department ?? ""].some(
          (value) => value.toLowerCase().includes(needle),
        );
      const matchesStatus = statusFilter === "all" || user.status === statusFilter;
      const matchesSegment =
        !isCustomer || segmentFilter === "all" || user.segment === segmentFilter;
      const matchesRole = isCustomer || roleFilter === "all" || user.role === roleFilter;
      return matchesSearch && matchesStatus && matchesSegment && matchesRole;
    });
  }, [isCustomer, roleFilter, search, segmentFilter, statusFilter, users]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter !== "all" ||
    (isCustomer ? segmentFilter !== "all" : roleFilter !== "all");

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setSegmentFilter("all");
    setRoleFilter("all");
  }

  if (usersQuery.isPending) return <DirectorySkeleton userType={userType} />;
  if (usersQuery.isError) {
    return (
      <QueryErrorCard
        title={`Couldn't load ${isCustomer ? "customers" : "employees"}`}
        message={
          usersQuery.error instanceof Error
            ? usersQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void usersQuery.refetch()}
        retrying={usersQuery.isFetching}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isCustomer ? "Customer management" : "Employee management"}
        description={`Search fictional ${isCustomer ? "customers" : "employees"}, filter records, and open user details.`}
        badge={<Badge variant="warning">Simulated</Badge>}
      />

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_190px_220px]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label={`Search ${isCustomer ? "customers" : "employees"}`}
            placeholder={`Search ${isCustomer ? "customer" : "employee"} name, email, or ID`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
        <NativeSelect
          aria-label={`Filter ${isCustomer ? "customers" : "employees"} by status`}
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </NativeSelect>
        {isCustomer ? (
          <NativeSelect
            aria-label="Filter customers by segment"
            value={segmentFilter}
            onChange={(event) => setSegmentFilter(event.target.value as SegmentFilter)}
          >
            <option value="all">All segments</option>
            {SEGMENT_OPTIONS.map((segment) => (
              <option key={segment} value={segment}>
                {segment.charAt(0).toUpperCase() + segment.slice(1)}
              </option>
            ))}
          </NativeSelect>
        ) : (
          <NativeSelect
            aria-label="Filter employees by role"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value as RoleFilter)}
          >
            <option value="all">All roles</option>
            {EMPLOYEE_ROLE_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {ADMIN_ROLE_LABELS[role]}
              </option>
            ))}
          </NativeSelect>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {filteredUsers.length} of {users.length} {isCustomer ? "customers" : "employees"}
        </p>
        {hasActiveFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {filteredUsers.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={isCustomer ? Users : Search}
              title={`No ${isCustomer ? "customers" : "employees"} match`}
              description="Try a different search term or clear the filters."
              action={
                hasActiveFilters ? (
                  <Button type="button" variant="outline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <AdminUserTable users={filteredUsers} userType={userType} />
        </Card>
      )}
    </div>
  );
}
