# Page Inventory & Global Theme — for Google Stitch Design

This lists every screen needed for the AI-Powered Question & Answer
Evaluation System, grouped by area, with what each page shows and does.
Use this as the page-by-page brief when prompting Stitch — feed it one
page at a time (title + description + functionality) for best results.

---

## Global Theme — Dark Mode

Give Stitch this as your overall style brief before generating individual
pages, so every screen stays visually consistent.

**Mood:** Focused, academic-but-modern "study at night" feel — calm,
low-glare, trustworthy. Not a flashy consumer app; it should feel like a
serious tool teachers and students use daily.

**Color palette:**

- Background base: near-black charcoal (`#0F1115` – `#14161C`), not pure
  black — reduces eye strain and lets elevated surfaces pop.
- Surface/card background: slightly lighter slate (`#1A1D24` – `#20242C`),
  used for cards, panels, modals.
- Primary accent: a confident indigo/blue (`#5B6EF5`–ish) for primary
  buttons, active nav items, links, focus rings.
- Secondary accent: a teal or violet for AI-related elements specifically
  (badges like "AI Graded", "AI Generated") — gives AI content a
  consistent, recognizable visual identity distinct from human actions.
- Success (grade released, approved): muted green.
- Warning (pending review, needs manual review): amber.
- Danger (rejected, overdue, error): muted red — avoid pure saturated red
  on dark backgrounds, it vibrates.
- Text: primary text off-white (`#E8EAED`), secondary/muted text
  gray (`#9AA0AC`), never pure white on pure black.

**Typography:**

- Clean geometric or humanist sans-serif (e.g. Inter, Manrope, or similar)
  for UI chrome and body text.
- Clear type scale: page titles large/semi-bold, section headers medium,
  body regular, captions/metadata small and muted.
- Generous line height on question/answer text blocks — this is a
  reading-heavy app.

**Layout & components:**

- Left sidebar navigation (collapsible) for Teacher/Admin — persistent
  access to Courses, Question Bank, Assignments, Gradebook/Review,
  Analytics, Settings.
- Simpler top nav for Student role (fewer destinations: My Courses,
  Assignments, My Grades).
- Cards with soft rounded corners (8–12px radius), subtle borders
  (1px, low-opacity light border) rather than heavy drop shadows — shadows
  read poorly on dark UI, prefer border + slight elevation tint instead.
- Status pills/badges (rounded, small, colored per status: draft, pending
  review, approved, released, overdue) used consistently across every
  table/list in the app.
- AI-generated or AI-graded content always carries a small distinct badge
  (e.g. a subtle icon + "AI" label in the secondary accent color) so users
  always know what came from the model vs a human — this is a functional
  requirement, not just style, since transparency matters for trust.
- Empty states (no courses yet, no submissions yet) should feel
  encouraging, not blank — short message + primary action button.
- Forms: dark input fields with a lighter border on focus using the
  primary accent; clear inline validation messages in the danger color.

---

## A. Authentication Pages (Fortify-backed)

### A1. Login

**Description:** Centered card on the dark background; app logo/name at
top.
**Functionality:** Email + password fields, "Remember me" checkbox, submit
button, links to Register and Forgot Password. Shows Fortify validation
errors inline (invalid credentials, rate-limit lockout message).

### A2. Register

**Description:** Same centered-card style as Login.
**Functionality:** Name, email, password, confirm password, role selection
if self-registration is allowed (or role assigned by admin post-registration
— decide based on your enrollment model). Submits to Fortify's registration
flow; shows validation errors.

### A3. Forgot Password

**Description:** Minimal centered card.
**Functionality:** Email input, submit triggers Fortify's password reset
email flow; confirmation message shown after submit.

### A4. Reset Password

**Description:** Centered card, reached via emailed link.
**Functionality:** New password + confirm fields, token handled via
Fortify's reset route.

### A5. Email Verification Notice

**Description:** Simple centered message screen.
**Functionality:** Tells the user to check their email; resend-verification
button; shown as a gate before dashboard access if verification is
required.

---

## B. Shared / Cross-Role Pages

### B1. Dashboard (role-aware)

**Description:** Landing page after login; content differs per role but
shares the same shell (sidebar/topnav + content area).
**Functionality:**

- _Admin:_ system-wide stats (total users, courses, AI calls this month,
  failure rate), quick links to user management and AI settings.
- _Teacher:_ their courses at a glance, submissions awaiting review count,
  pending AI-generated question drafts count, upcoming assignment due
  dates.
- _Student:_ upcoming assignments with due dates, recently released
  grades, overall progress snapshot.

### B2. Notifications

**Description:** Dropdown panel from a bell icon in the top nav, plus a
full notifications list page.
**Functionality:** List of events (grade released, AI drafts ready for
review, submission due soon), mark as read, click-through to the relevant
page.

### B3. Profile / Account Settings

**Description:** Simple settings page.
**Functionality:** Update name/email/password (via Fortify), avatar
(optional), notification preferences.

---

## C. Admin Pages

### C1. User Management

**Description:** Table of all users with role, status, join date.
**Functionality:** Search/filter by role, create user, edit role/permissions
(spatie roles), deactivate/reactivate account, view a user's activity log.

### C2. Role & Permission Management

**Description:** List of roles with their assigned permissions.
**Functionality:** Create/edit roles, toggle granular permissions (e.g.
`review-ai-grades`, `generate-ai-questions`), assign roles to users.

