import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { studentCoursesKey, studentAssignmentsKey, studentSubmissionsKey } from '../../api/queryKeys';
import { ChevronRight, ArrowRight, Calendar, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { Panel, PanelHeader, PanelContent } from '../../components/ui/Panel';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { UpcomingEventsWidget } from '../../components/UpcomingEventsWidget';

interface Course {
  id: number;
  name: string;
  description: string;
  assignments_count: number;
}

interface Assignment {
  id: number;
  title: string;
  description: string;
  due_at: string | null;
  status: string;
}

interface Submission {
  id: number;
  assignment_id: number;
  status: string;
  submitted_at: string | null;
  total_score: number | null;
  answers_pending_ai: number;
}

export function StudentDashboard() {
  const { token } = useAuth();

  const { data: coursesData } = useQuery({
    queryKey: studentCoursesKey(),
    queryFn: () => callApi('GET', '/student/courses', { token }),
  });

  const { data: assignmentsData } = useQuery({
    queryKey: studentAssignmentsKey(),
    queryFn: () => callApi('GET', '/student/assignments', { token }),
  });

  const { data: submissionsData } = useQuery({
    queryKey: studentSubmissionsKey(),
    queryFn: () => callApi('GET', '/student/submissions', { token }),
  });

  const rawCourses = coursesData?.data;
  const courses = Array.isArray(rawCourses) ? (rawCourses as Course[]) : [];

  const rawAssignments = assignmentsData?.data;
  const assignments = Array.isArray(rawAssignments) ? (rawAssignments as Assignment[]) : [];

  const rawSubmissions = submissionsData?.data;
  const submissions = Array.isArray(rawSubmissions) ? (rawSubmissions as Submission[]) : [];

  const recentCourses = courses.slice(0, 4);
  const pendingAssignments = assignments.filter(a => a.status === 'published').slice(0, 5);
  const recentSubmissions = submissions.slice(0, 4);

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display font-extrabold text-text">Student Dashboard</h2>
        <p className="text-sm text-muted mt-1">Track active assignments, course progress, and academic submissions.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Panel variant="bordered" className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Enrolled Courses</p>
            <p className="text-3xl font-bold font-mono text-indigo-600 dark:text-indigo-300 mt-0.5">{courses.length}</p>
          </div>
        </Panel>

        <Panel variant="bordered" className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Pending Assignments</p>
            <p className="text-3xl font-bold font-mono text-amber-600 dark:text-amber-300 mt-0.5">{pendingAssignments.length}</p>
          </div>
        </Panel>

        <Panel variant="bordered" className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Completed Submissions</p>
            <p className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-300 mt-0.5">{submissions.length}</p>
          </div>
        </Panel>
      </div>

      {/* Main Grid: Priority Pending Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pending Assignments List (2 Cols Priority) */}
        <div className="lg:col-span-2 space-y-4">
          <Panel variant="default">
            <PanelHeader>
              <div>
                <h3 className="text-base font-display font-bold text-text">Pending Assignments</h3>
                <p className="text-xs text-muted mt-0.5">Tasks requiring your attention</p>
              </div>
              <Link to="/assignments" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </PanelHeader>
            <PanelContent className="space-y-3">
              {pendingAssignments.length === 0 ? (
                <div className="py-8 text-center text-muted text-sm">
                  <p>No pending assignments right now. All caught up!</p>
                </div>
              ) : (
                pendingAssignments.map(assignment => (
                  <Link
                    key={assignment.id}
                    to={`/assignments/${assignment.id}`}
                    className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-surface border border-border hover:border-indigo-500/50 transition-all group"
                  >
                    <div>
                      <h4 className="font-semibold text-text group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{assignment.title}</h4>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {assignment.due_at ? `Due: ${new Date(assignment.due_at).toLocaleDateString()}` : 'No deadline'}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors shrink-0 rtl:rotate-180" />
                  </Link>
                ))
              )}
            </PanelContent>
          </Panel>
        </div>

        {/* My Enrolled Courses & Calendar Side List (1 Col) */}
        <div className="space-y-4">
          <UpcomingEventsWidget limit={4} />

          <Panel variant="default">
            <PanelHeader>
              <h3 className="text-base font-display font-bold text-text">My Courses</h3>
              <Link to="/courses" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                View all
              </Link>
            </PanelHeader>
            <PanelContent className="space-y-3">
              {recentCourses.length === 0 ? (
                <p className="text-xs text-muted py-4 text-center">No enrolled courses yet.</p>
              ) : (
                recentCourses.map(course => (
                  <Link
                    key={course.id}
                    to={`/courses/${course.id}`}
                    className="block p-3 rounded-xl bg-slate-50 dark:bg-surface border border-border hover:border-indigo-500/40 transition-all"
                  >
                    <p className="text-sm font-semibold font-display text-text line-clamp-1">{course.name}</p>
                    <p className="text-xs text-muted mt-1 font-mono">{course.assignments_count} assignments</p>
                  </Link>
                ))
              )}
            </PanelContent>
          </Panel>

          {/* Recent Submissions */}
          <Panel variant="default">
            <PanelHeader>
              <h3 className="text-base font-display font-bold text-text">Recent Submissions</h3>
              <Link to="/submissions" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                View all
              </Link>
            </PanelHeader>
            <PanelContent className="space-y-3">
              {recentSubmissions.length === 0 ? (
                <p className="text-xs text-muted py-4 text-center">No submissions recorded.</p>
              ) : (
                recentSubmissions.map(submission => (
                  <Link
                    key={submission.id}
                    to={`/submissions/${submission.id}/results`}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-surface border border-border hover:border-indigo-500/40 transition-all"
                  >
                    <div>
                      <p className="text-xs font-mono font-bold text-text">
                        Submission #{submission.id}
                      </p>
                      <div className="mt-1">
                        <StatusBadge status={submission.status} />
                      </div>
                    </div>
                    <div className="text-end">
                      <p className="text-base font-bold font-mono text-indigo-600 dark:text-indigo-300">
                        {submission.total_score !== null ? submission.total_score : '—'}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </PanelContent>
          </Panel>
        </div>
      </div>
    </div>
  );
}

