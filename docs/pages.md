# React pages

The router in `src/App.tsx` sends unknown paths to `/dashboard`. Protected pages redirect signed-out visitors to `/login`.

## Public

| Path | Page |
|---|---|
| `/` | Home |
| `/login` | Home with the sign-in dialog |
| `/register` | Home with the registration dialog |
| `/forgot-password` | Request a password reset link |
| `/reset-password` | Set a new password using the token and email in the query string |
| `/verify` | Enter a certificate number |
| `/verify/:certificateNumber` | Verify a shared certificate |

## Signed-in users

| Path | Page |
|---|---|
| `/dashboard` | Role dashboard |
| `/courses` | Course list |
| `/courses/:courseId` | Course details |
| `/courses/:courseId/lessons/:lessonId` | Lesson viewer |
| `/assignments` | Assignment list |
| `/assignments/:assignmentId` | Assignment details |
| `/courses/:courseId/gradebook` | Course gradebook |
| `/calendar` | Calendar |
| `/submissions` | Submission list |
| `/profile` | Profile |

## Students

| Path | Page |
|---|---|
| `/assignments/:assignmentId/take` | Take an assignment |
| `/quizzes/:quizId/take` | Take a quiz |
| `/submissions/:submissionId/results` | Submission results |
| `/certificates` | My certificates |

## Teachers and administrators

| Path | Page |
|---|---|
| `/submissions/:submissionId/review` | Review a submission |
| `/ai-review` | Review AI drafts |

## Administrators

| Path | Page |
|---|---|
| `/admin` | Overview |
| `/admin/courses` | Courses |
| `/admin/assignments` | Assignments |
| `/admin/submissions` | Submissions |
| `/admin/calendar` | Calendar |
| `/admin/users` | Users |
| `/admin/analytics` | Analytics |
| `/admin/settings` | Settings |
| `/admin/activity-log` | Activity log |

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
