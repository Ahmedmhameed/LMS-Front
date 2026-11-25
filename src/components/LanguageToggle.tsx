import { useTranslation } from "react-i18next";

export function LanguageToggle({ className }: { className?: string }) {
  const { t, i18n } = useTranslation();
  const next = i18n.resolvedLanguage === "en" ? "ar" : "en";
  const label = t("language.switchTo");

  return (
    <button
      type="button"
      onClick={() => void i18n.changeLanguage(next)}
      aria-label={label}
      title={label}
      className={className ?? "rounded-lg px-2 py-1.5 text-sm font-semibold text-muted transition-colors hover:bg-surface-elevated hover:text-text"}
    >
      <span lang={next}>{t("language.next")}</span>
    </button>
  );
}
