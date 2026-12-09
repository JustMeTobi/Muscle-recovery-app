import { useEffect, useState } from "react";
import { emptyProfile, Issue, Profile } from "./types";

// Everything is kept on this device only (localStorage). No accounts, no server.
const ISSUES_KEY = "mra.issues.v1";
const PROFILE_KEY = "mra.profile.v1";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function usePersisted<T>(key: string, fallback: () => T) {
  const [value, setValue] = useState<T>(() => load(key, fallback()));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or unavailable: keep working in memory */
    }
  }, [key, value]);
  return [value, setValue] as const;
}

export const useIssues = () => usePersisted<Issue[]>(ISSUES_KEY, () => []);
export const useProfile = () =>
  usePersisted<Profile>(PROFILE_KEY, emptyProfile);

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/** Local calendar date as YYYY-MM-DD. */
export const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const today = () => dateKey(new Date());

export function exportAll(): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      issues: load(ISSUES_KEY, []),
      profile: load(PROFILE_KEY, emptyProfile()),
    },
    null,
    2,
  );
}

export function importAll(json: string): boolean {
  try {
    const data = JSON.parse(json);
    if (!Array.isArray(data.issues)) return false;
    localStorage.setItem(ISSUES_KEY, JSON.stringify(data.issues));
    if (data.profile) localStorage.setItem(PROFILE_KEY, JSON.stringify(data.profile));
    return true;
  } catch {
    return false;
  }
}
