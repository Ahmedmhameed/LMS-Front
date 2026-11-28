/// <reference types="node" />
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const css = readFileSync("src/index.css", "utf8");

const palette = css.match(/^@theme static \{([^}]+)\}/m)?.[1] ?? "";
const darkRules = css.match(/^:root\[data-theme="dark"\] \{([^}]+)\}/m)?.[1] ?? "";
const colors = new Map(
  Array.from((palette + darkRules).matchAll(/(--[\w-]+):\s*([^;]+);/g), ([, name, value]) => [name, value.trim()]),
);

function luminance(token: string): number {
  const value = colors.get(token) ?? "";
  const reference = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  if (reference) return luminance(reference);

  expect(value, token).toMatch(/^#[0-9a-f]{6}$/i);
  const weights = [0.2126, 0.7152, 0.0722];
  return weights.reduce((sum, weight, index) => {
    const channel = parseInt(value.slice(index * 2 + 1, index * 2 + 3), 16) / 255;
    return sum + weight * (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  }, 0);
}

describe("dark theme contrast", () => {
  it.each([
    ["--graphite-100", "--surface-1", 3],
    ["--graphite-100", "--theme-surface", 4.5],
    ["--graphite-200", "--theme-surface", 4.5],
    ["--graphite-300", "--theme-surface", 4.5],
    ["--graphite-400", "--surface-1", 4.5],
    ["--graphite-500", "--theme-surface-elevated", 4.5],
    ["--theme-text-subtle", "--theme-surface-elevated", 4.5],
    ["--theme-action-link", "--theme-surface", 4.5],
  ])("%s meets the contrast threshold on %s", (text, background, minimum) => {
    const levels = [luminance(text), luminance(background)].sort((a, b) => b - a);
    expect((levels[0] + 0.05) / (levels[1] + 0.05)).toBeGreaterThanOrEqual(minimum);
  });
});
