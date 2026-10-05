
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { callApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useUrlState } from "../../hooks/useUrlState";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { DataTable, type ColumnDef } from "../../components/admin/DataTable";
import { FilterBar } from "../../components/admin/FilterBar";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { DetailDrawer } from "../../components/admin/DetailDrawer";
import { UserEditForm } from "./UserEditForm";
import { DeleteUserConfirm } from "./DeleteUserConfirm";
import { Button } from "../../components/ui/Button";
import { Plus, Pencil, Trash2, Shield, Mail, Calendar } from "lucide-react";

export function AdminUsers() {
  const { token } = useAuth();
  const { searchParams } = useUrlState();
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [deletingUser, setDeletingUser] = useState<any | null>(null);

  const queryParams = new URLSearchParams(searchParams);
  if (!queryParams.has("page")) queryParams.set("page", "1");
  // Default role filter to show all if not set, or we can leave it to the API

  const { data: res, isLoading, refetch } = useQuery({
    queryKey: ["admin", "users", queryParams.toString()],
    queryFn: () => callApi("GET", `/admin/users?${queryParams.toString()}`, { token }),
    placeholderData: (prev) => prev,
  });

  const columns: ColumnDef<any>[] = [
    {
      key: "name",
      header: "User Name",
      sortable: true,
      render: (u) => <div className="font-medium text-text">{u.name}</div>,
    },
    {
      key: "email",
      header: "Email",
      sortable: true,
      render: (u) => <div className="text-muted font-mono text-xs">{u.email}</div>,
    },
    {
      key: "roles",
      header: "Role",
      render: (u) => (
        <div className="flex flex-wrap gap-1">
          {(u.roles || []).map((r: string) => (
            <span key={r} className="text-xs px-2 py-0.5 rounded bg-surface-hover text-primary-light font-mono capitalize">
              {r}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      render: (u) => <StatusBadge status={u.status || "unverified"} />,
    },
  ];

  const filters = [
    {
      key: "role",
      label: "All Roles",
      options: [
        { label: "Students", value: "student" },
        { label: "Teachers", value: "teacher" },
        { label: "Admins", value: "admin" },
      ],
    },
    {
      key: "status",
      label: "All Statuses",
      options: [
        { label: "Active", value: "active" },
        { label: "Suspended", value: "suspended" },
        { label: "Unverified", value: "unverified" },
      ],
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4">
      <div className="flex items-center justify-between">
        <AdminPageHeader
          title="User Management"
          description="Platform user accounts, role permissions, and active status."
        />
        <Button onClick={() => setEditingUser({} as unknown)} variant="primary" size="sm" className="mt-[-2rem]">
          <Plus className="w-4 h-4 mr-2" />
          Create User
        </Button>
      </div>
      
      <FilterBar filters={filters} searchPlaceholder="Search users by name or email..." />
      
      <DataTable<any>
        data={(res?.data as any[]) || []}
        meta={res?.meta as any}
        columns={columns}
        keyField="id"
        isLoading={isLoading}
        onRowClick={setSelectedUser}
      />

      <DetailDrawer
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title="User Details"
      >
        {selectedUser && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">Profile</h3>
              <div className="bg-surface border border-border rounded-lg p-4 space-y-4">
                <div>
                  <span className="block text-xs text-muted mb-1">Full Name</span>
                  <p className="text-sm font-medium text-text">{selectedUser.name}</p>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">Email Address</span>
                  <p className="text-sm font-mono flex items-center gap-1.5 text-text">
                    <Mail className="w-3.5 h-3.5 text-muted" />
                    {selectedUser.email}
                  </p>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">Account Roles</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(selectedUser.roles || []).map((r: string) => (
                      <span key={r} className="text-xs px-2 py-0.5 rounded bg-surface-hover text-primary-light font-mono flex items-center gap-1 capitalize">
                        <Shield className="w-3 h-3" /> {r}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">Status</span>
                  <div className="flex items-center justify-between">
                    <StatusBadge status={selectedUser.status} />
                    <span className="text-xs font-mono text-muted flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {new Date(selectedUser.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4">
              <Button variant="outline" size="sm" onClick={() => setEditingUser(selectedUser)} className="w-full">
                <Pencil className="w-3.5 h-3.5 mr-2" /> Edit Profile
              </Button>
              <Button variant="danger" size="sm" onClick={() => setDeletingUser(selectedUser)} className="w-full">
                <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
              </Button>
            </div>
          </div>
        )}
      </DetailDrawer>

      {editingUser && (
        <UserEditForm
          user={editingUser}
          currentPage={parseInt(queryParams.get("page") || "1")}
          onClose={() => setEditingUser(null)}
          onSaved={() => { setEditingUser(null); refetch(); setSelectedUser(null); }}
        />
      )}

      {deletingUser && (
        <DeleteUserConfirm
          user={deletingUser}
          currentPage={parseInt(queryParams.get("page") || "1")}
          onClose={() => setDeletingUser(null)}
          onDeleted={() => { setDeletingUser(null); refetch(); setSelectedUser(null); }}
        />
      )}
    </div>
  );
}
