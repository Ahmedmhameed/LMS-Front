import { Routes, Route, Navigate, useParams } from "react-router-dom";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";
import { useRole } from "./hooks/useRole";
import { AdminLayout } from "./layouts/AdminLayout";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import { HomePage } from "./pages/HomePage";
import { StudentDashboard } from "./pages/student/StudentDashboard";
import { StudentCourses } from "./pages/student/StudentCourses";
import { StudentAssignments } from "./pages/student/StudentAssignments";
import { StudentSubmissions } from "./pages/student/StudentSubmissions";
import { StudentProfile } from "./pages/student/StudentProfile";
import { CourseDetail } from "./pages/student/CourseDetail";
import { AssignmentDetail } from "./pages/student/AssignmentDetail";
import { TakeAssignment } from "./pages/student/TakeAssignment";
import { TakeQuiz } from "./pages/student/TakeQuiz";
import { StudentGradebook } from "./pages/student/StudentGradebook";
import { GradebookMatrix } from "./components/gradebook/GradebookMatrix";
import { CalendarPage } from "./pages/CalendarPage";
import { SubmissionResult } from "./pages/student/SubmissionResult";
import { TeacherDashboard } from "./pages/teacher/TeacherDashboard";
import { TeacherCourses } from "./pages/teacher/TeacherCourses";
import { TeacherCourseDetail } from "./pages/teacher/TeacherCourseDetail";
import { TeacherAssignments } from "./pages/teacher/TeacherAssignments";
import { TeacherAssignmentDetail } from "./pages/teacher/TeacherAssignmentDetail";
import { TeacherSubmissions } from "./pages/teacher/TeacherSubmissions";
import { SubmissionReviewDetail } from "./pages/teacher/SubmissionReviewDetail";
import { AiReviewQueue } from "./pages/teacher/AiReviewQueue";
import { TeacherProfile } from "./pages/teacher/TeacherProfile";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminUsers } from "./pages/admin/AdminUsers";
import { AdminProfile } from "./pages/admin/AdminProfile";
import { AdminAnalytics } from "./pages/admin/AdminAnalytics";
import { AdminSettings } from "./pages/admin/AdminSettings";
import { AdminActivityLog } from "./pages/admin/AdminActivityLog";
import { AdminCoursesPage } from "./pages/admin/AdminCoursesPage";
import { AdminAssignmentsPage } from "./pages/admin/AdminAssignmentsPage";
import { AdminSubmissionsPage } from "./pages/admin/AdminSubmissionsPage";

import { LessonViewer } from "./components/LessonViewer";

