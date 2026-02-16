import { useCallback, useSyncExternalStore } from "react";

export interface AppResult {
  trackId: number;
  trackName: string;
  artworkUrl100: string;
  sellerName: string;
  averageUserRating: number;
  userRatingCount: number;
  primaryGenreName: string;
  description: string;
  price: number;
  formattedPrice: string;
  bundleId: string;
}

export interface TrackedKeyword {
  keyword: string;
  addedAt: number;
  apps: AppResult[];
}

export interface TrackedApp {
  app: AppResult;
  keywords: string[];
  addedAt: number;
}

interface ASOState {
  trackedKeywords: TrackedKeyword[];
  trackedApps: TrackedApp[];
}

let state: ASOState = {
  trackedKeywords: [],
  trackedApps: [],
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

export function useASOStore() {
  const store = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const trackKeyword = useCallback(
    (keyword: string, apps: AppResult[]) => {
      const exists = state.trackedKeywords.find(
        (k) => k.keyword.toLowerCase() === keyword.toLowerCase()
      );
      if (exists) return;
      state = {
        ...state,
        trackedKeywords: [
          ...state.trackedKeywords,
          { keyword, addedAt: Date.now(), apps },
        ],
      };
      emit();
    },
    []
  );

  const removeKeyword = useCallback((keyword: string) => {
    state = {
      ...state,
      trackedKeywords: state.trackedKeywords.filter(
        (k) => k.keyword.toLowerCase() !== keyword.toLowerCase()
      ),
    };
    emit();
  }, []);

  const trackApp = useCallback((app: AppResult, keywords: string[]) => {
    const exists = state.trackedApps.find(
      (a) => a.app.trackId === app.trackId
    );
    if (exists) {
      // Add new keywords to existing tracked app
      state = {
        ...state,
        trackedApps: state.trackedApps.map((a) =>
          a.app.trackId === app.trackId
            ? {
                ...a,
                keywords: [
                  ...new Set([...a.keywords, ...keywords]),
                ],
              }
            : a
        ),
      };
    } else {
      state = {
        ...state,
        trackedApps: [
          ...state.trackedApps,
          { app, keywords, addedAt: Date.now() },
        ],
      };
    }
    emit();
  }, []);

  const removeApp = useCallback((trackId: number) => {
    state = {
      ...state,
      trackedApps: state.trackedApps.filter(
        (a) => a.app.trackId !== trackId
      ),
    };
    emit();
  }, []);

  const isKeywordTracked = useCallback(
    (keyword: string) =>
      store.trackedKeywords.some(
        (k) => k.keyword.toLowerCase() === keyword.toLowerCase()
      ),
    [store.trackedKeywords]
  );

  const isAppTracked = useCallback(
    (trackId: number) =>
      store.trackedApps.some((a) => a.app.trackId === trackId),
    [store.trackedApps]
  );

  return {
    ...store,
    trackKeyword,
    removeKeyword,
    trackApp,
    removeApp,
    isKeywordTracked,
    isAppTracked,
  };
}

// iTunes Search API helper
export async function searchAppStore(
  term: string,
  limit = 25
): Promise<AppResult[]> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
    term
  )}&entity=software&limit=${limit}&country=us`;
  const res = await fetch(url);
  const data = await res.json();
  return data.results ?? [];
}

// Extract likely keywords from an app's metadata
export function extractKeywords(app: AppResult): string[] {
  const text = `${app.trackName} ${app.description} ${app.primaryGenreName}`;
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && w.length < 20);

  // Count frequency
  const freq: Record<string, number> = {};
  for (const w of words) {
    freq[w] = (freq[w] || 0) + 1;
  }

  // Filter common stop words
  const stopWords = new Set([
    "the", "and", "for", "are", "but", "not", "you", "all", "can", "had",
    "her", "was", "one", "our", "out", "has", "have", "been", "some",
    "them", "than", "its", "over", "also", "from", "with", "this",
    "that", "your", "will", "more", "when", "about", "into", "just",
    "other", "which", "their", "then", "what", "there", "each",
    "would", "make", "like", "most", "only", "come", "could", "now",
    "way", "may", "use", "app", "new", "get", "any",
  ]);

  return Object.entries(freq)
    .filter(([w]) => !stopWords.has(w))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([w]) => w);
}
