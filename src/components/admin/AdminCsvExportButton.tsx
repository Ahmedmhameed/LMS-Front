import { useState } from "react";
import { Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import { fetchApiDownload } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";

type ExportResource = "users" | "activity-log" | "analytics";

export function AdminCsvExportButton({ resource, filters }: {
  resource: ExportResource;
  filters: URLSearchParams;
}) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function download() {
    if (!token || pending) return;
    setFailed(false);
    setPending(true);
    try {
      const query = filters.toString();
      const response = await fetchApiDownload(`/admin/${resource}/export${query ? `?${query}` : ""}`, token);
      if (!response.ok) throw new Error("CSV export failed");

      const filename = response.headers.get("Content-Disposition")?.match(/filename="?([\w.-]+\.csv)"?/i)?.[1];
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = filename ?? `${resource}.csv`;
      try {
        link.click();
      } finally {
        window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
      }
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <Button variant="outline" size="sm" disabled={!token} isLoading={pending} onClick={() => void download()}>
        {!pending && <Download className="size-4" aria-hidden="true" />}
        {t("admin.exportCsv")}
      </Button>
      {failed && <p role="alert" className="mt-1 text-xs text-danger-600 dark:text-danger-400">{t("admin.exportCsvFailed")}</p>}
    </div>
  );
}
