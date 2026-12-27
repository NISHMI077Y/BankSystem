import { Link } from "react-router-dom";
import { formatDate } from "@/lib/format";
import type { AdminUser, AdminUserType } from "@/types/admin.types";
import { AdminStatusBadge } from "./AdminBadges";

interface AdminUserTableProps {
  users: AdminUser[];
  userType: AdminUserType;
}

/** Responsive customer/employee directory with links to user details. */
export function AdminUserTable({ users, userType }: AdminUserTableProps) {
  const basePath = userType === "customer" ? "/admin/users" : "/admin/employees";

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">
                {userType === "customer" ? "Segment / accounts" : "Role / department"}
              </th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Last active</th>
              <th className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((user) => (
              <tr
                key={user.id}
                data-user-id={user.id}
                className="align-middle hover:bg-muted/30"
              >
                <td className="px-5 py-4">
                  <Link
                    to={`${basePath}/${user.id}`}
                    className="font-medium text-foreground hover:text-primary"
                  >
                    {user.name}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {user.id} · {user.email}
                  </p>
                </td>
                <td className="px-4 py-4">
                  {userType === "customer" ? (
                    <>
                      <p className="capitalize">{user.segment}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {user.accounts ?? 0} account{(user.accounts ?? 0) === 1 ? "" : "s"}
                      </p>
                    </>
                  ) : (
                    <>
                      <p>{user.roleLabel}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{user.department}</p>
                    </>
                  )}
                </td>
                <td className="px-4 py-4"><AdminStatusBadge status={user.status} /></td>
                <td className="px-4 py-4 text-xs text-muted-foreground">
                  {formatDate(user.lastActive)}
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    to={`${basePath}/${user.id}`}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    View details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 p-4 md:hidden">
        {users.map((user) => (
          <li
            key={user.id}
            data-user-id={user.id}
            className="rounded-lg border bg-card p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  to={`${basePath}/${user.id}`}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {user.name}
                </Link>
                <p className="mt-1 break-words text-xs text-muted-foreground">
                  {user.id} · {user.email}
                </p>
              </div>
              <AdminStatusBadge status={user.status} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-muted-foreground">
                  {userType === "customer" ? "Segment" : "Role"}
                </dt>
                <dd className="mt-1 capitalize">
                  {userType === "customer" ? user.segment : user.roleLabel}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last active</dt>
                <dd className="mt-1">{formatDate(user.lastActive)}</dd>
              </div>
              {userType === "customer" ? (
                <div>
                  <dt className="text-muted-foreground">Accounts</dt>
                  <dd className="mt-1">{user.accounts ?? 0}</dd>
                </div>
              ) : (
                <div>
                  <dt className="text-muted-foreground">Department</dt>
                  <dd className="mt-1">{user.department}</dd>
                </div>
              )}
            </dl>
            <Link
              to={`${basePath}/${user.id}`}
              className="mt-4 inline-block text-xs font-medium text-primary hover:underline"
            >
              View details
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
