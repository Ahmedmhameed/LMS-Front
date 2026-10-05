import React from 'react';
import { Check, CircleDot, BookOpen, BarChart3, MessageSquare, CheckSquare } from 'lucide-react';

export const HomeFeatures: React.FC = () => {
  return (
    <section
      id="features"
      className="py-16 md:py-24 max-w-7xl mx-auto px-5 sm:px-8 border-t border-lp-border scroll-mt-16"
    >
      <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
        <div>
          <h2 className="text-3xl font-bold mb-4">
            AI drafts the grade. The teacher decides.
          </h2>
          <p className="text-lg text-lp-muted mb-6 leading-relaxed">
            Speed up evaluation without losing control. The AI analyzes
            student submissions and suggests a score based on your rubric.
          </p>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <Check size={20} className="text-lp-ai shrink-0 mt-0.5" />
              <span className="text-lp-text">
                AI suggests a score and feedback for each answer.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Check size={20} className="text-lp-ai shrink-0 mt-0.5" />
              <span className="text-lp-text">
                Teachers approve or override before anything is released.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <Check size={20} className="text-lp-ai shrink-0 mt-0.5" />
              <span className="text-lp-text">
                Students see grades only after release.
              </span>
            </li>
          </ul>
        </div>

        <div
          className="bg-lp-surface border border-lp-border rounded-xl p-6 shadow-sm"
          aria-hidden="true"
        >
          <h4 className="font-medium mb-2">
            Explain when you would use useMemo instead of useCallback.
          </h4>
          <div className="bg-lp-surface-2 p-3 rounded text-sm text-lp-text mb-4 border border-lp-border">
            "useMemo is for caching the result of a calculation, whereas
            useCallback is specifically for caching the function definition
            itself..."
          </div>

          <div className="bg-lp-ai-soft border border-lp-ai/20 p-4 rounded-lg mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-lp-ai text-xs font-bold uppercase tracking-wider">
                <CircleDot size={12} />
                AI suggestion
              </div>
              <div className="font-mono font-bold text-lp-ai">4 / 5</div>
            </div>
            <p className="text-sm text-lp-ai">
              Accurate distinction, but lacks a code example as required by
              the rubric.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button className="bg-lp-primary text-lp-on-primary px-4 py-2 rounded font-medium text-sm w-full transition-colors hover:bg-lp-primary-hover focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 min-h-[44px]">
              Approve
            </button>
            <button className="border border-lp-border-strong bg-lp-surface px-4 py-2 rounded font-medium text-sm w-full transition-colors hover:bg-lp-surface-2 focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 min-h-[44px]">
              Override score
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-lp-border pt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-10">
        <div>
          <BookOpen size={28} className="text-lp-primary mb-4" />
          <h3 className="text-xl font-bold mb-2">Courses</h3>
          <p className="text-lp-muted leading-relaxed">
            Create, discover and manage courses in a structured,
            easy-to-navigate space.
          </p>
        </div>
        <div>
          <BarChart3 size={28} className="text-lp-primary mb-4" />
          <h3 className="text-xl font-bold mb-2">Gradebook and analytics</h3>
          <p className="text-lp-muted leading-relaxed">
            Track performance in one gradebook, spot learning gaps and follow
            overall activity.
          </p>
        </div>
        <div>
          <MessageSquare size={28} className="text-lp-primary mb-4" />
          <h3 className="text-xl font-bold mb-2">Integrated communication</h3>
          <p className="text-lp-muted leading-relaxed">
            Message instructors and classmates and join course forums without
            switching tabs.
          </p>
        </div>
        <div>
          <CheckSquare size={28} className="text-lp-primary mb-4" />
          <h3 className="text-xl font-bold mb-2">Quizzes</h3>
          <p className="text-lp-muted leading-relaxed">
            Run interactive quizzes, allow multiple attempts and review
            results.
          </p>
        </div>
      </div>
    </section>
  );
};
