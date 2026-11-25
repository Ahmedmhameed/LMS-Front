import { useTranslation } from "react-i18next";
import { GraduationCap, LayoutDashboard, ShieldCheck } from 'lucide-react';

const roles = [
  {
    title: "ui.students",
    tagline: 'Learn and track progress.',
    description: "ui.aUnifiedSpaceToAccessLessonsSubmit",
    icon: GraduationCap,
    colorClass: 'text-[var(--primary-main)]',
  },
  {
    title: "ui.teachers",
    tagline: 'Create, teach, grade, and analyze.',
    description: "ui.powerfulToolsToDesignCoursesGradeEfficiently",
    icon: LayoutDashboard,
    colorClass: 'text-[var(--signal-teal)]',
  },
  {
    title: "ui.administrators",
    tagline: 'Manage the learning environment.',
    description: "ui.comprehensiveOversightToManageUsersConfigurePlatform",
    icon: ShieldCheck,
    colorClass: 'text-[var(--graphite-700)] dark:text-[var(--graphite-300)]',
  }
];

export function HomeRoles() {
  const { t } = useTranslation();
  return (
    <section id="roles" className="py-24 bg-[var(--surface-1)] border-t border-[var(--border-subtle)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-20">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-[var(--graphite-900)] tracking-tight mb-4 text-balance">
            {t("ui.forEveryoneInvolvedInLearning")}</h2>
          <p className="text-[var(--graphite-600)] dark:text-[var(--graphite-400)] text-lg text-balance">
            {t("ui.whetherYouAreDeliveringKnowledgeAcquiringIt")}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-12 lg:gap-16">
          {roles.map((role, index) => {
            const Icon = role.icon;
            return (
              <div key={index} className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-[var(--surface-0)] shadow-sm border border-[var(--border-subtle)] mb-6">
                  <Icon size={28} className={role.colorClass} />
                </div>
                <h3 className="text-xl font-bold text-[var(--graphite-900)] mb-1">{t(role.title)}</h3>
                <p className="text-sm font-medium text-[var(--primary-main)] mb-3">{t(role.tagline)}</p>
                <p className="text-[var(--graphite-600)] dark:text-[var(--graphite-400)] text-sm leading-relaxed max-w-xs">
                  {t(role.description)}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
