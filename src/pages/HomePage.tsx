import { useLocation } from "react-router-dom";
import {
  Check,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Video,
  FileText,
  Lock,
} from "lucide-react";
import { AuthDialog } from "../components/home/AuthDialog";
import { HomeHeader } from "../components/home/HomeHeader";
import { HomeHero } from "../components/home/HomeHero";
import { HomeFeatures } from "../components/home/HomeFeatures";
import { HomeCTA } from "../components/home/HomeCTA";
import { HomeFooter } from "../components/home/HomeFooter";

export function HomePage() {
  const location = useLocation();
  const showLogin = location.pathname === "/login";
  const showRegister = location.pathname === "/register";

  return (
    <div className="landing min-h-screen bg-lp-canvas text-lp-text font-sans">
      {/* 1. Sticky Header */}
      <HomeHeader />

      {/* 2. Hero */}
      <HomeHero />

      {/* 3. Features */}
      <HomeFeatures />

      {/* 4. How it works */}
      <section
        id="how-it-works"
        className="py-16 md:py-24 bg-lp-surface border-y border-lp-border scroll-mt-16"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="text-3xl font-bold mb-12 text-center">
            Up and running in three steps
          </h2>
          <ol className="grid md:grid-cols-3 gap-10">
            <li>
              <div className="w-10 h-10 rounded-full bg-lp-surface-2 border border-lp-border flex items-center justify-center font-mono font-bold text-lp-muted mb-4">
                1
              </div>
              <h3 className="text-xl font-bold mb-2">Join or create</h3>
              <p className="text-lp-muted leading-relaxed">
                Students find and join courses; teachers create and manage their
                own.
              </p>
            </li>
            <li>
              <div className="w-10 h-10 rounded-full bg-lp-surface-2 border border-lp-border flex items-center justify-center font-mono font-bold text-lp-muted mb-4">
                2
              </div>
              <h3 className="text-xl font-bold mb-2">Learn and participate</h3>
              <p className="text-lp-muted leading-relaxed">
                Open structured lessons, complete assignments and talk with
                classmates.
              </p>
            </li>
            <li>
              <div className="w-10 h-10 rounded-full bg-lp-surface-2 border border-lp-border flex items-center justify-center font-mono font-bold text-lp-muted mb-4">
                3
              </div>
              <h3 className="text-xl font-bold mb-2">Track progress</h3>
              <p className="text-lp-muted leading-relaxed">
                Use grades, analytics and activity to see how learning is going.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* 5. Roles */}
      <section
        id="roles"
        className="py-16 md:py-24 max-w-7xl mx-auto px-5 sm:px-8 scroll-mt-16"
      >
        <h2 className="text-3xl font-bold mb-12 text-center">
          One platform, three workspaces
        </h2>
        <div className="grid md:grid-cols-3 md:divide-x divide-lp-border gap-y-12">
          <div
            id="students"
            className="md:pe-10 scroll-mt-24"
          >
            <GraduationCap
              size={32}
              className="text-lp-primary mb-4"
            />
            <h3 className="text-2xl font-bold mb-2">Students</h3>
            <p className="text-lp-muted mb-6">Learn and track progress.</p>
            <ul className="space-y-2 text-sm text-lp-text">
              <li className="flex items-center gap-2">
                <Check
                  size={16}
                  className="text-lp-border-strong"
                />{" "}
                Access all lessons
              </li>
              <li className="flex items-center gap-2">
                <Check
                  size={16}
                  className="text-lp-border-strong"
                />{" "}
                Submit assignments
              </li>
              <li className="flex items-center gap-2">
                <Check
                  size={16}
                  className="text-lp-border-strong"
                />{" "}
                Monitor academic standing
              </li>
            </ul>
          </div>
          <div
            id="teachers"
            className="md:px-10 scroll-mt-24"
          >
            <LayoutDashboard
              size={32}
              className="text-lp-primary mb-4"
            />
            <h3 className="text-2xl font-bold mb-2">Teachers</h3>
            <p className="text-lp-muted mb-6">
              Create, teach, grade, and analyze.
            </p>
            <ul className="space-y-2 text-sm text-lp-text">
              <li className="flex items-center gap-2">
                <Check
                  size={16}
                  className="text-lp-border-strong"
                />{" "}
                Design course structure
              </li>
              <li className="flex items-center gap-2">
                <Check
                  size={16}
                  className="text-lp-border-strong"
                />{" "}
                Grade with AI assistance
              </li>
              <li className="flex items-center gap-2">
                <Check
                  size={16}
                  className="text-lp-border-strong"
                />{" "}
                Review student engagement
              </li>
            </ul>
          </div>
          <div
            id="admins"
            className="md:ps-10 scroll-mt-24"
          >
            <ShieldCheck
              size={32}
              className="text-lp-primary mb-4"
            />
            <h3 className="text-2xl font-bold mb-2">Administrators</h3>
            <p className="text-lp-muted mb-6">
              Manage the learning environment.
            </p>
            <ul className="space-y-2 text-sm text-lp-text">
              <li className="flex items-center gap-2">
                <Check
                  size={16}
                  className="text-lp-border-strong"
                />{" "}
                Comprehensive oversight
              </li>
              <li className="flex items-center gap-2">
                <Check
                  size={16}
                  className="text-lp-border-strong"
                />{" "}
                Configure platform settings
              </li>
              <li className="flex items-center gap-2">
                <Check
                  size={16}
                  className="text-lp-border-strong"
                />{" "}
                System-wide analytics
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Course experience */}
      <section className="py-16 md:py-24 max-w-7xl mx-auto px-5 sm:px-8 border-t border-lp-border">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-4">
              Lessons in a clear order
            </h2>
            <p className="text-lg text-lp-muted mb-6 leading-relaxed">
              Navigate through modules and lessons with a clear hierarchy. Track
              your progress automatically as you complete readings, videos, and
              assignments.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Check
                  size={20}
                  className="text-lp-primary shrink-0 mt-0.5"
                />
                <span className="text-lp-text">Clear progression path</span>
              </li>
              <li className="flex items-start gap-3">
                <Check
                  size={20}
                  className="text-lp-primary shrink-0 mt-0.5"
                />
                <span className="text-lp-text">
                  Video and reading in one place
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Check
                  size={20}
                  className="text-lp-primary shrink-0 mt-0.5"
                />
                <span className="text-lp-text">
                  Instant access to related assignments
                </span>
              </li>
            </ul>
          </div>

          <div
            className="bg-lp-surface border border-lp-border rounded-xl overflow-hidden shadow-sm"
            aria-hidden="true"
          >
            <div className="p-4 border-b border-lp-border bg-lp-surface-2 font-bold text-sm">
              Module 3: React fundamentals
            </div>
            <div className="p-3 space-y-2 bg-lp-canvas">
              <div className="p-3 flex items-center justify-between bg-lp-surface border border-lp-border rounded-lg">
                <div className="flex items-center gap-3">
                  <Video
                    size={18}
                    className="text-lp-muted"
                  />
                  <span className="text-sm font-medium text-lp-text">
                    Introduction to Hooks
                  </span>
                </div>
                <span className="text-xs font-bold px-2 py-1 rounded bg-lp-success-soft text-lp-success">
                  Done
                </span>
              </div>
              <div className="p-3 flex items-center justify-between bg-lp-surface-2 border border-lp-border-strong rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText
                    size={18}
                    className="text-lp-primary"
                  />
                  <span className="text-sm font-medium text-lp-text">
                    State management reading
                  </span>
                </div>
                <span className="text-xs font-bold px-2 py-1 rounded bg-lp-primary/10 text-lp-primary">
                  Active
                </span>
              </div>
              <div className="p-3 flex items-center justify-between bg-lp-surface border border-lp-border rounded-lg opacity-60">
                <div className="flex items-center gap-3">
                  <Lock
                    size={18}
                    className="text-lp-muted"
                  />
                  <span className="text-sm font-medium text-lp-text">
                    Hooks assignment
                  </span>
                </div>
                <span className="text-xs text-lp-muted">
                  Unlocks after the reading
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Final CTA */}
      <HomeCTA />

      {/* 9. Footer */}
      <HomeFooter />

      {(showLogin || showRegister) && (
        <AuthDialog mode={showLogin ? "login" : "register"} />
      )}
    </div>
  );
}

