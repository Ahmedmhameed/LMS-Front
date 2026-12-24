import i18n from "./index";

export function formatDate(value: Date, options?: Intl.DateTimeFormatOptions): string {
  return value.toLocaleDateString(i18n.language, { ...options, numberingSystem: "latn" });
}

export function formatTime(value: Date, options?: Intl.DateTimeFormatOptions): string {
  return value.toLocaleTimeString(i18n.language, { ...options, numberingSystem: "latn" });
}

export function formatDateTime(value: Date, options?: Intl.DateTimeFormatOptions): string {
  return value.toLocaleString(i18n.language, { ...options, numberingSystem: "latn" });
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(i18n.language, { numberingSystem: "latn", ...options }).format(value);
}
