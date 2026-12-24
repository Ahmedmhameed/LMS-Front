import { brand } from "../../config/brand";
import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Link } from "react-router-dom";
import { fetchApiDownload } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";
import { Dialog } from "../ui/Dialog";
import type { Certificate } from "../../types";

interface CertificateViewModalProps {
  certificate: Certificate;
  isOpen: boolean;
  onClose: () => void;
}

export function CertificateViewModal({
  certificate,
  isOpen,
  onClose,
}: CertificateViewModalProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const issuedAt = certificate.issued_at ? new Date(certificate.issued_at) : null;
  const issueDate = issuedAt && Number.isFinite(issuedAt.getTime())
    ? formatDate(issuedAt)
    : t("shared.notAvailable");
  const statusLabel = certificate.status === "active" || certificate.status === "revoked"
    ? t(`certificates.${certificate.status}`)
    : t("shared.notAvailable");

  async function downloadCertificate() {
    if (!token || certificate.status !== "active") return;
    setDownloading(true);
    setDownloadError(false);
    try {
      const response = await fetchApiDownload(`/certificates/${certificate.id}/download`, token);
      if (!response.ok) throw new Error("Certificate download request failed");
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `Certificate-${certificate.certificate_number || certificate.id}.pdf`;
      document.body.append(link);
      try {
        link.click();
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
      }
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={t("ui.officialCourseCertificate", { brandName: brand.name })}
      maxWidth="2xl"
      footer={
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="outline" onClick={onClose}>{t("ui.close")}</Button>
          <Button
            disabled={!token || certificate.status !== "active"}
            isLoading={downloading}
            onClick={() => void downloadCertificate()}
          >
            {t("ui.downloadPdfCertificate")}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 rounded-xl border border-warning-500/30 bg-surface p-5 text-center sm:p-8">
        <h4 className="text-xl font-bold text-text">{t("ui.certificateOfCompletion")}</h4>
        <p className="text-sm text-muted">{t("ui.thisIsToCertifyThat")}</p>
        <p className="text-xl font-bold text-text"><bdi>{certificate.student_name || t("shared.notAvailable")}</bdi></p>
        <p className="text-sm text-muted">{t("ui.hasSuccessfullyCompletedTheCourseRequirementsFor")}</p>
        <p className="text-lg font-semibold text-text"><bdi>{certificate.course_name || t("shared.notAvailable")}</bdi></p>
        <dl className="grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted">{t("ui.issuedOn")}</dt>
            <dd>{issueDate}</dd>
          </div>
          <div>
            <dt className="text-muted">{t("ui.certificateNo")}</dt>
            <dd><bdi>{certificate.certificate_number || t("shared.notAvailable")}</bdi></dd>
          </div>
          <div>
            <dt className="text-muted">{t("ui.status")}</dt>
            <dd className={certificate.status === "revoked" ? "font-semibold text-danger" : "font-semibold text-text"}>
              {statusLabel}
            </dd>
          </div>
        </dl>
        {certificate.status === "revoked" && certificate.revocation_reason?.trim() && (
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-muted">{t("certificates.studentRevocationReason")}</p>
            <p className="break-words text-text" dir="auto">{certificate.revocation_reason}</p>
          </div>
        )}
        {certificate.certificate_number && (
          <Link
            to={`/verify/${encodeURIComponent(certificate.certificate_number)}`}
            className="inline-block rounded text-sm font-medium text-primary underline focus-visible:outline-2"
          >
            {t("certificates.openVerification")}
          </Link>
        )}
        {downloadError && <p role="alert" className="text-sm text-danger">{t("certificates.downloadError")}</p>}
      </div>
    </Dialog>
  );
}