export default function App() {
  return (
    <ErrorBoundary scope="global">
      <Routes>
        <Route
          path="/login"
          element={<HomePage />}
        />
        <Route
          path="/register"
          element={<HomePage />}
        />

        <Route
          path="/"
          element={<HomePage />}
        />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="dashboard"
            element={<Dashboard />}
          />
        <Route
          path="courses"
          element={<CourseListPage />}
        />
        <Route
          path="courses/:courseId"
          element={<CourseDetailPage />}
        />
        <Route
          path="courses/:courseId/lessons/:lessonId"
          element={<LessonViewer />}
        />
        <Route
          path="assignments"
          element={<AssignmentListPage />}
        />
        <Route
          path="assignments/:assignmentId"
          element={<AssignmentDetailPage />}
        />
        <Route
          path="assignments/:assignmentId/take"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <TakeAssignmentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="quizzes/:quizId/take"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <TakeQuizPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="courses/:courseId/gradebook"
          element={<GradebookPage />}
        />
        <Route
          path="calendar"
          element={<CalendarPageWrapper />}
        />
        <Route
          path="submissions/:submissionId/results"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <SubmissionResult />
            </ProtectedRoute>
          }
        />
        <Route
          path="submissions/:submissionId/review"
          element={
            <ProtectedRoute allowedRoles={["teacher", "admin"]}>
              <SubmissionReviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="submissions"
          element={<SubmissionListPage />}
        />
        <Route
          path="ai-review"
          element={
            <ProtectedRoute allowedRoles={["teacher", "admin"]}>
              <AiReviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="profile"
          element={<ProfilePage />}
        />
      </Route>

      {/* Admin Layout */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route
          path="admin"
          element={<AdminDashboardPage />}
        />
        <Route
          path="admin/courses"
          element={<AdminCoursesPage />}
        />
        <Route
          path="admin/assignments"
          element={<AdminAssignmentsPage />}
        />
        <Route
          path="admin/submissions"
          element={<AdminSubmissionsPage />}
        />
        <Route
          path="admin/calendar"
          element={<AdminCalendarPage />}
        />
        <Route
          path="admin/users"
          element={<AdminUsersPage />}
        />
        <Route
          path="admin/analytics"
          element={<AdminAnalyticsPage />}
        />
        <Route
          path="admin/settings"
          element={<AdminSettingsPage />}
        />
        <Route
          path="admin/activity-log"
          element={<AdminActivityLogPage />}
        />
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />
    </Routes>
    </ErrorBoundary>
  );
}

function Dashboard() {
  const { isStudent, isTeacher, isAdmin } = useRole();
  if (isAdmin) return <Navigate to="/admin" replace />;
  if (isTeacher) return <TeacherDashboard />;
  if (isStudent) return <StudentDashboard />;
  return <StudentDashboard />;
}

function CourseListPage() {
  const { isTeacher, isAdmin } = useRole();
  if (isAdmin) return <Navigate to="/admin/courses" replace />;
  if (isTeacher) return <TeacherCourses />;
  return <StudentCourses />;
}

function CourseDetailPage() {
  const { isTeacher, isAdmin } = useRole();
  if (isAdmin) return <Navigate to="/admin/courses" replace />;
  if (isTeacher) return <TeacherCourseDetail />;
  return <CourseDetail />;
}

function AssignmentListPage() {
  const { isTeacher, isAdmin } = useRole();
  if (isAdmin) return <Navigate to="/admin/assignments" replace />;
  if (isTeacher) return <TeacherAssignments />;
  return <StudentAssignments />;
}

function AssignmentDetailPage() {
  const { isTeacher, isAdmin } = useRole();
  if (isAdmin) return <Navigate to="/admin/assignments" replace />;
  if (isTeacher) return <TeacherAssignmentDetail />;
  return <AssignmentDetail />;
}

function TakeAssignmentPage() {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  return <TakeAssignment key={assignmentId} />;
}

function TakeQuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  return <TakeQuiz key={quizId} />;
}

function GradebookPage() {
  const { isTeacher, isAdmin } = useRole();
  if (isAdmin) return <Navigate to="/admin" replace />;
  if (isTeacher) return <GradebookMatrix />;
  return <StudentGradebook />;
}

function CalendarPageWrapper() {
  const { isAdmin } = useRole();
  if (isAdmin) return <Navigate to="/admin/calendar" replace />;
  return <CalendarPage />;
}

function SubmissionReviewPage() {
  return <SubmissionReviewDetail />;
}

function SubmissionListPage() {
  const { isTeacher, isAdmin } = useRole();
  if (isAdmin) return <Navigate to="/admin/submissions" replace />;
  if (isTeacher) return <TeacherSubmissions />;
  return <StudentSubmissions />;
}

function AiReviewPage() {
  return <AiReviewQueue />;
}

function AdminDashboardPage() {
  return <AdminDashboard />;
}



function AdminCalendarPage() {
  return <div className="p-4 sm:p-6 lg:p-8"><CalendarPage /></div>;
}

function AdminUsersPage() {
  return <AdminUsers />;
}

function AdminAnalyticsPage() {
  return <AdminAnalytics />;
}

function AdminSettingsPage() {
  return <AdminSettings />;
}

function AdminActivityLogPage() {
  return <AdminActivityLog />;
}

function ProfilePage() {
  const { isTeacher, isAdmin } = useRole();
  if (isTeacher) return <TeacherProfile />;
  if (isAdmin) return <AdminProfile />;
  return <StudentProfile />;
}
