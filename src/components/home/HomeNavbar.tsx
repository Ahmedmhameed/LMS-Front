import { BrandLogo, BrandWordmark } from "../BrandMark";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../ui/Button";
import { ThemeToggle } from "../ThemeToggle";
import { Menu, X } from "lucide-react";

export function HomeNavbar() {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: t("ui.features"), href: "#features" },
    { name: t("ui.howItWorks"), href: "#how-it-works" },
    { name: t("ui.teachers"), href: "#teachers" },
    { name: t("ui.students"), href: "#students" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[var(--surface-1)]/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-[var(--graphite-900)] dark:bg-surface text-white dark:text-[var(--graphite-900)] font-sans font-bold text-lg flex items-center justify-center shadow-xs">
              <BrandLogo className="w-6 h-6 invert dark:invert-0" />
            </div>
            <BrandWordmark className="text-xl font-display font-bold text-[var(--graphite-900)] tracking-tight" badgeClassName="text-[var(--signal-teal)] ms-1 font-mono text-xs" />
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-[var(--graphite-600)] hover:text-[var(--graphite-900)] transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />
            <Link
              to="/login"
              className="text-sm font-medium text-[var(--graphite-600)] hover:text-[var(--graphite-900)] transition-colors"
            >
              {t("ui.logIn")}</Link>
            <Link to="/register">
              <Button
                variant="primary"
                size="sm"
                className="font-semibold px-5"
              >
                {t("ui.getStarted2")}</Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-4 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              className="p-2 text-[var(--graphite-600)] hover:bg-[var(--surface-1)] rounded-md"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={t("ui.toggleMenu")}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[var(--surface-1)] pb-4 pt-2 px-4 shadow-sm border-t border-[var(--border-subtle)]/50">
          <nav className="flex flex-col space-y-3 mb-6 mt-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="block px-2 py-1.5 text-base font-medium text-[var(--graphite-900)]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.name}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-3">
            <Link
              to="/login"
              className="w-full"
            >
              <Button
                variant="outline"
                className="w-full justify-center"
              >
                {t("ui.logIn")}</Button>
            </Link>
            <Link
              to="/register"
              className="w-full"
            >
              <Button
                variant="primary"
                className="w-full justify-center"
              >
                {t("ui.getStarted2")}</Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
