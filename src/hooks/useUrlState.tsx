import { useSearchParams } from "react-router-dom";
import { useCallback } from "react";

export function useUrlState() {
  const [searchParams, setSearchParams] = useSearchParams();

  const getParam = useCallback((key: string, defaultValue = "") => {
    return searchParams.get(key) ?? defaultValue;
  }, [searchParams]);

  const setParam = useCallback((key: string, value: string | null) => {
    setSearchParams(
      (prev) => {
        const newParams = new URLSearchParams(prev);
        if (value === null || value === "") {
          newParams.delete(key);
        } else {
          newParams.set(key, value);
        }
        // Always reset to page 1 when filters change (unless the key being updated is 'page')
        if (key !== "page" && newParams.has("page")) {
          newParams.set("page", "1");
        }
        return newParams;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  const setParams = useCallback((params: Record<string, string | null>) => {
    setSearchParams(
      (prev) => {
        const newParams = new URLSearchParams(prev);
        let filtersChanged = false;
        
        Object.entries(params).forEach(([key, value]) => {
          if (value === null || value === "") {
            if (newParams.has(key)) filtersChanged = true;
            newParams.delete(key);
          } else {
            if (newParams.get(key) !== value) filtersChanged = true;
            newParams.set(key, value);
          }
        });

        if (filtersChanged && newParams.has("page") && !("page" in params)) {
          newParams.set("page", "1");
        }
        return newParams;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  const clearParams = useCallback((preserveKeys: string[] = []) => {
    setSearchParams(
      (prev) => {
        const newParams = new URLSearchParams();
        preserveKeys.forEach((key) => {
          if (prev.has(key)) {
            newParams.set(key, prev.get(key)!);
          }
        });
        return newParams;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  return {
    searchParams,
    getParam,
    setParam,
    setParams,
    clearParams,
  };
}
