import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import React, { useState } from "react";
import { callApi } from "../../api/client";
import type { PublicCertificateVerification } from "../../types";

export const PublicCertificateVerify: React.FC = () => {
  const { t } = useTranslation();
  const [certNumber, setCertNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PublicCertificateVerification | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certNumber.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await callApi(
        "GET",
        `/certificates/${encodeURIComponent(certNumber.trim())}/verify`,
        { skipUnauthorizedEvent: true },
      );

      if (response.data === null && !response.message) {
        setError(t("ui.networkErrorVerifyingCertificate"));
      } else if (response.error) {
        setError(response.message || t("ui.certificateVerificationFailed"));
      } else {
        setResult(response.data as PublicCertificateVerification);
      }
    } catch {
      setError(t("ui.networkErrorVerifyingCertificate"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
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
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-100">
          {t("ui.publicCertificateVerification")}
        </h2>
        <p className="text-xs text-slate-400">
          {t("ui.verifyTheAuthenticityOfALmsAi")}
        </p>
      </div>

      <form
        onSubmit={handleVerify}
        className="space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            {t("ui.certificateNumber")}
          </label>
          <input
            type="text"
            placeholder={t("ui.eGCert2026Abcd1234")}
            value={certNumber}
            onChange={(e) => setCertNumber(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-amber-500 font-mono placeholder:font-sans"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !certNumber.trim()}
          className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-slate-950 font-semibold rounded-xl text-sm transition-all"
        >
          {loading ? t("ui.verifying") : t("ui.verifyCertificate")}
        </button>
      </form>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400 text-center">
          {error}
        </div>
      )}

      {result && (
        <div
          className={`p-6 border rounded-xl space-y-3 ${
            result.is_valid
              ? "bg-emerald-950/30 border-emerald-500/40"
              : "bg-red-950/30 border-red-500/40"
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`w-3 h-3 rounded-full ${result.is_valid ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`}
            />
            <span
              className={`text-sm font-bold uppercase tracking-wider ${result.is_valid ? "text-emerald-400" : "text-red-400"}`}
            >
              {result.is_valid
                ? t("ui.validCertificate")
                : t("ui.revokedInvalidCertificate")}
            </span>
          </div>

          <div className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
            <div>
              <span className="text-slate-500 block">{t("ui.certificateNo2")}</span>
              <span className="font-mono text-amber-300 font-semibold">
                {result.certificate_number}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">{t("ui.student2")}</span>
              <span className="font-semibold text-slate-100">
                {result.student_name}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">{t("ui.course")}</span>
              <span className="font-semibold text-slate-100">
                {result.course_name}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">{t("ui.issueDate")}</span>
              <span>
                {result.issued_at
                  ? formatDate(new Date(result.issued_at))
                  : t("shared.notAvailable")}
              </span>
            </div>
            {result.status === "revoked" && (
              <div className="pt-2 text-red-400">
                <span className="text-slate-500 block">{t("ui.revocationReason")}</span>
                <span>{result.revocation_reason || t("ui.noReasonProvided")}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
