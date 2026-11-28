import { useTranslation } from "react-i18next";
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      title={theme === 'dark' ? t("ui.switchToLightMode") : t("ui.switchToDarkMode")}
      aria-label={t("ui.toggleTheme")}
      className="p-2 text-text-muted dark:text-text-secondary hover:text-text dark:hover:text-text hover:bg-surface-muted dark:hover:bg-surface-elevated rounded-lg transition-colors"
    >
      {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
