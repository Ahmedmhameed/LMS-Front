const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/ForumList.tsx');
let content = fs.readFileSync(filePath, 'utf-8');

// 1. Imports
content = content.replace(
  "import React, { useEffect, useState } from 'react';",
  "import React, { useState } from 'react';\nimport { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';"
);

// 2. State
content = content.replace(
  /const \[forums, setForums\].*?const \[searching, setSearching\] = useState\(false\);/s,
  `const queryClient = useQueryClient();
  const [selectedForum, setSelectedForum] = useState<Forum | null>(null);
  const [selectedThread, setSelectedThread] = useState<ForumThread | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');`
);

// 3. Fetching logic
content = content.replace(
  /\/\/ Fetch Forums.*?\/\/ Create Forum/s,
  `// Fetch Forums
  const { data: forums = [], isLoading: loadingForums } = useQuery({
    queryKey: ['forums', courseId],
    queryFn: async () => {
      const res = await callApi('GET', \`/courses/\${courseId}/forums\`, { token });
      const list = (res.data as { data?: Forum[] }).data || (res.data as Forum[]);
      return Array.isArray(list) ? list : [];
    },
    enabled: !!courseId && !!token,
  });

  const { data: searchResults, isFetching: searching } = useQuery({
    queryKey: ['forums', courseId, 'search', activeSearch],
    queryFn: async () => {
      const res = await callApi('GET', \`/courses/\${courseId}/forums/search?q=\${encodeURIComponent(activeSearch)}\`, { token });
      const list = (res.data as { data?: ForumThread[] }).data || (res.data as ForumThread[]);
      return Array.isArray(list) ? list : [];
    },
    enabled: !!courseId && !!token && activeSearch.length >= 2,
  });

  const { data: threads = [] } = useQuery({
    queryKey: ['forum-threads', selectedForum?.id],
    queryFn: async () => {
      const res = await callApi('GET', \`/forums/\${selectedForum!.id}/threads\`, { token });
      const list = (res.data as { data?: ForumThread[] }).data || (res.data as ForumThread[]);
      return Array.isArray(list) ? list : [];
    },
    enabled: !!token && !!selectedForum,
  });

  const { data: posts = [] } = useQuery({
    queryKey: ['thread-posts', selectedThread?.id],
    queryFn: async () => {
      const res = await callApi('GET', \`/threads/\${selectedThread!.id}/posts\`, { token });
      const list = (res.data as { data?: ForumPost[] }).data || (res.data as ForumPost[]);
      return Array.isArray(list) ? list : [];
    },
    enabled: !!token && !!selectedThread,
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

  const openThread = (thread: ForumThread) => {
    setSelectedThread(thread);
  };

  // Create Forum`
);