### C3. AI Settings

**Description:** Configuration form.
**Functionality:** Select AI provider/model, set default grading mode
(`auto_release` vs `review_required`) at the system default level, set
request timeout/retry limits, view current API connection status
(healthy/error).

### C4. AI Usage & System Analytics

**Description:** Dashboard with charts and tables.
**Functionality:** AI calls over time, average latency, failure rate,
grading-override rate across the whole system, cost estimate if
applicable, filters by date range/course.

### C5. Activity Log Viewer

**Description:** Searchable, filterable table.
**Functionality:** Every logged action (AI overrides, role changes,
question approvals) with actor, action, target, timestamp; detail view per
entry.

---

## D. Teacher Pages

### D1. My Courses (list)

**Description:** Grid or list of course cards.
**Functionality:** Create new course, open a course, see topic/student
counts per course, archive a course.

### D2. Course Detail

**Description:** Course overview with tabs: Topics, Assignments, Students,
Settings.
**Functionality:** Edit course info, manage enrolled students, navigate
into topics/assignments, set course-level `ai_grading_mode`.

### D3. Topic Detail / Curriculum

**Description:** Topic page with a curriculum content panel and a question
list panel.
**Functionality:** Paste or upload curriculum text/file, view extracted
text, list of questions belonging to this topic, button to "Generate
Questions with AI" (opens D6).

### D4. Question Bank (per course or global)

**Description:** Filterable table/grid of all questions.
**Functionality:** Filter by topic/type/difficulty/status/source
(manual vs AI-generated), search, bulk actions, create new question (D5).

### D5. Question Create/Edit

**Description:** Form page, fields change based on selected question type.
**Functionality:** Enter prompt, type, options (MCQ), correct answer,
points, difficulty, model answer/rubric (short answer/essay), save as
draft or approve/publish.

### D6. AI Question Generation Request

**Description:** A form/modal launched from the topic page.
**Functionality:** Set desired question count, type mix, difficulty level,
confirm curriculum source text, submit — shows a "generating..." state
since it's a queued job, then routes to D7 once ready.

### D7. AI-Generated Question Review Queue

**Description:** List of pending AI draft questions for a topic, each
shown as an editable card with an "AI" badge.
**Functionality:** Edit any field inline, Approve (moves into real
question bank), Reject (archives the draft), Approve All / Reject All bulk
actions, view generation metadata (model used, when generated).

### D8. Assignment List

**Description:** Table of assignments per course with status (draft,
published, closed) and due dates.
**Functionality:** Create new assignment, duplicate an existing one,
publish/unpublish, delete draft assignments.

### D9. Assignment Builder

**Description:** Two-panel layout — question bank on one side, selected
questions (ordered, reorderable) on the other.
**Functionality:** Search/filter question bank, drag to add/reorder,
set/override points per question, set due date, set `ai_grading_mode`
override for this assignment, save/publish.

### D10. Submissions / Gradebook (per assignment)

**Description:** Table of all student submissions for one assignment with
status pills (submitted, AI graded/pending review, released) and scores.
**Functionality:** Filter by status, open an individual submission for
review (D11), bulk-release all approved grades, export grades (optional).

### D11. AI Grading Review (single submission/answer)

**Description:** Split view — question + rubric/model answer on one side,
student's answer + AI score/feedback on the other, both clearly labeled.
**Functionality:** Accept AI score as-is, override score/feedback
(triggers activity log entry), add teacher comment, move to next
ungraded answer in the queue, release grade to student.

### D12. Teacher Analytics

**Description:** Charts/tables scoped to the teacher's own courses.
**Functionality:** AI-vs-final-score discrepancy per question (flags
questions needing a better rubric), class performance trends, per-student
drilldown.

---

## E. Student Pages

### E1. My Courses

**Description:** List/grid of enrolled courses.
**Functionality:** Open a course to see its assignments.

### E2. My Assignments

**Description:** List of assignments across all courses, grouped by
status (upcoming, in progress, submitted, graded).
**Functionality:** Filter by course/status, open an assignment to answer
(E3) or review results (E4) depending on state.

### E3. Take Assignment (answer screen)

**Description:** One question at a time or a scrollable full-form layout
(your choice — Stitch can prototype both), progress indicator, due-date
countdown.
**Functionality:** Answer each question by type (select option, true/false
toggle, text area for short answer/essay), save progress, submit final
answers (with a confirmation step since it may be final).

### E4. Assignment Results

**Description:** Per-question breakdown after release: correctness (MCQ/TF)
or AI + teacher feedback (text types), total score.
**Functionality:** Expand each question to see full feedback, see an "AI
Graded" badge with confidence/teacher-reviewed indicator where relevant.

### E5. My Grades / Progress

**Description:** Overview across all courses — trend chart plus a table of
past assignment scores.
**Functionality:** Filter by course/date range, click through to a past
assignment's results (E4).

---

## Page Count Summary

| Area      | Pages  |
| --------- | ------ |
| Auth      | 5      |
| Shared    | 3      |
| Admin     | 5      |
| Teacher   | 12     |
| Student   | 5      |
| **Total** | **30** |

This gives you a complete set to prompt Stitch with — start with the
global theme brief, then the Auth pages (simplest, establishes core
components like inputs/buttons), then Dashboard, then work outward through
Teacher and Student flows.
