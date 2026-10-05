export interface AuthState {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    roles: string[];
  };
}

export interface UserProfile {
  avatar?: string | null;
  institution?: string | null;
  department?: string | null;
  bio?: string | null;
}

export interface User {
  id: number;
  name: string;
  email: string;
  roles: string[];
  profile?: UserProfile | null;
}

export interface Course {
  id: number;
  name: string;
  code?: string;
  description?: string | null;
  status: string;
  teacher_id?: number | null;
  teacher?: { id: number; name: string; email: string } | null;
  students_count?: number;
  assignments_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type UserRole = 'student' | 'teacher' | 'admin';

export interface Question {
  id: number;
  topic_id: number;
  created_by: number;
  type: string;
  prompt: string;
  options?: Record<string, string> | string[];
  correct_option?: string | null;
  model_answer?: string | null;
  rubric?: string[] | null;
  points: number;
  difficulty?: string | null;
  source?: string;
  status?: string;
}

export interface Answer {
  id: number;
  submission_id: number;
  question_id: number;
  answer_text: string | null;
  selected_option: string | null;
  ai_score: number | null;
  ai_feedback: string | null;
  final_score: number | null;
  graded_by: string | null;
}

export interface LMSResource {
  id: number;
  module_id: number;
  lesson_id?: number | null;
  title: string;
  type: 'file' | 'url' | 'page';
  file_name: string | null;
  file_size: number | null;
  mime_type: string | null;
  download_url: string | null;
  external_url: string | null;
  content_html: string | null;
  order: number;
  status?: 'draft' | 'published' | 'archived';
  is_visible: boolean;
  created_at: string;
}

export interface LMSLesson {
  id: number;
  module_id: number;
  title: string;
  description: string | null;
  content: string | null;
  type: 'text' | 'video' | 'audio' | 'document' | 'link' | 'embed' | 'mixed';
  order: number;
  status: 'draft' | 'published' | 'archived';
  is_visible: boolean;
  is_required: boolean;
  estimated_duration_minutes: number | null;
  video_url: string | null;
  embed_code: string | null;
  is_completed?: boolean;
  resources?: LMSResource[];
  created_at: string;
  updated_at: string;
}

export interface LMSModule {
  id: number;
  course_id: number;
  title: string;
  description: string | null;
  order: number;
  status?: 'draft' | 'published' | 'archived';
  is_visible: boolean;
  lessons?: LMSLesson[];
  resources: LMSResource[];
  created_at: string;
}

export interface CourseEnrollmentCode {
  id: number;
  course_id: number;
  code: string;
  expires_at: string | null;
  max_uses: number | null;
  uses_count: number;
  is_active: boolean;
  is_valid: boolean;
  created_at: string;
}

export interface AnalyticsResponseData {
  range: { from: string; to: string; course_id: number | null } | null;
  stats: { users: number; courses: number } | null;
  ai_metrics: {
    ai_graded: number;
    overridden: number;
    override_rate: number;
    avg_latency: number | null;
  } | null;
  course_override_rates: Array<{
    name: string;
    ai_graded: number;
    rate: number;
  }>;
  time_series: Array<{ label: string; count: number }>;
  courses: Array<{ id: number; name: string }>;
}

export interface AnalyticsResponse {
  data: AnalyticsResponseData;
}

export interface AiSettingsData {
  primary_model: string;
  fallback_model: string;
  timeout_ms: number;
  max_retries: number;
  token_limit: number;
  temperature: number;
  grading_mode: string;
}

export interface AiSettingsHealth {
  healthy: boolean;
  latency_ms: number | null;
  error: string | null;
  checked_at: string;
}

export interface AiSettingsResponse {
  data: AiSettingsData;
  models: Record<string, { provider: string; id: string; label: string }>;
  health: AiSettingsHealth;
}

export interface Quiz {
  id: number;
  course_id: number;
  teacher_id: number;
  title: string;
  description: string | null;
  duration_minutes: number;
  available_from: string | null;
  available_until: string | null;
  max_attempts: number;
  passing_grade_percent: number;
  shuffle_questions: boolean;
  shuffle_answers: boolean;
  status: 'draft' | 'published';
  grade_weight: number;
  created_at: string;
  updated_at: string;
  questions?: Question[];
}

export interface QuizAttemptAnswer {
  id: number;
  quiz_attempt_id: number;
  question_id: number;
  answer_text: string | null;
  selected_option: string | null;
  ai_score: number | null;
  ai_feedback: string | null;
  final_score: number | null;
  graded_by: string | null;
}

export interface QuizAttempt {
  id: number;
  quiz_id: number;
  student_id: number;
  attempt_number: number;
  status: 'in_progress' | 'submitted' | 'expired' | 'graded' | 'released';
  started_at: string;
  expires_at: string;
  submitted_at: string | null;
  total_score: number;
  answers_pending_ai: number;
  question_order?: number[];
  answers?: QuizAttemptAnswer[];
  quiz?: Quiz;
}

export interface GradeCategory {
  id: number;
  course_id: number;
  title: string;
  weight: number;
  parent_id: number | null;
  order: number;
}

export interface GradeItem {
  id: number;
  course_id: number;
  grade_category_id: number | null;
  title: string;
  item_type: 'assignment' | 'quiz' | 'manual';
  item_id: number | null;
  max_points: number;
  weight: number;
  is_hidden: boolean;
  is_released: boolean;
}

export interface StudentGrade {
  id: number;
  grade_item_id: number;
  student_id: number;
  calculated_score: number | null;
  override_score: number | null;
  override_reason: string | null;
  override_by: number | null;
  is_released: boolean;
  effective_score: number | null;
}

export interface CourseGradebookData {
  course_id: number;
  overall_percent: number;
  letter_grade: string;
  categories: GradeCategory[];
  items: Array<GradeItem & { score: number | null; max_points: number; letter: string }>;
}

export interface TeacherGradebookMatrixData {
  students: Array<{ id: number; name: string; email: string }>;
  categories: GradeCategory[];
  grade_items: GradeItem[];
  matrix: Record<number, Record<number, StudentGrade>>;
  totals: Record<number, { overall_percent: number; letter_grade: string }>;
}

export interface ActivityCompletion {
  id: number;
  student_id: number;
  course_id: number;
  completable_type: string;
  completable_id: number;
  status: 'not_started' | 'in_progress' | 'completed';
  completed_at: string | null;
  is_manual: boolean;
}

export interface CourseProgressData {
  completed_count: number;
  required_count: number;
  progress_percent: number;
  is_completed: boolean;
}

export interface StudentProgressRecord {
  student_id: number;
  name: string;
  email: string;
  completed_count: number;
  required_count: number;
  progress_percent: number;
  is_completed: boolean;
  last_activity_at: string | null;
}

export interface Announcement {
  id: number;
  course_id: number;
  author_id: number;
  author_name: string;
  title: string;
  body: string;
  status: 'draft' | 'published' | 'scheduled';
  published_at: string | null;
  scheduled_at: string | null;
  is_read: boolean;
  created_at: string;
  updated_at: string;
}

export interface Forum {
  id: number;
  course_id: number;
  title: string;
  description: string | null;
  is_pinned: boolean;
  threads_count: number;
  created_at: string;
}

export interface ForumThread {
  id: number;
  forum_id: number;
  author_id: number;
  author_name: string;
  title: string;
  body: string;
  is_pinned: boolean;
  is_locked: boolean;
  status?: 'open' | 'locked' | 'archived';
  posts_count: number;
  latest_post_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ForumPost {
  id: number;
  thread_id: number;
  author_id: number;
  author_name: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface CalendarEvent {
  id: string;
  source_type: 'assignment' | 'quiz' | 'announcement' | 'course_event';
  source_id: number;
  course_id: number;
  course_name: string;
  title: string;
  description: string | null;
  event_type: string;
  starts_at: string;
  ends_at: string;
  url: string;
}

export interface NotificationItem {
  id: string;
  type: string | null;
  title?: string;
  message: string;
  url: string | null;
  read_at: string | null;
  created_at: string;
}

// Phase 4 Types
export interface SubmissionFile {
  id: number;
  submission_version_id: number;
  original_name: string;
  mime_type: string;
  size: number;
  download_url: string;
  created_at: string;
}

export interface SubmissionVersion {
  id: number;
  submission_id: number;
  version_number: number;
  submission_text: string | null;
  submitted_at: string;
  is_late: boolean;
  late_duration_minutes: number;
  applied_penalty_points: number;
  status: string;
  files?: SubmissionFile[];
  rubric_grade?: {
    id: number;
    total_score: number;
    graded_at: string;
    items: Array<{
      criterion_name: string;
      level_name: string;
      points_awarded: number;
      feedback: string | null;
    }>;
  };
  created_at: string;
}

export interface RubricLevel {
  id?: number;
  name: string;
  description?: string | null;
  points: number;
  position?: number;
}

export interface RubricCriterion {
  id?: number;
  name: string;
  description?: string | null;
  weight: number;
  position?: number;
  levels: RubricLevel[];
}

export interface Rubric {
  id: number;
  course_id: number;
  assignment_id: number | null;
  name: string;
  description: string | null;
  criteria: RubricCriterion[];
  created_at?: string;
}

export interface GroupMember {
  id: number;
  name: string;
  email: string;
}

export interface Group {
  id: number;
  course_id: number;
  name: string;
  description: string | null;
  members_count: number;
  members?: GroupMember[];
  created_at?: string;
}

export interface AssignmentExtension {
  id: number;
  assignment_id: number;
  student_id: number | null;
  student_name?: string;
  group_id: number | null;
  group_name?: string;
  extended_due_at: string;
  reason: string | null;
  created_by: number;
  creator_name?: string;
  created_at: string;
}

export interface QuestionImportPreview {
  total_questions: number;
  valid_questions: number;
  invalid_questions: number;
  questions: Array<{
    index: number;
    prompt: string;
    type: string;
    points: number;
    options?: Record<string, string> | null;
    correct_option?: string | null;
    status: 'valid' | 'invalid';
    errors?: string[];
    warnings?: string[];
  }>;
  errors: string[];
}

export interface BulkEnrollmentReport {
  total_rows?: number;
  ready_to_enroll?: number;
  already_enrolled?: number;
  invalid_rows?: number;
  enrolled?: number;
  created_users?: number;
  failed?: number;
  rows?: Array<{
    row: number;
    email: string;
    name: string;
    status: string;
    message: string;
  }>;
}

// Phase 6 Messaging & Discussion Types
export interface ConversationParticipant {
  id: number;
  conversation_id: number;
  user_id: number;
  user?: User;
  last_read_at: string | null;
  joined_at: string | null;
}

export interface Message {
  id: number;
  conversation_id: number;
  sender_id: number;
  sender?: User;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: number;
  course_id: number | null;
  type: 'direct' | 'group' | 'course';
  title: string | null;
  created_by: number;
  participants: ConversationParticipant[];
  messages?: Message[];
  created_at: string;
  updated_at: string;
}

export interface MessagingSearchUser {
  id: number;
  name: string;
  email: string;
}

export interface DiscussionAnalytics {
  total_threads_count: number;
  total_replies_count: number;
  active_participants_count: number;
  unengaged_students_count: number;
  unengaged_students: Array<{
    student_id: number;
    student_name: string;
    student_email: string;
  }>;
  student_participation: Array<{
    student_id: number;
    student_name: string;
    student_email: string;
    threads_count: number;
    posts_count: number;
    total_engagements: number;
    last_active_at: string | null;
  }>;
}

// Phase 8 Course Lifecycle, Completion & Certificate Types
export type CourseLifecycleStatus = 'draft' | 'published' | 'archived';
export type StudentEnrollmentStatus = 'pending' | 'active' | 'suspended' | 'cancelled' | 'completed';

export interface Certificate {
  id: number;
  certificate_number: string;
  student_id: number;
  course_id: number;
  completion_id: number;
  student_name: string;
  course_name: string;
  issued_at: string;
  status: 'active' | 'revoked';
  revoked_at: string | null;
  revocation_reason: string | null;
  download_url: string;
  verification_url: string;
}

export interface CourseCompletion {
  id: number;
  student_id: number;
  course_id: number;
  completed_at: string;
  final_grade_percent: number;
  final_letter_grade: string;
  requirements_snapshot: {
    progress_percent: number;
    required_progress_percent: number;
    grade_percent: number;
    required_grade_percent: number | null;
    letter_grade: string;
    missing_requirements: string[];
  };
  student?: { id: number; name: string; email: string };
  course?: { id: number; name: string; code: string };
  certificate?: Certificate;
}

export interface CompletionEligibility {
  is_eligible: boolean;
  progress_percent: number;
  required_progress_percent: number;
  grade_percent: number;
  required_grade_percent: number | null;
  letter_grade: string;
  progress_satisfied: boolean;
  grade_satisfied: boolean;
  missing_requirements: string[];
}

export interface PublicCertificateVerification {
  is_valid: boolean;
  certificate_number?: string;
  student_name?: string;
  course_name?: string;
  issued_at?: string;
  status?: string;
  revoked_at?: string | null;
  revocation_reason?: string | null;
  message?: string;
}

