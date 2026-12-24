import { BrandLogo, BrandWordmark } from "../BrandMark";
import { useTranslation } from "react-i18next";
import { LanguageToggle } from "../LanguageToggle";
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon, Menu } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

export const HomeHeader: React.FC = () => {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-lp-border bg-lp-canvas/90 backdrop-blur">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-full flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-lp-text text-lp-canvas font-bold flex items-center justify-center">
            <BrandLogo className="w-6 h-6 invert dark:invert-0" />
          </div>
          <BrandWordmark className="text-xl font-bold tracking-tight" badgeClassName="text-lp-ai ms-1 text-xs px-1.5 py-0.5 rounded bg-lp-ai-soft font-medium" />
        </div>

        <nav className="hidden md:flex items-center gap-8">
          <a
            href="#features"
            className="text-sm font-medium hover:text-lp-primary transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded"
          >
            {t("ui.features")}</a>
          <a
            href="#how-it-works"
            className="text-sm font-medium hover:text-lp-primary transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded"
          >
            {t("ui.howItWorks")}</a>
        </nav>

        <div className="flex items-center gap-4">
          <LanguageToggle className="min-h-[44px] rounded-lg px-2 text-sm font-semibold text-lp-muted hover:bg-lp-surface-2 hover:text-lp-text" />
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={t("ui.switchToLightDarkTheme")}
            className="p-2 text-lp-muted hover:text-lp-text hover:bg-lp-surface-2 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-medium hover:text-lp-primary transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-2 py-1"
            >
              {t("ui.logIn")}</Link>
            <Link
              to="/register"
              className="text-sm font-medium bg-lp-primary text-lp-on-primary hover:bg-lp-primary-hover px-4 py-2 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2"
            >
              {t("ui.getStarted")}</Link>
          </div>
          <button
            className="md:hidden p-2 text-lp-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={t("ui.toggleMenu")}
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-b border-lp-border bg-lp-surface px-5 py-4 flex flex-col gap-4">
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="font-medium"
          >
            {t("ui.features")}</a>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="font-medium"
          >
            {t("ui.howItWorks")}</a>

          <div className="h-px bg-lp-border my-2" />
          <Link to="/login" className="font-medium">
            {t("ui.logIn")}</Link>
          <Link to="/register" className="font-medium text-lp-primary">
            {t("ui.getStarted")}</Link>
        </div>
      )}
    </header>
  );
};
