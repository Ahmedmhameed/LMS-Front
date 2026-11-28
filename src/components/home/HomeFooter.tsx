import { brand, brandText } from "../../config/brand";
import { BrandLogo, BrandWordmark } from "../BrandMark";
import { useTranslation } from "react-i18next";
import React from 'react';
import { Link } from 'react-router-dom';

export const HomeFooter: React.FC = () => {
  const { t, i18n } = useTranslation();
  return (
    <footer className="bg-lp-surface border-t border-lp-border py-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {import.meta.env.VITE_DEMO_MODE === "1" && (
          <p className="mb-6 text-sm font-semibold text-lp-text">
            {t("ui.demoNotice")}
          </p>
        )}
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded bg-lp-text text-lp-canvas font-bold text-xs flex items-center justify-center">
                <BrandLogo className="w-5 h-5 invert dark:invert-0" />
              </div>
              <BrandWordmark className="font-bold tracking-tight text-lp-text" badgeClassName="text-lp-ai ms-1 text-[10px] px-1.5 py-0.5 rounded bg-lp-ai-soft font-medium" />
            </div>
            <p className="text-sm text-lp-muted">
              {brandText("tagline", i18n.language)}</p>
          </div>

          <div>
            <h4 className="font-bold text-sm mb-4">{t("ui.product")}</h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="#features"
                  className="text-sm text-lp-muted hover:text-lp-text transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1 -mx-1"
                >
                  {t("ui.features")}</a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="text-sm text-lp-muted hover:text-lp-text transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1 -mx-1"
                >
                  {t("ui.howItWorks")}</a>
              </li>
              <li>
                <a
                  href="#roles"
                  className="text-sm text-lp-muted hover:text-lp-text transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1 -mx-1"
                >
                  {t("ui.roles")}</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-sm mb-4">{t("ui.account")}</h4>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/login"
                  className="text-sm text-lp-muted hover:text-lp-text transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1 -mx-1"
                >
                  {t("ui.logIn")}</Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-sm text-lp-muted hover:text-lp-text transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1 -mx-1"
                >
                  {t("ui.getStarted")}</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-lp-border pt-8">
          <p className="text-sm text-lp-muted">
            {t("ui.2026LmsAiAllRightsReserved", { brandName: brand.name })}</p>
        </div>
      </div>
    </footer>
  );
};
