import { brand } from "../../config/brand";
import { useId, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { callApi } from "../../api/client";
import { formatDate } from "../../i18n/format";
import type { PublicCertificateVerification } from "../../types";
import { LanguageToggle } from "../LanguageToggle";
import { Button } from "../ui/Button";
import { Panel } from "../ui/Panel";
import { EmptyState, ErrorState, LoadingState } from "../ui/StateViews";

export function PublicCertificateVerify() {
  const { certificateNumber = "" } = useParams();
  return <CertificateLookup key={certificateNumber} certificateNumber={certificateNumber} />;
}

function CertificateLookup({ certificateNumber }: { certificateNumber: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const inputId = useId();
  const shareId = useId();
  const [number, setNumber] = useState(certificateNumber);
  const [copyStatus, setCopyStatus] = useState<"copied" | "failed">();
  const path = `/verify/${encodeURIComponent(certificateNumber)}`;
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["public-certificate", certificateNumber],
    enabled: certificateNumber !== "",
    retry: false,
    queryFn: async (): Promise<PublicCertificateVerification | null> => {
      const response = await callApi(
        "GET",
        `/certificates/${encodeURIComponent(certificateNumber)}/verify`,
        { skipUnauthorizedEvent: true },
      );
      if (response.status === 404) return null;
      const result = response.data as PublicCertificateVerification | null;
      if (response.error || !result ||
          !((result.status === "active" && result.is_valid === true) ||
            (result.status === "revoked" && result.is_valid === false))) {
        throw new Error("Certificate verification request failed");
      }
      return result;
    },
  });

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitted = number.trim();
    if (!submitted) return;
    if (submitted === certificateNumber) void refetch();
    else navigate(`/verify/${encodeURIComponent(submitted)}`);
  }

  const shareUrl = new URL(path, window.location.origin).href;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <main className="mx-auto max-w-xl space-y-4 p-4 sm:py-10">
      <div className="flex justify-end"><LanguageToggle /></div>
      <Panel variant="bordered" className="space-y-6 p-5 sm:p-8">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold text-text">{t("ui.publicCertificateVerification")}</h1>
          <p className="text-sm text-muted">{t("ui.verifyTheAuthenticityOfALmsAi", { brandName: brand.name })}</p>
        </header>

        <form onSubmit={verify} className="space-y-2">
          <label htmlFor={inputId} className="block text-sm font-medium text-text">
            {t("ui.certificateNumber")}
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id={inputId}
              dir="ltr"
              value={number}
              placeholder={t("ui.eGCert2026Abcd1234")}
              onChange={(event) => setNumber(event.target.value)}
              className="min-w-40 flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text"
            />
            <Button type="submit" disabled={!number.trim()}>
              {t("ui.verifyCertificate")}
            </Button>
          </div>
        </form>

        {certificateNumber && isPending && (
          <div role="status"><LoadingState message={t("ui.verifying")} /></div>
        )}
        {isError && (
          <div role="alert">
            <ErrorState
              title={t("certificates.verificationError")}
              message={t("ui.certificateVerificationFailed")}
              onRetry={() => void refetch()}
            />
          </div>
        )}
        {data === null && !isError && (
          <EmptyState
            title={t("certificates.notFound")}
            message={t("certificates.checkNumber")}
          />
        )}
        {data && !isError && (
          <>
            <dl className="grid gap-4 rounded-lg border border-border bg-canvas p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">{t("ui.student2")}</dt>
                <dd className="font-semibold text-text"><bdi>{data.student_name || t("shared.notAvailable")}</bdi></dd>
              </div>
              <div>
                <dt className="text-muted">{t("ui.course")}</dt>
                <dd className="font-semibold text-text"><bdi>{data.course_name || t("shared.notAvailable")}</bdi></dd>
              </div>
              <div>
                <dt className="text-muted">{t("ui.issueDate")}</dt>
                <dd className="text-text">{data.issued_at ? formatDate(new Date(data.issued_at)) : t("shared.notAvailable")}</dd>
              </div>
              <div>
                <dt className="text-muted">{t("ui.status")}</dt>
                <dd className={data.is_valid ? "font-semibold text-success" : "font-semibold text-danger"}>
                  {data.is_valid ? t("ui.validCertificate") : t("certificates.revoked")}
                </dd>
              </div>
            </dl>

            <div className="space-y-2">
              <label htmlFor={shareId} className="block text-sm font-medium text-text">
                {t("certificates.shareLink")}
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  id={shareId}
                  dir="ltr"
                  value={shareUrl}
                  readOnly
                  onFocus={(event) => event.target.select()}
                  className="min-w-40 flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text"
                />
                <Button variant="outline" onClick={() => void copyLink()}>{t("certificates.copyLink")}</Button>
              </div>
              {copyStatus && (
                <p role="status" className="text-sm text-muted">
                  {copyStatus === "copied" ? t("certificates.linkCopied") : t("certificates.copyManually")}
                </p>
              )}
            </div>
          </>
        )}
      </Panel>
    </main>
  );
}
