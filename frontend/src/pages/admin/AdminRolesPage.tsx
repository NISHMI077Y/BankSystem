import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { QueryErrorCard } from "@/components/QueryErrorCard";
import { AdminRoleCard } from "@/components/admin/AdminRoleCard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { adminService } from "@/services/admin.service";
import type { AdminRoleId } from "@/types/admin.types";

function RolesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading admin roles" className="space-y-6">
      <Skeleton className="h-12 w-72" />
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-64" />)}
      </div>
    </div>
  );
}

/** Role definitions and simulated permission management — /admin/roles. */
export default function AdminRolesPage() {
  const queryClient = useQueryClient();
  const [editingRoleId, setEditingRoleId] = useState<AdminRoleId | null>(null);
  const [draftPermissions, setDraftPermissions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const rolesQuery = useQuery({
    queryKey: ["admin", "roles"],
    queryFn: () => adminService.fetchRoles(),
    retry: false,
  });

  const roleMutation = useMutation({
    mutationFn: (input: { roleId: AdminRoleId; permissions: string[] }) =>
      adminService.updateRolePermissions(input),
    onSuccess: (updated) => {
      setFeedback(`${updated.name} permissions updated by mock action.`);
      setActionError(null);
      setEditingRoleId(null);
      setDraftPermissions([]);
      void queryClient.invalidateQueries({ queryKey: ["admin", "roles"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "user"] });
      void queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] });
    },
    onError: (error) => {
      setFeedback(null);
      setActionError(error instanceof Error ? error.message : "Unable to update role permissions.");
    },
  });

  function startEditing(roleId: AdminRoleId, permissions: string[]) {
    setEditingRoleId(roleId);
    setDraftPermissions([...permissions]);
    setFeedback(null);
    setActionError(null);
  }

  function togglePermission(permission: string, checked: boolean) {
    setDraftPermissions((current) =>
      checked
        ? [...new Set([...current, permission])]
        : current.filter((item) => item !== permission),
    );
  }

  function savePermissions() {
    if (!editingRoleId) return;
    roleMutation.mutate({ roleId: editingRoleId, permissions: draftPermissions });
  }

  if (rolesQuery.isPending) return <RolesSkeleton />;
  if (rolesQuery.isError) {
    return (
      <QueryErrorCard
        title="Couldn't load admin roles"
        message={rolesQuery.error instanceof Error ? rolesQuery.error.message : "Something went wrong."}
        onRetry={() => void rolesQuery.refetch()}
        retrying={rolesQuery.isFetching}
      />
    );
  }

  const roles = rolesQuery.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role management"
        description="Review fictional roles and simulate permission changes for editable roles."
        badge={<Badge variant="warning">Simulated</Badge>}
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

      <Card className="border-brand-200 bg-brand-50/40">
        <CardContent className="flex items-start gap-3 p-4">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Role assignment is available from each employee's details page. System roles are read-only;
            editable role changes never modify real access policies.
          </p>
        </CardContent>
      </Card>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        {roles.map((role) => (
          <AdminRoleCard
            key={role.id}
            role={role}
            isEditing={editingRoleId === role.id}
            draftPermissions={draftPermissions}
            isSaving={roleMutation.isPending}
            onEdit={() => startEditing(role.id, role.permissions)}
            onCancel={() => {
              setEditingRoleId(null);
              setDraftPermissions([]);
            }}
            onTogglePermission={togglePermission}
            onSave={savePermissions}
          />
        ))}
      </div>
    </div>
  );
}
