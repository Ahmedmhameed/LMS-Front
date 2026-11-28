import { BrandLogo } from "../components/BrandMark";
import { brand } from "../config/brand";
import { useTranslation } from "react-i18next";
import { LanguageToggle } from "../components/LanguageToggle";
import { useState, useEffect } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../hooks/useTheme";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  FileText,
  Inbox,
  CalendarDays,
  LineChart,
  Settings,
  Activity,
  Menu,
  X,
  LogOut,
  Moon,
  Sun,
  RefreshCw,
} from "lucide-react";

export function AdminLayout() {
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Close sidebar on route change (mobile)
  useEffect(() => {
    if (sidebarOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSidebarOpen(false);
    }
  }, [location.pathname, sidebarOpen]);

  // Close on Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navGroups = [
    {
      label: t("ui.overview"),
      items: [{ to: "/admin", label: t("ui.dashboard"), icon: LayoutDashboard }],
    },
    {
      label: t("ui.people"),
      items: [{ to: "/admin/users", label: t("ui.users"), icon: Users }],
    },
    {
      label: t("ui.academics"),
      items: [
        { to: "/admin/courses", label: t("ui.courses"), icon: GraduationCap },
        { to: "/admin/assignments", label: t("ui.assignments"), icon: FileText },
        { to: "/admin/submissions", label: t("ui.submissions"), icon: Inbox },
        { to: "/admin/calendar", label: t("ui.calendar"), icon: CalendarDays },
      ],
    },
    {
      label: t("ui.intelligenceAndSystem"),
      items: [
        { to: "/admin/analytics", label: t("ui.analytics"), icon: LineChart },
        { to: "/admin/settings", label: t("ui.aiSettings"), icon: Settings },
        { to: "/admin/activity-log", label: t("ui.activityLog"), icon: Activity },
      ],
    },
  ];

  const breadcrumb = navGroups.flatMap((group) => group.items).find((item) => item.to === location.pathname)?.label ?? t("ui.overview");

  return (
    <div className="min-h-screen bg-canvas flex flex-col md:flex-row">
      {/* Mobile Header (Slim) */}
      <div className="md:hidden flex items-center justify-between bg-surface border-b border-border p-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 text-text hover:bg-surface-elevated rounded-lg"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="font-semibold text-text">{t("ui.lmsAdmin", { brandName: brand.shortName })}</div>
        <div className="w-9" /> {/* Spacer */}
      </div>

      {/* Off-canvas Drawer / Collapsible Sidebar */}
      <aside
        className={`fixed inset-y-0 start-0 z-50 w-full md:w-64 bg-surface border-e border-border transform transition-transform duration-300 md:relative md:translate-x-0 flex flex-col ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "max-md:ltr:-translate-x-full max-md:rtl:translate-x-full"
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">
              <BrandLogo className="w-6 h-6 invert" />
            </div>
            <span className="font-semibold text-text">{t("ui.adminConsole")}</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1 text-muted hover:text-text rounded-md hover:bg-surface-elevated"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {navGroups.map((group, i) => (
            <div key={i}>
              <h3 className="px-3 mb-2 text-xs font-semibold text-muted uppercase tracking-wider">
                {group.label}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/admin"}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-brand-50 dark:bg-brand-900/20 text-action-link dark:text-action-link"
                          : "text-text hover:bg-surface-elevated"
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-border mt-auto">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-sm font-medium">
              {user?.name?.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-text truncate">
                {user?.name}
              </div>
              <div className="text-xs text-muted truncate">{user?.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex-1 flex justify-center p-2 text-muted hover:text-text hover:bg-surface-elevated rounded-lg transition-colors"
              title={t("ui.toggleTheme")}
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="flex-1 flex justify-center p-2 text-muted hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
              title={t("ui.logOut")}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden">
        {/* Slim Top Bar */}
        <header className="h-14 bg-surface border-b border-border flex items-center justify-between px-4 lg:px-8 shrink-0">
          <div className="flex items-center gap-2 text-sm">
            {/* Breadcrumbs placeholder */}
            <span className="text-muted">{t("ui.adminConsole")}</span>
            <span className="text-muted">/</span>
            <span className="text-text font-medium capitalize">
              {breadcrumb}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <LanguageToggle />
            {/* System Status Dot */}
            <div className="group relative flex items-center gap-1.5 cursor-help">
              <div className="w-2.5 h-2.5 rounded-full bg-success"></div>
              <span className="text-xs font-medium text-muted">
                {t("ui.systemHealthy")}
              </span>

              {/* Tooltip */}
              <div className="absolute end-0 top-full mt-2 w-48 p-2 bg-surface-elevated border border-border rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted">{t("ui.api")}</span>
                    <span className="text-success font-medium">
                      {t("ui.operational")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">{t("ui.aiGateway2")}</span>
                    <span className="text-success font-medium">{t("ui.connected")}</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-border text-center">
                    <button className="text-[10px] uppercase font-bold tracking-wider text-action-link hover:text-action-link flex items-center justify-center gap-1 w-full">
                      <RefreshCw className="w-3 h-3" /> {t("ui.checkNow")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
