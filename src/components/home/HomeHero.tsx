import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';

export const HomeHero: React.FC = () => {
  return (
    <section className="py-16 md:py-24 max-w-7xl mx-auto px-5 sm:px-8">
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
        <div className="text-start">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Courses, assignments and grading in one calm workspace.
          </h1>
          <p className="max-w-xl text-lg text-lp-muted mb-8 leading-relaxed">
            Teachers build courses and let AI draft the first grading pass.
            Students see what is due and where they stand. Admins keep
            everything running.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full">
            <Link
              to="/register"
              className="bg-lp-primary text-lp-on-primary hover:bg-lp-primary-hover px-6 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 w-full sm:w-auto text-center flex items-center justify-center min-h-[44px]"
            >
              Get started
            </Link>
            <a
              href="#features"
              className="border border-lp-border-strong bg-lp-surface text-lp-text hover:bg-lp-surface-2 px-6 py-3 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 w-full sm:w-auto text-center flex items-center justify-center min-h-[44px]"
            >
              See how it works
            </a>
          </div>
        </div>

        <div
          className="bg-lp-surface border border-lp-border rounded-xl shadow-sm overflow-hidden"
          aria-hidden="true"
        >
          <div className="border-b border-lp-border px-5 py-4 flex items-center gap-4 bg-lp-surface">
            <div className="w-10 h-10 rounded-lg bg-lp-surface-2 border border-lp-border flex items-center justify-center font-bold text-sm">
              CS
            </div>
            <div>
              <h3 className="font-semibold text-sm">
                Advanced Web Development
              </h3>
              <p className="text-xs text-lp-muted mt-0.5">
                CS450, Fall semester
              </p>
            </div>
          </div>
          <div className="p-5 flex flex-col gap-6 bg-lp-canvas">
            <div className="bg-lp-surface rounded-lg border border-lp-border p-4">
              <h4 className="text-xs font-bold text-lp-muted uppercase tracking-wider mb-3">
                Module 3: React architecture
              </h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 rounded hover:bg-lp-surface-2">
                  <span className="text-sm font-medium">
                    Component lifecycle
                  </span>
                  <span className="text-xs font-medium px-2 py-1 rounded bg-lp-success-soft text-lp-success">
                    Done
                  </span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-lp-surface-2 border border-lp-border">
                  <span className="text-sm font-medium">
                    State management reading
                  </span>
                  <span className="text-xs font-medium px-2 py-1 rounded bg-lp-warn-soft text-lp-warn">
                    Pending
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-lp-surface rounded-lg border border-lp-border p-4">
                <h4 className="text-xs font-bold text-lp-muted uppercase tracking-wider mb-2">
                  Overall progress
                </h4>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xl font-mono font-bold">72%</span>
                </div>
                <div
                  className="h-2 w-full bg-lp-surface-2 rounded-full overflow-hidden"
                  role="progressbar"
                  aria-valuenow={72}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full bg-lp-primary rounded-full w-[72%]" />
                </div>
              </div>

              <div className="bg-lp-surface rounded-lg border border-lp-border p-4">
                <div className="flex items-center gap-2 mb-2 text-lp-muted">
                  <MessageSquare size={14} />
                  <span className="text-xs font-bold">Prof. Smith</span>
                </div>
                <p className="text-xs leading-relaxed text-lp-text">
                  Please review the updated rubric for the final project. It
                  includes the new AI guidelines we discussed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