// 4. Mutations
content = content.replace(
  /const handleCreateForum = async.*?if \(loading\) {/s,
  `const createForumMut = useMutation({
    mutationFn: async () => {
      if (!token || !forumTitle.trim()) throw new Error('Missing data');
      const res = await callApi('POST', \`/courses/\${courseId}/forums\`, {
        token,
        body: { title: forumTitle, description: forumDesc },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forums', courseId] });
      setShowForumModal(false);
      setForumTitle('');
      setForumDesc('');
    },
    onError: (err: Error) => alert(err.message),
  });
  const handleCreateForum = (e: React.FormEvent) => { e.preventDefault(); createForumMut.mutate(); };

  const createThreadMut = useMutation({
    mutationFn: async () => {
      if (!token || !selectedForum || !threadTitle.trim() || !threadBody.trim()) throw new Error('Missing data');
      const res = await callApi('POST', \`/forums/\${selectedForum.id}/threads\`, {
        token,
        body: { title: threadTitle, body: threadBody },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forum-threads', selectedForum?.id] });
      queryClient.invalidateQueries({ queryKey: ['forums', courseId] });
      setShowThreadModal(false);
      setThreadTitle('');
      setThreadBody('');
    },
    onError: (err: Error) => alert(err.message),
  });
  const handleCreateThread = (e: React.FormEvent) => { e.preventDefault(); createThreadMut.mutate(); };

  const replyMut = useMutation({
    mutationFn: async () => {
      if (!token || !selectedThread || !replyBody.trim()) throw new Error('Missing data');
      const res = await callApi('POST', \`/threads/\${selectedThread.id}/posts\`, {
        token,
        body: { body: replyBody },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['thread-posts', selectedThread?.id] });
      queryClient.invalidateQueries({ queryKey: ['forum-threads', selectedForum?.id] });
      setReplyBody('');
    },
    onError: (err: Error) => alert(err.message),
  });
  const handlePostReply = (e: React.FormEvent) => { e.preventDefault(); replyMut.mutate(); };

  const toggleLockMut = useMutation({
    mutationFn: async (thread: ForumThread) => {
      const res = await callApi('POST', \`/threads/\${thread.id}/lock\`, { token: token! });
      if (res.error) throw new Error(res.error);
      return thread;
    },
    onSuccess: (thread) => {
      queryClient.invalidateQueries({ queryKey: ['forum-threads', selectedForum?.id] });
      if (selectedThread?.id === thread.id) {
        setSelectedThread(prev => prev ? { ...prev, is_locked: !prev.is_locked, status: !prev.is_locked ? 'locked' : 'open' } : null);
      }
    }
  });
  const handleToggleLock = (thread: ForumThread) => toggleLockMut.mutate(thread);

  const togglePinMut = useMutation({
    mutationFn: async (thread: ForumThread) => {
      const res = await callApi('POST', \`/threads/\${thread.id}/pin\`, { token: token! });
      if (res.error) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forum-threads', selectedForum?.id] });
    }
  });
  const handleTogglePin = (thread: ForumThread) => togglePinMut.mutate(thread);

  const archiveMut = useMutation({
    mutationFn: async (thread: ForumThread) => {
      const res = await callApi('POST', \`/threads/\${thread.id}/archive\`, { token: token! });
      if (res.error) throw new Error(res.error);
      return thread;
    },
    onSuccess: (thread) => {
      queryClient.invalidateQueries({ queryKey: ['forum-threads', selectedForum?.id] });
      if (selectedThread?.id === thread.id) {
        setSelectedThread(prev => prev ? { ...prev, status: 'archived', is_locked: true } : null);
      }
    }
  });
  const handleArchiveThread = (thread: ForumThread) => archiveMut.mutate(thread);

  const deletePostMut = useMutation({
    mutationFn: async (post: ForumPost) => {
      const res = await callApi('DELETE', \`/posts/\${post.id}\`, { token: token! });
      if (res.error) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['thread-posts', selectedThread?.id] });
      queryClient.invalidateQueries({ queryKey: ['forum-threads', selectedForum?.id] });
    }
  });
  const handleDeletePost = (post: ForumPost) => {
    if (confirm('Are you sure you want to delete this reply?')) deletePostMut.mutate(post);
  };

  if (loadingForums) {`
);

// 5. Some variable tweaks in UI
content = content.replace(
  "disabled={submittingReply || !replyBody.trim()}",
  "disabled={replyMut.isPending || !replyBody.trim()}"
);

content = content.replace(
  "if (selectedThread && (selectedForum || searchResults)) {",
  "if (selectedThread && (selectedForum || activeSearch)) {"
);

content = content.replace(
  "if (selectedForum || searchResults !== null) {",
  "if (selectedForum || activeSearch) {"
);

content = content.replace(
  "const threadList = searchResults !== null ? searchResults : threads;",
  "const threadList = activeSearch && searchResults ? searchResults : threads;"
);

content = content.replace(
  "{searchResults !== null ? `Search Results for \"${searchQuery}\"` : selectedForum?.title}",
  "{activeSearch ? `Search Results for \"${activeSearch}\"` : selectedForum?.title}"
);

content = content.replace(
  "searchResults !== null",
  "activeSearch"
);

content = content.replace(
  "searchResults === null",
  "!activeSearch"
);

fs.writeFileSync(filePath, content);
console.log('ForumList updated');
