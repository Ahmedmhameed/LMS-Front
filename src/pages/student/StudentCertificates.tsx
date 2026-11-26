import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { callApi } from "../../api/client";
import { CertificateViewModal } from "../../components/academic/CertificateViewModal";
import { Button } from "../../components/ui/Button";
import { PageHeader } from "../../components/ui/PageHeader";
import { Panel } from "../../components/ui/Panel";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/StateViews";
import { useAuth } from "../../context/AuthContext";
import { formatDate } from "../../i18n/format";
import type { Certificate } from "../../types";

export function StudentCertificates() {
  const { t } = useTranslation();
  const { user, token } = useAuth();
  const [selected, setSelected] = useState<Certificate | null>(null);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["student-certificates", user?.id],
    enabled: Boolean(token),
    queryFn: async (): Promise<Certificate[]> => {
      const response = await callApi("GET", "/student/certificates", { token });
      if (response.error || !Array.isArray(response.data)) {
        throw new Error("Certificate list request failed");
      }
      return response.data;
    },
  });

  return (
    <>
      <PageHeader title={t("certificates.mine")} description={t("certificates.mineDescription")} />
      {isPending && <div role="status"><LoadingState message={t("certificates.loading")} /></div>}
      {isError && (
        <div role="alert">
          <ErrorState title={t("certificates.listError")} onRetry={() => void refetch()} />
        </div>
      )}
      {data?.length === 0 && <EmptyState title={t("certificates.empty")} message={t("certificates.emptyDescription")} />}
      {!!data?.length && (
        <ul className="grid gap-3">
          {data.map((certificate) => (
            <li key={certificate.id}>
              <Panel variant="bordered" className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-text"><bdi>{certificate.course_name || t("shared.notAvailable")}</bdi></h2>
                  <p className="text-sm text-muted">
                    {t("ui.issuedOn")}: {certificate.issued_at ? formatDate(new Date(certificate.issued_at)) : t("shared.notAvailable")}
                  </p>
                  <p className="text-sm text-muted">{t("ui.status")}: {t(`certificates.${certificate.status}`)}</p>
                </div>
                <Button variant="outline" onClick={() => setSelected(certificate)}>{t("certificates.open")}</Button>
              </Panel>
            </li>
          ))}
        </ul>
      )}
      {selected && <CertificateViewModal certificate={selected} isOpen onClose={() => setSelected(null)} />}
    </>
  );
}
