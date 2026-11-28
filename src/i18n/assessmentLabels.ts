import type { TFunction } from "i18next";

const labels: Readonly<Partial<Record<string, string>>> = {
  draft: "statuses.draft",
  published: "statuses.published",
  closed: "statuses.closed",
  archived: "statuses.archived",
  in_progress: "statuses.inProgress",
  submitted: "statuses.submitted",
  processing: "statuses.processing",
  graded: "statuses.awaitingReview",
  released: "statuses.released",
  auto_release: "statuses.autoRelease",
  review_required: "statuses.reviewRequired",
  mcq: "ui.multipleChoice",
  true_false: "ui.trueFalse",
  short_answer: "ui.shortAnswer",
  essay: "ui.essay",
};

export function assessmentLabel(t: TFunction, value: string): string {
  const key = labels[value.toLowerCase()];
  return key ? t(key) : value;
}
