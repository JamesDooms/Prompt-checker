"use client";

import { useState, useEffect, useCallback, useRef } from "react";

/**
 * A useState wrapper that persists to sessionStorage.
 * State survives page navigations within the same tab session.
 * Hydration only happens in useEffect to avoid SSR mismatch errors.
 */
export function useSessionState<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(initialValue);
  const initialized = useRef(false);

  // Hydrate from sessionStorage after mount (client-only)
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    try {
      const stored = sessionStorage.getItem(key);
      if (stored !== null) {
        setState(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, [key]);

  // Setter that also persists to sessionStorage
  const setPersistedState = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next = typeof value === "function"
          ? (value as (prev: T) => T)(prev)
          : value;
        try {
          sessionStorage.setItem(key, JSON.stringify(next));
        } catch {
          // storage full or unavailable
        }
        return next;
      });
    },
    [key]
  );

  return [state, setPersistedState];
}

/**
 * Clear all session state for a given prefix (e.g. "scorer_" or "compare_")
 */
export function clearSessionState(prefix: string) {
  if (typeof window === "undefined") return;
  const keysToRemove: string[] = [];
  for (let i = 0; i < sessionStorage.length; i++) {
    const key = sessionStorage.key(i);
    if (key?.startsWith(prefix)) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach((k) => sessionStorage.removeItem(k));
}
