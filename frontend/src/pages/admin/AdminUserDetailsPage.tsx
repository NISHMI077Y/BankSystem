import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, Users } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { AdminStatusBadge } from "@/components/admin/AdminBadges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_ROLE_LABELS } from "@/mocks/admin.mock";
import { formatDate } from "@/lib/format";
import { adminService } from "@/services/admin.service";
import type {
  AdminRoleId,
  AdminUser,
  AdminUserStatus,
  AdminUserType,
} from "@/types/admin.types";

const EMPLOYEE_ROLE_OPTIONS: AdminRoleId[] = [
  "super_admin",
  "operations",
  "relationship_manager",
  "auditor",
];

function UserDetailsSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading admin user details" className="space-y-6">
      <Skeleton className="h-12 w-80" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );
}

/** Reusable customer/employee details with simulated administration actions. */
export function AdminUserDetailsPage({ userType }: { userType: AdminUserType }) {
  const { userId = "" } = useParams<{ userId: string }>();
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [roleDraft, setRoleDraft] = useState<AdminRoleId | null>(null);
  const isCustomer = userType === "customer";
  const listPath = isCustomer ? "/admin/users" : "/admin/employees";

  useEffect(() => {
    setRoleDraft(null);
  }, [userId, userType]);

  const userQuery = useQuery({
    queryKey: ["admin", "user", userType, userId],
    queryFn: () => adminService.fetchUser(userType, userId),
    enabled: Boolean(userId),
    retry: false,
  });

  function updateCachedUser(updated: AdminUser) {
    queryClient.setQueryData(["admin", "user", userType, updated.id], updated);
    void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "roles"] });
    void queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
  }

  const statusMutation = useMutation({
    mutationFn: (status: AdminUserStatus) =>
      adminService.updateStatus({ userType, userId, status }),
    onSuccess: (updated) => {
      setActionError(null);
      setFeedback(`${updated.name} is ${updated.status} by mock action.`);
      updateCachedUser(updated);
    },
    onError: (error) => {
      setFeedback(null);
      setActionError(error instanceof Error ? error.message : "Unable to update the user.");
    },
  });

  const roleMutation = useMutation({
    mutationFn: (role: AdminRoleId) =>
      adminService.assignRole({ userType, userId, role }),
    onSuccess: (updated) => {
      setActionError(null);
      setFeedback(`${updated.name} now has the ${updated.roleLabel} role by mock action.`);
      setRoleDraft(null);
      updateCachedUser(updated);
    },
    onError: (error) => {
      setFeedback(null);
      setActionError(error instanceof Error ? error.message : "Unable to update the role.");
    },
  });

  if (userQuery.isPending) return <UserDetailsSkeleton />;
  if (userQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load admin user details"
        message={
          userQuery.error instanceof Error
            ? userQuery.error.message
            : "Something went wrong."
        }
        onRetry={() => void userQuery.refetch()}
        retrying={userQuery.isFetching}
      />
    );
  }

  const user = userQuery.data;
  if (!user) {
    return (
      <Card>
        <CardContent>
          <EmptyState
            icon={Users}
            title="User not found"
            description="This fictional admin user ID does not exist in the demo directory."
            action={<Button asChild><Link to={listPath}>Back to directory</Link></Button>}
          />
        </CardContent>
      </Card>
    );
  }

  const currentUser: AdminUser = user;
  const selectedRole = roleDraft ?? currentUser.role;
  const actionPending = statusMutation.isPending || roleMutation.isPending;

  function handleStatusChange() {
    statusMutation.mutate(
      currentUser.status === "active" ? "inactive" : "active",
    );
  }

  function handleRoleSave() {
    if (selectedRole !== currentUser.role) roleMutation.mutate(selectedRole);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        back={{ to: listPath, label: `Back to ${isCustomer ? "customers" : "employees"}` }}
        title={user.name}
        description={`${user.id} · Fictional ${userType} · Admin demo record`}
        badge={<AdminStatusBadge status={user.status} />}
      />

      {feedback && (
        <p role="status" className="rounded-lg border border-success/30 bg-success/5 px-4 py-3 text-sm font-medium text-success">
          {feedback}
        </p>
      )}
      {actionError && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {actionError}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold">User details</h2>
              <Badge variant="secondary">Fictional record</Badge>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-900 text-sm font-semibold text-white" aria-hidden="true">
                {user.initials}
              </span>
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <dl className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              <div><dt className="text-xs text-muted-foreground">User ID</dt><dd className="mt-1 text-sm">{user.id}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Phone</dt><dd className="mt-1 text-sm">{user.phone}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Location</dt><dd className="mt-1 text-sm">{user.location}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Role</dt><dd className="mt-1 text-sm">{user.roleLabel}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Created</dt><dd className="mt-1 text-sm">{formatDate(user.createdAt)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Last active</dt><dd className="mt-1 text-sm">{formatDate(user.lastActive)}</dd></div>
              {isCustomer ? (
                <>
                  <div><dt className="text-xs text-muted-foreground">Segment</dt><dd className="mt-1 text-sm capitalize">{user.segment}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Accounts</dt><dd className="mt-1 text-sm">{user.accounts ?? 0}</dd></div>
                </>
              ) : (
                <div><dt className="text-xs text-muted-foreground">Department</dt><dd className="mt-1 text-sm">{user.department}</dd></div>
              )}
            </dl>
            <div className="mt-6 border-t pt-5">
              <h3 className="text-xs font-medium text-muted-foreground">Mock permissions</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {user.permissions.map((permission) => (
                  <Badge key={permission} variant="outline" className="font-mono text-[10px]">{permission}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardContent className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Access & status</h2>
                <AdminStatusBadge status={user.status} />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                This button only changes the in-memory demo record. It does not disable a real user.
              </p>
              <Button
                type="button"
                variant={user.status === "active" ? "destructive" : "default"}
                className="mt-5 w-full"
                disabled={actionPending}
                onClick={handleStatusChange}
              >
                {statusMutation.isPending
                  ? "Saving…"
                  : user.status === "active"
                    ? "Deactivate user"
                    : "Activate user"}
              </Button>
            </CardContent>
          </Card>

          {!isCustomer && (
            <Card>
              <CardContent className="p-5">
                <h2 className="text-sm font-semibold">Role management</h2>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Simulate an employee role assignment. No production access policy is changed.
                </p>
                <label htmlFor="employee-role" className="mt-5 block text-xs font-medium text-muted-foreground">
                  Employee role
                </label>
                <NativeSelect
                  id="employee-role"
                  aria-label="Select employee role"
                  className="mt-1"
                  value={selectedRole}
                  disabled={actionPending}
                  onChange={(event) => setRoleDraft(event.target.value as AdminRoleId)}
                >
                  {EMPLOYEE_ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>{ADMIN_ROLE_LABELS[role]}</option>
                  ))}
                </NativeSelect>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3 w-full"
                  disabled={actionPending || selectedRole === user.role}
                  onClick={handleRoleSave}
                >
                  {roleMutation.isPending ? "Saving…" : "Save mock role"}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
