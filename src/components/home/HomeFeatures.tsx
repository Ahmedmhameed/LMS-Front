import { useTranslation } from "react-i18next";
import React from 'react';
import { Check, CircleDot, BookOpen, BarChart3, MessageSquare, CheckSquare } from 'lucide-react';

export const HomeFeatures: React.FC = () => {
  const { t } = useTranslation();
  return (
    <section
      id="features"
      className="py-16 md:py-24 max-w-7xl mx-auto px-5 sm:px-8 border-t border-lp-border scroll-mt-16"
    >
      <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
        <div>
          <h2 className="text-3xl font-bold mb-4">
            {t("ui.aiDraftsTheGradeTheTeacherDecides")}</h2>
          <p className="text-lg text-lp-muted mb-6 leading-relaxed">
            {t("ui.speedUpEvaluationWithoutLosingControlThe")}</p>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <Check size={20} className="text-lp-ai shrink-0 mt-0.5" />
              <span className="text-lp-text">
                {t("ui.aiSuggestsAScoreAndFeedbackFor")}</span>
            </li>
            <li className="flex items-start gap-3">
              <Check size={20} className="text-lp-ai shrink-0 mt-0.5" />
              <span className="text-lp-text">
                {t("ui.teachersApproveOrOverrideBeforeAnythingIs")}</span>
            </li>
            <li className="flex items-start gap-3">
              <Check size={20} className="text-lp-ai shrink-0 mt-0.5" />
              <span className="text-lp-text">
                {t("ui.studentsSeeGradesOnlyAfterRelease")}</span>
            </li>
          </ul>
        </div>

        <div
          className="bg-lp-surface border border-lp-border rounded-xl p-6 shadow-sm"
          aria-hidden="true"
        >
          <h4 className="font-medium mb-2">
            {t("ui.explainWhenYouWouldUseUsememoInstead")}</h4>
          <div className="bg-lp-surface-2 p-3 rounded text-sm text-lp-text mb-4 border border-lp-border">
            {t("ui.usememoIsForCachingTheResultOf")}</div>

          <div className="bg-lp-ai-soft border border-lp-ai/20 p-4 rounded-lg mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-lp-ai text-xs font-bold uppercase tracking-wider">
                <CircleDot size={12} />
                {t("ui.aiSuggestion")}</div>
              <bdi dir="ltr" className="font-mono font-bold text-lp-ai">4 / 5</bdi>
            </div>
            <p className="text-sm text-lp-ai">
              {t("ui.accurateDistinctionButLacksACodeExample")}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button className="bg-lp-primary text-lp-on-primary px-4 py-2 rounded font-medium text-sm w-full transition-colors hover:bg-lp-primary-hover focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 min-h-[44px]">
              {t("ui.approve")}</button>
            <button className="border border-lp-border-strong bg-lp-surface px-4 py-2 rounded font-medium text-sm w-full transition-colors hover:bg-lp-surface-2 focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 min-h-[44px]">
              {t("ui.overrideScore")}</button>
          </div>
        </div>
      </div>

      <div className="border-t border-lp-border pt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-10">
        <div>
          <BookOpen size={28} className="text-lp-primary mb-4" />
          <h3 className="text-xl font-bold mb-2">{t("ui.courses")}</h3>
          <p className="text-lp-muted leading-relaxed">
            {t("ui.createDiscoverAndManageCoursesInA")}</p>
        </div>
        <div>
          <BarChart3 size={28} className="text-lp-primary mb-4" />
          <h3 className="text-xl font-bold mb-2">{t("ui.gradebookAndAnalytics")}</h3>
          <p className="text-lp-muted leading-relaxed">
            {t("ui.trackPerformanceInOneGradebookSpotLearning")}</p>
        </div>
        <div>
          <MessageSquare size={28} className="text-lp-primary mb-4" />
          <h3 className="text-xl font-bold mb-2">{t("ui.integratedCommunication")}</h3>
          <p className="text-lp-muted leading-relaxed">
            {t("ui.messageInstructorsAndClassmatesAndJoinCourse")}</p>
        </div>
        <div>
          <CheckSquare size={28} className="text-lp-primary mb-4" />
          <h3 className="text-xl font-bold mb-2">{t("ui.quizzes")}</h3>
          <p className="text-lp-muted leading-relaxed">
            {t("ui.runInteractiveQuizzesAllowMultipleAttemptsAnd")}</p>
        </div>
      </div>
    </section>
  );
};
