import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeFeatures } from "../src/components/home/HomeFeatures";
import { LanguageToggle } from "../src/components/LanguageToggle";
import i18n, { readLocale } from "../src/i18n";
import { formatNumber } from "../src/i18n/format";
import ar from "../src/i18n/locales/ar.json";
import en from "../src/i18n/locales/en.json";

const storageKey = "lms.locale";

afterEach(async () => {
  vi.restoreAllMocks();
  await i18n.changeLanguage("en");
});

describe("localization", () => {
  it("switches the document language and direction in both directions", async () => {
    const user = userEvent.setup();
    render(<LanguageToggle />);

    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(document.documentElement).toHaveAttribute("dir", "ltr");
    await user.click(screen.getByRole("button", { name: "Switch language to Arabic" }));

    expect(document.documentElement).toHaveAttribute("lang", "ar");
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    await user.click(screen.getByRole("button", { name: "تبديل اللغة إلى الإنجليزية" }));

    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(document.documentElement).toHaveAttribute("dir", "ltr");
  });

  it("persists and restores the language and defaults to Arabic for an invalid value", async () => {
    await i18n.changeLanguage("ar");
    expect(window.localStorage.getItem(storageKey)).toBe("ar");
    expect(readLocale()).toBe("ar");

    await i18n.changeLanguage("en");
    expect(window.localStorage.getItem(storageKey)).toBe("en");
    expect(readLocale()).toBe("en");

    window.localStorage.setItem(storageKey, "unsupported");
    expect(readLocale()).toBe("ar");
  });

  it("supports reading and changing the language when access to localStorage throws", async () => {
    const user = userEvent.setup();
    const mock = vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("Storage is disabled", "SecurityError");
    });
    expect(readLocale()).toBe("ar");

    render(<LanguageToggle />);
    await user.click(screen.getByRole("button", { name: "Switch language to Arabic" }));
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    expect(readLocale()).toBe("ar");

    await user.click(screen.getByRole("button", { name: "تبديل اللغة إلى الإنجليزية" }));
    expect(document.documentElement).toHaveAttribute("dir", "ltr");
    expect(readLocale()).toBe("en");
    mock.mockRestore();
  });

  it("retains Latin digits in Arabic numeric formatting", async () => {
    await i18n.changeLanguage("ar");
    expect(formatNumber(12345, { useGrouping: false })).toBe("12345");
  });

  it("preserves the order of the example score in the Arabic interface", async () => {
    await i18n.changeLanguage("ar");
    render(<HomeFeatures />);

    expect(screen.getByText("4 / 5")).toHaveAttribute("dir", "ltr");
  });

  it("has the same translation keys and non-empty values in both dictionaries", () => {
    function keys(dict: Record<string, unknown>, prefix = ""): string[] {
      return Object.entries(dict).flatMap(([key, value]) => {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (value && typeof value === "object") return keys(value as Record<string, unknown>, fullKey);
        expect(value, fullKey).toEqual(expect.any(String));
        expect((value as string).trim(), fullKey).not.toBe("");
        return [fullKey];
      });
    }

    expect(keys(ar).sort()).toEqual(keys(en).sort());
  });
});
