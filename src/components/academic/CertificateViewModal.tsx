import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import React, { useState } from "react";
import { fetchApiDownload } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";
import type { Certificate } from "../../types";

interface CertificateViewModalProps {
  certificate: Certificate;
  isOpen: boolean;
  onClose: () => void;
}

export const CertificateViewModal: React.FC<CertificateViewModalProps> = ({
  certificate,
  isOpen,
  onClose,
}) => {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-900/40 via-amber-800/20 to-slate-900 p-6 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-amber-300">
                {t("ui.officialCourseCertificate")}
              </h3>
              <p className="text-xs text-slate-400">
                {t("ui.verifiedAcademicAchievement")}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Certificate Card Content */}
        <div className="p-8 text-center space-y-6 relative overflow-hidden">
          <div className="border border-amber-500/20 bg-slate-950/60 p-8 rounded-xl space-y-4">
            <span className="text-xs font-semibold tracking-widest text-amber-400 uppercase">
              {t("ui.lmsAiAcademicNetwork")}
            </span>
            <h4 className="text-2xl font-serif text-slate-100 font-bold">
              {t("ui.certificateOfCompletion")}
            </h4>
            <p className="text-sm text-slate-400">{t("ui.thisIsToCertifyThat")}</p>
            <p className="text-xl font-bold text-amber-300 underline decoration-amber-500/40 underline-offset-8">
              {certificate.student_name}
            </p>
            <p className="text-sm text-slate-400">
              {t("ui.hasSuccessfullyCompletedTheCourseRequirementsFor")}
            </p>
            <p className="text-lg font-semibold text-slate-200">
              {certificate.course_name}
            </p>

            <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
              <div>
                <span className="block font-medium text-slate-500">
                  {t("ui.issuedOn")}
                </span>
                <span>
                  {formatDate(new Date(certificate.issued_at))}
                </span>
              </div>
              <div>
                <span className="block font-medium text-slate-500">
                  {t("ui.certificateNo")}
                </span>
                <span className="font-mono text-amber-400/90">
                  {certificate.certificate_number}
                </span>
              </div>
              <div>
                <span className="block font-medium text-slate-500">{t("ui.status")}</span>
                <span
                  className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                    certificate.status === "active"
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : "bg-red-500/20 text-red-400 border border-red-500/30"
                  }`}
                >
                  {certificate.status}
                </span>
              </div>
            </div>
          </div>

          {downloadError && <p role="alert" className="text-sm text-red-400">{t("certificates.downloadError")}</p>}
          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              disabled={!token || certificate.status !== "active"}
              isLoading={downloading}
              onClick={() => void downloadCertificate()}
            >
              {t("ui.downloadPdfCertificate")}
            </Button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-xl transition-colors"
            >
              {t("ui.close")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
