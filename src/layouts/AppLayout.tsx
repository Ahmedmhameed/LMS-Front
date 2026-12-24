import { BrandLogo } from "../components/BrandMark";
import { brand } from "../config/brand";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Award,
  GraduationCap,
  Users,
  ShieldAlert,
  Home,
  Inbox,
  Calendar,
  MessageSquare,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRole, type Role } from "../hooks/useRole";
import { LanguageToggle } from "../components/LanguageToggle";
import { ThemeToggle } from "../components/ThemeToggle";
import { NotificationBell } from "../components/NotificationBell";
import { MessagingCenter } from "../components/messages/MessagingCenter";
import { AiHealthBadge } from "../pages/admin/AiHealthBadge";
import { SignalDot } from "../components/ui/SignalDot";
import { useQuery } from "@tanstack/react-query";
import { callApi } from "../api/client";

const mainNavItems = [
  {
    to: "/dashboard",
    label: "ui.dashboard",
    icon: Home,
    roles: ["student", "teacher", "admin"] as Role[],
  },
  {
    to: "/courses",
    label: "ui.courses",
    icon: GraduationCap,
    roles: ["student", "teacher", "admin"] as Role[],
  },
  {
    to: "/assignments",
    label: "ui.assignments",
    icon: GraduationCap,
    roles: ["student", "teacher", "admin"] as Role[],
  },
  {
    to: "/calendar",
    label: "ui.calendar",
    icon: Calendar,
    roles: ["student", "teacher", "admin"] as Role[],
  },
  {
    to: "/submissions",
    label: "ui.submissions",
    icon: GraduationCap,
    roles: ["student", "teacher", "admin"] as Role[],
  },
  {
    to: "/certificates",
    label: "certificates.mine",
    icon: Award,
    roles: ["student"] as Role[],
  },
  {
    to: "/ai-review",
    label: "ui.aiReviewQueue",
    icon: Inbox,
    roles: ["teacher"] as Role[],
  },
];

const adminNavItems = [
  { to: "/admin/users", label: "ui.users", icon: Users },
  { to: "/admin/analytics", label: "ui.analytics", icon: ShieldAlert },
  { to: "/admin/settings", label: "ui.aiGateway", icon: ShieldAlert },
  { to: "/admin/activity-log", label: "ui.auditLog", icon: ShieldAlert },
];

