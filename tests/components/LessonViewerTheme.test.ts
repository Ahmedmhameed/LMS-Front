/// <reference types="node" />
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";

const source = readFileSync("src/components/LessonViewer.tsx", "utf8");

it("uses theme surfaces for lesson panels and media", () => {
  expect(source).toContain("bg-surface border border-border");
  expect(source).toContain("bg-surface-deep");
  expect(source).not.toMatch(/\bbg-(?:slate-\d+|black|white)\b/);
});
