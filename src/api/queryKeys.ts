export const teacherCoursesKey = () => ['teacher-courses'] as const;
export const teacherAssignmentsKey = () => ['teacher-assignments'] as const;
export const teacherSubmissionsKey = () => ['teacher-submissions'] as const;
export const teacherCourseKey = (courseId: number) => ['teacher-course', courseId] as const;
export const courseTopicsKey = (courseId: number) => ['course-topics', courseId] as const;
export const courseAssignmentsKey = (courseId: number) => ['course-assignments', courseId] as const;
export const assignmentSubmissionsKey = (assignmentId: number) => ['assignment-submissions', assignmentId] as const;
export const submissionReviewKey = (submissionId: number) => ['submission-review', submissionId] as const;
export const topicQuestionsKey = (topicId: number) => ['topic-questions', topicId] as const;
export const aiDraftsKey = (topicId: number) => ['ai-drafts', topicId] as const;
export const courseEnrollmentKey = (courseId: number) => ['course-enrollment', courseId] as const;
export const teacherAnalyticsKey = (courseId: number) => ['teacher-analytics', courseId] as const;
export const teacherAssignmentKey = (assignmentId: number) => ['teacher-assignment', assignmentId] as const;

export const studentCourseKey = (courseId: number) => ['student-course', courseId] as const;
export const studentAssignmentKey = (assignmentId: number) => ['student-assignment', assignmentId] as const;
export const studentCoursesKey = () => ['student-courses'] as const;
export const studentCourseCatalogKey = () => ['student-course-catalog'] as const;
export const studentAssignmentsKey = () => ['student-assignments'] as const;
export const studentSubmissionsKey = () => ['student-submissions'] as const;
export const submissionResultKey = (submissionId: number) => ['submission-result', submissionId] as const;
export const authMeKey = () => ['auth-me'] as const;
export const createSubmissionKey = (assignmentId: number) => ['create-submission', assignmentId] as const;
export const takeAssignmentKey = (assignmentId: number) => ['take-assignment', assignmentId] as const;

export const adminUsersKey = (page: number) => ['admin-users', page] as const;
export const adminAnalyticsKey = () => ['admin-analytics'] as const;
export const adminOverviewKey = () => ['admin-overview'] as const;
export const adminAiSettingsKey = () => ['admin-ai-settings'] as const;
export const adminActivityLogKey = (page: number, category: string) => ['admin-activity-log', page, category] as const;

export const messagingUserSearchKey = (query: string) => ['messaging-user-search', query] as const;