export function AppLayout() {
  const { t } = useTranslation();
  const { user, logout, token } = useAuth();
  const { roles, primaryRole, isTeacher, isAdmin } = useRole();
  const [showMessaging, setShowMessaging] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch pending review counts for Teacher top bar indicator
  const { data: submissionsData } = useQuery({
    queryKey: ["teacher-pending-reviews-count"],
    queryFn: () => callApi("GET", "/teacher/submissions", { token }),
    enabled: isTeacher,
  });

  const pendingCount =
    isTeacher && Array.isArray(submissionsData?.data)
      ? (submissionsData.data as Array<{ status: string }>).filter(
          (s) => s.status === "submitted" || s.status === "graded",
        ).length
      : 0;

  const filteredNav = mainNavItems.filter((item) =>
    item.roles.some((r) => roles.includes(r)),
  );

  const getRoleBadgeStyle = (role: Role) => {
    switch (role) {
      case "admin":
        return "bg-brand-500/15 text-brand-700 dark:text-brand-300 border-brand-500/30";
      case "teacher":
        return "bg-brand-500/15 text-action-link dark:text-brand-300 border-brand-500/30";
      default:
        return "bg-accent-500/15 text-accent-700 dark:text-accent-300 border-accent-500/30";
    }
  };

  return (
    <div className="min-h-screen bg-app text-text font-sans transition-colors duration-150">
      {/* Top Navigation Bar with Restricted Backdrop Blur */}
      <header className="bg-surface/90 dark:bg-surface/90 backdrop-blur-md border-b border-border sticky top-0 z-30 transition-colors duration-150">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-y-1 py-2 md:h-16 md:flex-nowrap md:py-0">
            {/* Left: Mobile Toggle & Branding */}
            <div className="flex items-center gap-1 sm:gap-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-text-muted dark:text-text-secondary hover:text-text dark:hover:text-text rounded-lg focus:outline-none"
                aria-label={t("ui.toggleNavigation")}
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>

              <div
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-2.5 cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-500 text-white font-display font-black text-lg flex items-center justify-center shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
                  <BrandLogo className="w-7 h-7 invert" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-extrabold text-xl tracking-tight text-text dark:text-white">
                    {brand.shortName}
                  </span>
                </div>
              </div>
            </div>

            {/* Middle: Desktop Navigation Items */}
            <nav className="hidden md:flex items-center gap-1">
              {filteredNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs lg:text-sm font-medium transition-all ${
                      isActive
                        ? "bg-brand-50 dark:bg-brand-950/40 text-action-link dark:text-action-link font-semibold border border-brand-200 dark:border-brand-800/60"
                        : "text-text-muted dark:text-text-secondary hover:text-text dark:hover:text-text hover:bg-surface-muted dark:hover:bg-surface-elevated"
                    }`
                  }
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{t(item.label)}</span>
                  {item.to === "/ai-review" && pendingCount > 0 && (
                    <span className="ms-1 flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-brand-500/15 text-action-link dark:text-brand-300 border border-brand-500/30">
                      <SignalDot
                        status="needs_review"
                        size="sm"
                      />
                      {pendingCount}
                    </span>
                  )}
                </NavLink>
              ))}

              {isAdmin && (
                <div className="relative">
                  <button
                    onClick={() => setAdminDropdownOpen(!adminDropdownOpen)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs lg:text-sm font-medium transition-all ${
                      location.pathname.startsWith("/admin")
                        ? "bg-brand-50 dark:bg-brand-950/40 text-action-link dark:text-action-link font-semibold border border-brand-200 dark:border-brand-800/60"
                        : "text-text-muted dark:text-text-secondary hover:text-text dark:hover:text-text hover:bg-surface-muted dark:hover:bg-surface-elevated"
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{t("ui.admin")}</span>
                    <ChevronDown className="w-3 h-3 ms-0.5" />
                  </button>

                  {adminDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setAdminDropdownOpen(false)}
                      ></div>
                      <div className="absolute start-0 mt-2 w-48 bg-surface border border-border rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
                        {adminNavItems.map((item) => (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={() => setAdminDropdownOpen(false)}
                            className={({ isActive }) =>
                              `flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors ${
                                isActive
                                  ? "bg-brand-50/50 dark:bg-brand-900/20 text-action-link dark:text-action-link"
                                  : "text-text-secondary dark:text-text-secondary hover:bg-surface-muted dark:hover:bg-surface-elevated"
                              }`
                            }
                          >
                            <item.icon className="w-4 h-4 text-text-muted dark:text-text-muted shrink-0" />
                            {t(item.label)}
                          </NavLink>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </nav>

            {/* Right: Role Badge & User Actions */}
            <div className="flex max-w-full flex-wrap items-center gap-1 sm:gap-3">
              <button
                onClick={() => setShowMessaging(true)}
                className="p-2 text-text-muted dark:text-text-secondary hover:text-text dark:hover:text-text hover:bg-surface-muted dark:hover:bg-surface-elevated rounded-lg transition-colors relative"
                title={t("ui.academicMessages")}
              >
                <MessageSquare className="w-5 h-5" />
              </button>

              <NotificationBell />

              {isAdmin && (
                <div className="hidden lg:block">
                  <AiHealthBadge />
                </div>
              )}

              <LanguageToggle />
              <ThemeToggle />

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-muted dark:hover:bg-surface-elevated transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-tone-200 dark:bg-surface-hover text-text-secondary dark:text-tone-200 flex items-center justify-center font-bold text-xs border border-tone-300 dark:border-border">
                    {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-muted hidden sm:block" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute end-0 mt-2 w-56 bg-surface border border-border rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2 border-b border-tone-100 dark:border-border">
                      <p className="text-sm font-semibold text-text dark:text-white truncate">
                        {user?.name || t("ui.user")}
                      </p>
                      <p className="text-xs text-muted truncate font-mono mt-0.5">
                        {user?.email || ""}
                      </p>
                      <div className="mt-2">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold border capitalize ${getRoleBadgeStyle(primaryRole)}`}
                        >
                          {t("ui.role") + " "}{primaryRole && t(`roles.${primaryRole}`)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        navigate("/profile");
                      }}
                      className="w-full text-start px-4 py-2 text-xs font-medium text-text-secondary dark:text-tone-200 hover:bg-surface-muted dark:hover:bg-surface-elevated flex items-center gap-2"
                    >
                      <UserIcon className="w-4 h-4 text-text-muted" />
                      {t("ui.viewProfile")}</button>
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-start px-4 py-2 text-xs font-medium text-danger-600 dark:text-danger-400 hover:bg-danger-50 dark:hover:bg-danger-950/30 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      {t("ui.signOut")}</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer Sheet */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-surface px-4 py-3 space-y-1 animate-in slide-in-from-top duration-200 overflow-y-auto max-h-[calc(100vh-64px)]">
            {filteredNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-brand-50 dark:bg-brand-950/40 text-action-link dark:text-action-link font-semibold"
                      : "text-text-muted dark:text-text-secondary hover:bg-surface-muted dark:hover:bg-surface-elevated"
                  }`
                }
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <span>{t(item.label)}</span>
                {item.to === "/ai-review" && pendingCount > 0 && (
                  <span className="ms-auto flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-brand-500/15 text-action-link dark:text-brand-300 border border-brand-500/30">
                    <SignalDot
                      status="needs_review"
                      size="sm"
                    />
                    {pendingCount}
                  </span>
                )}
              </NavLink>
            ))}

            {isAdmin && (
              <>
                <div className="pt-4 pb-2">
                  <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-muted">
                    {t("ui.adminTools")}</p>
                </div>
                {adminNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        isActive
                          ? "bg-brand-50 dark:bg-brand-950/40 text-action-link dark:text-action-link font-semibold"
                          : "text-text-muted dark:text-text-secondary hover:bg-surface-muted dark:hover:bg-surface-elevated"
                      }`
                    }
                  >
                    <item.icon className="w-5 h-5 shrink-0" />
                    <span>{t(item.label)}</span>
                  </NavLink>
                ))}
              </>
            )}
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 animate-fadeIn">
        <Outlet />
      </main>

      <MessagingCenter
        isOpen={showMessaging}
        onClose={() => setShowMessaging(false)}
      />
    </div>
  );
}
