export const STARS_KEY = 'stillmark:stars';
export const THEME_KEY = 'stillmark:theme';
export type Theme = 'light' | 'dark';

export function readPreference(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writePreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function parseStars(value: string | null): Set<string> {
  try {
    const stored: unknown = value === null ? [] : JSON.parse(value);
    return new Set(Array.isArray(stored) ? stored.filter((id): id is string => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

export function toggleStar(stars: ReadonlySet<string>, id: string) {
  const next = new Set(stars);
  if (!next.delete(id)) next.add(id);
  return next;
}
