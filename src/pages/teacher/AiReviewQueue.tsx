import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { teacherCoursesKey } from '../../api/queryKeys';
import { AiDraftQueue } from './AiDraftQueue';
import { Panel } from '../../components/ui/Panel';
import { SignalDot } from '../../components/ui/SignalDot';

interface Topic {
  id: number;
  course_id: number;
  title: string;
  curriculum_text: string | null;
  curriculum_file_path: string | null;
  extraction_status: string | null;
  created_at: string;
  updated_at: string;
  course_name?: string;
}

const extractionStatusLabels: Readonly<Partial<Record<string, string>>> = {
  pending: "ui.pending",
  processing: "ui.processing",
  completed: "ui.completed",
  failed: "shared.extractionFailed",
};

export function AiReviewQueue() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);

  const { data: coursesData, isLoading: coursesLoading } = useQuery({
    queryKey: teacherCoursesKey(),
    queryFn: () => callApi('GET', '/teacher/courses', { token }),
  });

  const courses = (coursesData?.data ?? []) as { id: number; name: string; topics_count: number }[];

  const { data: topicsData, isLoading: topicsLoading } = useQuery({
    queryKey: ['teacher-all-topics'],
    queryFn: async () => {
      if (!courses.length) return { data: [] };
      const promises = courses.map(course =>
        callApi('GET', `/courses/${course.id}/topics`, { token }).catch(() => ({ data: [] }))
      );
      const results = await Promise.all(promises);
      const allTopics = results.flatMap((result, index) => {
        const topicList = (result as { data: Topic[] }).data ?? [];
        return topicList.map((topic: Topic) => ({
          ...topic,
          course_name: courses[index]?.name,
        }));
      });
      return { data: allTopics };
    },
    enabled: courses.length > 0,
  });

  const topics = (topicsData?.data ?? []) as Topic[];

  if (coursesLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <Panel variant="subtle" className="p-8 text-center font-sans">
        <p className="text-xs font-mono text-muted">{t("ui.noCoursesFoundCreateACourseFirst")}</p>
      </Panel>
    );
  }

  if (selectedTopicId) {
    return (
      <div className="space-y-6 font-sans">
        <button
          onClick={() => setSelectedTopicId(null)}
          className="text-xs font-mono text-muted hover:text-text flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          {t("ui.backToAllTopics")}
        </button>
        <AiDraftQueue topicId={selectedTopicId} />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-text">{t("ui.reviewQueueAiCalibration")}</h2>
          <p className="text-sm text-muted mt-1">{t("ui.selectACourseModuleTopicToValidate")}</p>
        </div>
        <div className="flex items-center gap-2 bg-accent-teal/10 border border-accent-teal/20 px-3 py-1 rounded-[9999px] text-xs font-mono text-accent-teal">
          <SignalDot status="unconfirmed" size="sm" pulse />
          <span>{topics.length} {t("ui.topicModulesActive")}</span>
        </div>
      </div>

      {topicsLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : topics.length === 0 ? (
        <Panel variant="subtle" className="p-8 text-center font-sans">
          <p className="text-xs font-mono text-muted">{t("ui.noTopicsConfiguredYetAddTopicsTo")}</p>
        </Panel>
      ) : (
        <div className="space-y-3">
          {topics.map(topic => (
            <Panel
              key={topic.id}
              variant="default"
              className="p-4 hover:border-primary-light/40 transition-all cursor-pointer group"
              onClick={() => setSelectedTopicId(topic.id)}
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-primary-light font-semibold">{topic.course_name}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-[4px] bg-surface-tint text-text-secondary border border-border-strong capitalize">
                      {topic.extraction_status
                        ? t(extractionStatusLabels[topic.extraction_status] ?? "shared.notAvailable", { defaultValue: topic.extraction_status })
                        : t("ui.ready")}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-base text-text group-hover:text-primary-light transition-colors">
                    {topic.title}
                  </h3>
                </div>
                <ChevronRight className="w-5 h-5 text-subtle group-hover:text-primary-light transition-colors shrink-0 rtl:rotate-180" />
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
