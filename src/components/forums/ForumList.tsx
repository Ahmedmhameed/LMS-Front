import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../api/client';
import { MessageSquare, ArrowLeft, Plus } from 'lucide-react';

import type { Forum, ForumThread } from '../../types';

import { ForumSearch } from './ForumSearch';
import { ForumItem } from './ForumItem';
import { ThreadList } from './ThreadList';
import { ThreadView } from './ThreadView';
import { CreateForumDialog } from './CreateForumDialog';
import { CreateThreadDialog } from './CreateThreadDialog';

interface ForumListProps {
  courseId: number;
  isTeacher: boolean;
}

export const ForumList: React.FC<ForumListProps> = ({ courseId, isTeacher }) => {
  const { t } = useTranslation();
  const { token, user: currentUser } = useAuth();

  const [selectedForum, setSelectedForum] = useState<Forum | null>(null);
  const [selectedThread, setSelectedThread] = useState<ForumThread | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');

  // Modal State
  const [showForumModal, setShowForumModal] = useState(false);
  const [showThreadModal, setShowThreadModal] = useState(false);

  // Fetch Forums
  const { data: forums = [], isLoading: loadingForums } = useQuery({
    queryKey: ['forums', courseId],
    queryFn: async () => {
      const res = await callApi('GET', `/courses/${courseId}/forums`, { token });
      const list = (res.data as { data?: Forum[] }).data || (res.data as Forum[]);
      return Array.isArray(list) ? list : [];
    },
    enabled: !!courseId && !!token,
  });

  const { data: searchResults, isFetching: searching } = useQuery({
    queryKey: ['forums', courseId, 'search', activeSearch],
    queryFn: async () => {
      const res = await callApi('GET', `/courses/${courseId}/forums/search?q=${encodeURIComponent(activeSearch)}`, { token });
      const list = (res.data as { data?: ForumThread[] }).data || (res.data as ForumThread[]);
      return Array.isArray(list) ? list : [];
    },
    enabled: !!courseId && !!token && activeSearch.length >= 2,
  });

  const { data: threads = [] } = useQuery({
    queryKey: ['forum-threads', selectedForum?.id],
    queryFn: async () => {
      const res = await callApi('GET', `/forums/${selectedForum!.id}/threads`, { token });
      const list = (res.data as { data?: ForumThread[] }).data || (res.data as ForumThread[]);
      return Array.isArray(list) ? list : [];
    },
    enabled: !!token && !!selectedForum,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || searchQuery.length < 2) return;
    setActiveSearch(searchQuery);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setActiveSearch('');
  };

  const openForum = (forum: Forum) => {
    setSelectedForum(forum);
    setSelectedThread(null);
    setActiveSearch('');
    setSearchQuery('');
  };

  if (loadingForums) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  // LEVEL 3: Thread Posts Detail View
  if (selectedThread && (selectedForum || activeSearch)) {
    return (
      <ThreadView
        thread={selectedThread}
        forumId={selectedForum?.id}
        onBack={() => setSelectedThread(null)}
        isTeacher={isTeacher}
        currentUser={currentUser}
        onThreadUpdated={(updatedThread) => setSelectedThread(updatedThread)}
      />
    );
  }

  // LEVEL 2: Forum Threads / Search Results View
  if (selectedForum || activeSearch) {
    const threadList = activeSearch && searchResults ? searchResults : threads;

    return (
      <div className="space-y-6">
        <button
          onClick={() => {
            setSelectedForum(null);
            clearSearch();
          }}
          className="text-xs font-semibold text-muted hover:text-action-link dark:hover:text-action-link flex items-center gap-1 transition"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" /> {t("ui.backToForumsList")}
        </button>

        <div className="flex justify-between items-center bg-surface-elevated p-5 rounded-xl border border-border shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-text">
              {activeSearch ? `Search Results for "${activeSearch}"` : selectedForum?.title}
            </h2>
            <p className="text-xs text-muted">
              {activeSearch
                ? `Found ${threadList.length} matching discussion threads.`
                : selectedForum?.description || t("ui.discussCourseTopicsAndAskQuestions")}
            </p>
          </div>

          {selectedForum && !activeSearch && (
            <button
              onClick={() => setShowThreadModal(true)}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" /> {t("ui.startDiscussionThread")}
            </button>
          )}
        </div>

        <ThreadList threadList={threadList} openThread={setSelectedThread} />

        {showThreadModal && selectedForum && (
          <CreateThreadDialog
            courseId={courseId}
            forumId={selectedForum.id}
            onClose={() => setShowThreadModal(false)}
            onSuccess={() => {
              setShowThreadModal(false);
              openForum(selectedForum);
            }}
          />
        )}
      </div>
    );
  }

  // LEVEL 1: Course Forums List with Search Bar
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-surface-elevated p-5 rounded-xl border border-border shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-50 dark:bg-brand-500/20 text-action-link dark:text-action-link rounded-lg">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-text text-lg">{t("ui.courseDiscussionForums")}</h3>
            <p className="text-xs text-muted">{t("ui.participateInCourseTopicDiscussionsAndPeer")}</p>
          </div>
        </div>

        <ForumSearch
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          handleSearch={handleSearch}
          clearSearch={clearSearch}
          searching={searching}
          isTeacher={isTeacher}
          setShowForumModal={setShowForumModal}
        />
      </div>

      {forums.length === 0 ? (
        <div className="text-center p-12 bg-surface rounded-xl border border-dashed border-tone-300 dark:border-border">
          <MessageSquare className="w-10 h-10 text-text-secondary dark:text-text-muted mx-auto mb-2" />
          <p className="text-muted font-medium text-sm">{t("ui.noDiscussionForumsSetUpForThis")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {forums.map(forum => (
            <ForumItem key={forum.id} forum={forum} openForum={openForum} />
          ))}
        </div>
      )}

      {showForumModal && (
        <CreateForumDialog
          courseId={courseId}
          onClose={() => setShowForumModal(false)}
        />
      )}
    </div>
  );
};
