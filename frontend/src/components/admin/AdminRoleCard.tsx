import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import type { AdminRole } from "@/types/admin.types";

interface AdminRoleCardProps {
  role: AdminRole;
  isEditing: boolean;
  draftPermissions: string[];
  isSaving?: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onTogglePermission: (permission: string, checked: boolean) => void;
  onSave: () => void;
}

/** Reusable role summary and simulated permission editor. */
export function AdminRoleCard({
  role,
  isEditing,
  draftPermissions,
  isSaving = false,
  onEdit,
  onCancel,
  onTogglePermission,
  onSave,
}: AdminRoleCardProps) {
  const permissions = [
    "users:read",
    "users:write",
    "roles:write",
    "audit:read",
    "monitoring:read",
    "fraud:review",
    "customers:write",
    "accounts:read",
    "transactions:read",
  ];

  return (
    <Card data-role-id={role.id}>
      <CardContent className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">{role.name}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {role.userCount} fictional user{role.userCount === 1 ? "" : "s"} assigned
            </p>
          </div>
          <Badge variant={role.isSystem ? "navy" : "secondary"}>
            {role.isSystem ? "System role" : "Editable role"}
          </Badge>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{role.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {role.permissions.map((permission) => (
            <Badge key={permission} variant="outline" className="font-mono text-[10px]">
              {permission}
            </Badge>
          ))}
        </div>

        {isEditing ? (
          <div className="mt-5 space-y-4 border-t pt-5">
            <div>
              <h3 className="text-sm font-medium">Edit mock permissions</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Changes only update this in-memory demo role.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {permissions.map((permission) => {
                const id = `role-permission-${role.id}-${permission}`;
                return (
                  <label key={permission} htmlFor={id} className="flex items-center gap-2 text-xs">
                    <Checkbox
                      id={id}
                      checked={draftPermissions.includes(permission)}
                      onCheckedChange={(checked) =>
                        onTogglePermission(permission, checked === true)
                      }
                    />
                    <span className="font-mono">{permission}</span>
                  </label>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" disabled={isSaving || draftPermissions.length === 0} onClick={onSave}>
                {isSaving ? "Saving…" : "Save mock permissions"}
              </Button>
              <Button type="button" size="sm" variant="outline" disabled={isSaving} onClick={onCancel}>
                Cancel
              </Button>
            </div>
          </div>
        ) : role.isSystem ? (
          <p className="mt-5 border-t pt-4 text-xs text-muted-foreground">
            System permissions are read-only in this demo.
          </p>
        ) : (
          <Button type="button" size="sm" variant="outline" className="mt-5" onClick={onEdit}>
            Edit permissions
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
