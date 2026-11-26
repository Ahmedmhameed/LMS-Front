import { AdminCsvExportButton } from "../../components/admin/AdminCsvExportButton";
import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { callApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useUrlState } from "../../hooks/useUrlState";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { DataTable, type ColumnDef } from "../../components/ui/DataTable";
import { FilterBar } from "../../components/ui/FilterBar";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { DetailDrawer } from "../../components/admin/DetailDrawer";
import { UserEditForm } from "./UserEditForm";
import { DeleteUserConfirm } from "./DeleteUserConfirm";
import { Button } from "../../components/ui/Button";
import { Plus, Pencil, Trash2, Shield, Mail, Calendar } from "lucide-react";

export function AdminUsers() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const { searchParams } = useUrlState();
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [deletingUser, setDeletingUser] = useState<any | null>(null);

  const queryParams = new URLSearchParams(searchParams);
  if (!queryParams.has("page")) queryParams.set("page", "1");
  const exportFilters = new URLSearchParams();
  for (const key of ["role", "status", "search"]) {
    const value = queryParams.get(key);
    if (value) exportFilters.set(key, value);
  }

  const { data: res, isLoading, refetch } = useQuery({
    queryKey: ["admin", "users", queryParams.toString()],
    queryFn: () => callApi("GET", `/admin/users?${queryParams.toString()}`, { token }),
    placeholderData: (prev) => prev,
  });

  const columns: ColumnDef<any>[] = [
    {
      key: "name",
      header: t("ui.userName"),
      sortable: true,
      render: (u) => <div className="font-medium text-text">{u.name}</div>,
    },
    {
      key: "email",
      header: t("ui.email"),
      sortable: true,
      render: (u) => <div className="text-muted font-mono text-xs">{u.email}</div>,
    },
    {
      key: "roles",
      header: t("ui.role2"),
      render: (u) => (
        <div className="flex flex-wrap gap-1">
          {(u.roles || []).map((r: string) => (
            <span key={t(`roles.${r}`, { defaultValue: r })} className="text-xs px-2 py-0.5 rounded bg-surface-hover text-primary-light font-mono capitalize">
              {t(`roles.${r}`, { defaultValue: r })}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "status",
      header: t("ui.status"),
      sortable: true,
      render: (u) => <StatusBadge status={u.status || "unverified"} />,
    },
  ];

  const filters = [
    {
      key: "role",
      label: t("ui.allRoles"),
      options: [
        { label: t("ui.students"), value: "student" },
        { label: t("ui.teachers"), value: "teacher" },
        { label: t("ui.admins"), value: "admin" },
      ],
    },
    {
      key: "status",
      label: t("ui.allStatuses"),
      options: [
        { label: t("admin.verified"), value: "verified" },
        { label: t("ui.unverified"), value: "unverified" },
      ],
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AdminPageHeader
          title={t("ui.userManagement")}
          description={t("ui.platformUserAccountsRolePermissionsAndActive")}
        />
        <div className="flex flex-wrap items-center gap-2">
          <AdminCsvExportButton resource="users" filters={exportFilters} />
          <Button onClick={() => setEditingUser({} as unknown)} variant="primary" size="sm">
            <Plus className="w-4 h-4 me-2" />
            {t("ui.createUser")}
          </Button>
        </div>
      </div>
      
      <FilterBar filters={filters} searchPlaceholder={t("ui.searchUsersByNameOrEmail")} searchMaxLength={100} />
      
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
        title={t("ui.userDetails")}
      >
        {selectedUser && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-muted uppercase tracking-wider mb-2">{t("ui.profile")}</h3>
              <div className="bg-surface border border-border rounded-lg p-4 space-y-4">
                <div>
                  <span className="block text-xs text-muted mb-1">{t("ui.fullName2")}</span>
                  <p className="text-sm font-medium text-text">{selectedUser.name}</p>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">{t("ui.emailAddress2")}</span>
                  <p className="text-sm font-mono flex items-center gap-1.5 text-text">
                    <Mail className="w-3.5 h-3.5 text-muted" />
                    {selectedUser.email}
                  </p>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">{t("ui.accountRoles")}</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {(selectedUser.roles || []).map((r: string) => (
                      <span key={t(`roles.${r}`, { defaultValue: r })} className="text-xs px-2 py-0.5 rounded bg-surface-hover text-primary-light font-mono flex items-center gap-1 capitalize">
                        <Shield className="w-3 h-3" /> {t(`roles.${r}`, { defaultValue: r })}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="block text-xs text-muted mb-1">{t("ui.status")}</span>
                  <div className="flex items-center justify-between">
                    <StatusBadge status={selectedUser.status} />
                    <span className="text-xs font-mono text-muted flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {formatDate(new Date(selectedUser.created_at))}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4">
              <Button variant="outline" size="sm" onClick={() => setEditingUser(selectedUser)} className="w-full">
                <Pencil className="w-3.5 h-3.5 me-2" /> {t("ui.editProfile")}
              </Button>
              <Button variant="danger" size="sm" onClick={() => setDeletingUser(selectedUser)} className="w-full">
                <Trash2 className="w-3.5 h-3.5 me-2" /> {t("ui.delete")}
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
