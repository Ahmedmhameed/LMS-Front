/**
 * Safe wrapper around LocalStorage / SessionStorage to prevent crashes
 * due to disabled storage, private browsing restrictions, or QuotaExceededError.
 */

class SafeStorage {
  private memoryFallback: Map<string, string> = new Map();

  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Fallback to memory map if localStorage is blocked
    }
    return this.memoryFallback.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {
      // Fallback to memory map if quota exceeded or storage blocked
    }
    this.memoryFallback.set(key, value);
  }

  removeItem(key: string): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Fallback cleanup
    }
    this.memoryFallback.delete(key);
  }

  parseJson<T>(key: string, fallbackValue: T): T {
    const raw = this.getItem(key);
    if (!raw) return fallbackValue;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallbackValue;
    }
  }
}

export const safeStorage = new SafeStorage();
