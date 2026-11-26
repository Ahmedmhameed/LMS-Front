import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { callApi } from "../api/client";
import { LanguageToggle } from "../components/LanguageToggle";
import { useAuth } from "../context/AuthContext";

const inputClass = "w-full rounded-lg border border-lp-border-strong bg-lp-canvas px-3 py-2.5 text-lp-text focus-visible:outline-2 focus-visible:outline-lp-primary";
const linkClass = "font-medium text-lp-primary hover:underline";

export function PasswordRecoveryPage({ mode }: { mode: "forgot" | "reset" }) {
  const { t } = useTranslation();
  const { clearSession } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const resetting = mode === "reset";
  const token = params.get("token");
  const resetEmail = params.get("email");
  const missingLink = resetting && (!token || !resetEmail);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || missingLink) return;

    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");
    const confirmation = fields.get("password_confirmation");

    if (resetting && password !== confirmation) {
      setError("auth.passwordMismatch");
      return;
    }

    setError("");
    setPending(true);
    const response = await callApi("POST", resetting ? "/auth/reset-password" : "/auth/forgot-password", {
      body: resetting
        ? { email: resetEmail, token, password, password_confirmation: confirmation }
        : { email: fields.get("email") },
      skipUnauthorizedEvent: true,
    });
    setPending(false);

    if (response.error) {
      setError(resetting && response.status === 422 ? "recovery.resetFailed" : "recovery.requestFailed");
    } else if (resetting) {
      clearSession();
      navigate("/login", { replace: true, state: { passwordReset: true } });
    } else {
      setSent(true);
    }
  }

  return (
    <main className="landing grid min-h-dvh place-items-center bg-lp-canvas p-4 text-lp-text">
      {resetting && <meta name="referrer" content="no-referrer" />}
      <section aria-labelledby="recovery-title" className="w-full max-w-md rounded-xl border border-lp-border bg-lp-surface p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex justify-end">
          <LanguageToggle className="rounded-lg px-2 py-1.5 text-sm font-semibold text-lp-muted hover:bg-lp-surface-2" />
        </div>
        <h1 id="recovery-title" className="text-2xl font-bold">
          {t(resetting ? "recovery.resetTitle" : "recovery.forgotTitle")}
        </h1>
        <p className="mt-2 text-sm text-lp-muted">
          {t(resetting ? "recovery.resetDescription" : "recovery.forgotDescription")}
        </p>

        {sent ? (
          <p role="status" className="mt-6 rounded-lg bg-lp-surface-2 p-3 text-sm">{t("recovery.linkSent")}</p>
        ) : missingLink ? (
          <p role="alert" className="mt-6 text-sm text-lp-warn">{t("recovery.resetFailed")}</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            {error && <p role="alert" className="text-sm text-lp-warn">{t(error)}</p>}
            {resetting ? (
              <>
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>{t("recovery.newPassword")}</span>
                  <input className={inputClass} name="password" type="password" autoComplete="new-password" required minLength={8} />
                </label>
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>{t("ui.confirmPassword")}</span>
                  <input className={inputClass} name="password_confirmation" type="password" autoComplete="new-password" required minLength={8} />
                </label>
              </>
            ) : (
              <label className="block space-y-1.5 text-sm font-medium">
                <span>{t("ui.emailAddress")}</span>
                <input className={inputClass} name="email" type="email" dir="ltr" autoComplete="email" required maxLength={255} />
              </label>
            )}
            <button type="submit" disabled={pending} className="w-full rounded-lg bg-lp-primary px-4 py-2.5 font-semibold text-lp-on-primary hover:bg-lp-primary-hover focus-visible:outline-2 focus-visible:outline-lp-primary disabled:opacity-60">
              {t(pending ? "recovery.submitting" : resetting ? "recovery.resetTitle" : "recovery.sendLink")}
            </button>
          </form>
        )}

        <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <Link to="/login" className={linkClass}>{t("recovery.backToLogin")}</Link>
          {resetting && <Link to="/forgot-password" className={linkClass}>{t("recovery.forgotTitle")}</Link>}
        </div>
      </section>
    </main>
  );
}
