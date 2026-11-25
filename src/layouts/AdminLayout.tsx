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
      label: "Overview",
      items: [{ to: "/admin", label: "Dashboard", icon: LayoutDashboard }],
    },
    {
      label: "People",
      items: [{ to: "/admin/users", label: "Users", icon: Users }],
    },
    {
      label: "Academics",
      items: [
        { to: "/admin/courses", label: "Courses", icon: GraduationCap },
        { to: "/admin/assignments", label: "Assignments", icon: FileText },
        { to: "/admin/submissions", label: "Submissions", icon: Inbox },
        { to: "/admin/calendar", label: "Calendar", icon: CalendarDays },
      ],
    },
    {
      label: "Intelligence and system",
      items: [
        { to: "/admin/analytics", label: "Analytics", icon: LineChart },
        { to: "/admin/settings", label: "AI & Settings", icon: Settings },
        { to: "/admin/activity-log", label: "Activity Log", icon: Activity },
      ],
    },
  ];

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
        <div className="font-semibold text-text">LMS Admin</div>
        <div className="w-9" /> {/* Spacer */}
      </div>

      {/* Off-canvas Drawer / Collapsible Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-full md:w-64 bg-surface border-r border-border transform transition-transform duration-300 md:relative md:translate-x-0 flex flex-col ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
              M
            </div>
            <span className="font-semibold text-text">Admin Console</span>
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
                          ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400"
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
              title="Toggle theme"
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
              title="Log out"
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
            <span className="text-muted">Admin Console</span>
            <span className="text-muted">/</span>
            <span className="text-text font-medium capitalize">
              {location.pathname.split("/").pop() || "Overview"}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <LanguageToggle />
            {/* System Status Dot */}
            <div className="group relative flex items-center gap-1.5 cursor-help">
              <div className="w-2.5 h-2.5 rounded-full bg-success"></div>
              <span className="text-xs font-medium text-muted">
                System Healthy
              </span>

              {/* Tooltip */}
              <div className="absolute right-0 top-full mt-2 w-48 p-2 bg-surface-elevated border border-border rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <div className="text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted">API:</span>
                    <span className="text-success font-medium">
                      Operational
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">AI Gateway:</span>
                    <span className="text-success font-medium">Connected</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-border text-center">
                    <button className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 hover:text-indigo-700 flex items-center justify-center gap-1 w-full">
                      <RefreshCw className="w-3 h-3" /> Check now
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
