import { useTranslation } from "react-i18next";
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, Outlet, useParams } from "react-router-dom";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";
import { useRole } from "./hooks/useRole";
import { AdminLayout } from "./layouts/AdminLayout";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import { LoadingState } from "./components/ui/StateViews";
import { HomePage } from "./pages/HomePage";
import { StudentDashboard } from "./pages/student/StudentDashboard";
import { StudentCourses } from "./pages/student/StudentCourses";
import { StudentAssignments } from "./pages/student/StudentAssignments";
import { StudentProfile } from "./pages/student/StudentProfile";
import { CourseDetail } from "./pages/student/CourseDetail";
import { AssignmentDetail } from "./pages/student/AssignmentDetail";
import { TakeAssignment } from "./pages/student/TakeAssignment";
import { TakeQuiz } from "./pages/student/TakeQuiz";
import { StudentGradebook } from "./pages/student/StudentGradebook";

import { LessonViewer } from "./components/LessonViewer";

const PublicCertificateVerify = lazy(() => import("./components/academic/PublicCertificateVerify").then((module) => ({
  default: module.PublicCertificateVerify,
})));
const StudentCertificates = lazy(() => import("./pages/student/StudentCertificates").then((module) => ({
  default: module.StudentCertificates,
})));
const StudentSubmissions = lazy(() => import("./pages/student/StudentSubmissions").then((module) => ({
  default: module.StudentSubmissions,
})));
const GradebookMatrix = lazy(() => import("./components/gradebook/GradebookMatrix").then((module) => ({
  default: module.GradebookMatrix,
})));
const CalendarPage = lazy(() => import("./pages/CalendarPage").then((module) => ({
  default: module.CalendarPage,
})));
const SubmissionResult = lazy(() => import("./pages/student/SubmissionResult").then((module) => ({
  default: module.SubmissionResult,
})));
const TeacherDashboard = lazy(() => import("./pages/teacher/TeacherDashboard").then((module) => ({
  default: module.TeacherDashboard,
})));
const TeacherCourses = lazy(() => import("./pages/teacher/TeacherCourses").then((module) => ({
  default: module.TeacherCourses,
})));
const TeacherCourseDetail = lazy(() => import("./pages/teacher/TeacherCourseDetail").then((module) => ({
  default: module.TeacherCourseDetail,
})));
const TeacherAssignments = lazy(() => import("./pages/teacher/TeacherAssignments").then((module) => ({
  default: module.TeacherAssignments,
})));
const TeacherAssignmentDetail = lazy(() => import("./pages/teacher/TeacherAssignmentDetail").then((module) => ({
  default: module.TeacherAssignmentDetail,
})));
const TeacherSubmissions = lazy(() => import("./pages/teacher/TeacherSubmissions").then((module) => ({
  default: module.TeacherSubmissions,
})));
const SubmissionReviewDetail = lazy(() => import("./pages/teacher/SubmissionReviewDetail").then((module) => ({
  default: module.SubmissionReviewDetail,
})));
const AiReviewQueue = lazy(() => import("./pages/teacher/AiReviewQueue").then((module) => ({
  default: module.AiReviewQueue,
})));
const TeacherProfile = lazy(() => import("./pages/teacher/TeacherProfile").then((module) => ({
  default: module.TeacherProfile,
})));
const PasswordRecoveryPage = lazy(() => import("./pages/PasswordRecoveryPage").then((module) => ({
  default: module.PasswordRecoveryPage,
})));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard").then((module) => ({
  default: module.AdminDashboard,
})));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers").then((module) => ({
  default: module.AdminUsers,
})));
const AdminProfile = lazy(() => import("./pages/admin/AdminProfile").then((module) => ({
  default: module.AdminProfile,
})));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics").then((module) => ({
  default: module.AdminAnalytics,
})));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings").then((module) => ({
  default: module.AdminSettings,
})));
const AdminActivityLog = lazy(() => import("./pages/admin/AdminActivityLog").then((module) => ({
  default: module.AdminActivityLog,
})));
const AdminCoursesPage = lazy(() => import("./pages/admin/AdminCoursesPage").then((module) => ({
  default: module.AdminCoursesPage,
})));
const AdminAssignmentsPage = lazy(() => import("./pages/admin/AdminAssignmentsPage").then((module) => ({
  default: module.AdminAssignmentsPage,
})));
const AdminSubmissionsPage = lazy(() => import("./pages/admin/AdminSubmissionsPage").then((module) => ({
  default: module.AdminSubmissionsPage,
})));

export default function App() {
  return (
    <ErrorBoundary scope="global">
      <Routes>
        <Route path="/login" element={<HomePage />} />
        <Route path="/register" element={<HomePage />} />
        <Route path="/" element={<HomePage />} />
        <Route element={<DeferredRoute />}>
          <Route path="/forgot-password" element={<PasswordRecoveryPage key="forgot" mode="forgot" />} />
          <Route path="/reset-password" element={<PasswordRecoveryPage key="reset" mode="reset" />} />
          <Route path="/verify" element={<PublicCertificateVerify />} />
          <Route path="/verify/:certificateNumber" element={<PublicCertificateVerify />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route element={<DeferredRoute />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="courses" element={<CourseListPage />} />
            <Route path="courses/:courseId" element={<CourseDetailPage />} />
            <Route path="courses/:courseId/lessons/:lessonId" element={<LessonViewer />} />
            <Route path="assignments" element={<AssignmentListPage />} />
            <Route path="assignments/:assignmentId" element={<AssignmentDetailPage />} />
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
            <Route path="courses/:courseId/gradebook" element={<GradebookPage />} />
            <Route path="calendar" element={<CalendarPageWrapper />} />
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
            <Route path="submissions" element={<SubmissionListPage />} />
            <Route
              path="certificates"
              element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <StudentCertificates />
                </ProtectedRoute>
              }
            />
            <Route
              path="ai-review"
              element={
                <ProtectedRoute allowedRoles={["teacher", "admin"]}>
                  <AiReviewPage />
                </ProtectedRoute>
              }
            />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route element={<DeferredRoute />}>
            <Route path="admin" element={<AdminDashboardPage />} />
            <Route path="admin/courses" element={<AdminCoursesPage />} />
            <Route path="admin/assignments" element={<AdminAssignmentsPage />} />
            <Route path="admin/submissions" element={<AdminSubmissionsPage />} />
            <Route path="admin/calendar" element={<AdminCalendarPage />} />
            <Route path="admin/users" element={<AdminUsersPage />} />
            <Route path="admin/analytics" element={<AdminAnalyticsPage />} />
            <Route path="admin/settings" element={<AdminSettingsPage />} />
            <Route path="admin/activity-log" element={<AdminActivityLogPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}

function DeferredRoute() {
  const { t } = useTranslation();
  return (
    <Suspense fallback={<div role="status"><LoadingState message={t("shared.loadingPage")} /></div>}>
      <Outlet />
    </Suspense>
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
