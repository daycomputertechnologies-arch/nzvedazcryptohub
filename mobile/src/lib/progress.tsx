import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

const STORAGE_KEY = 'nzvedaz-mobile-learn-progress-v1';

type ProgressMap = Record<string, string[]>;

type ProgressContextValue = {
  ready: boolean;
  isComplete: (courseSlug: string, lessonSlug: string) => boolean;
  completedCount: (courseSlug: string, totalLessons?: number) => number;
  totalCompleted: number;
  toggleLesson: (courseSlug: string, lessonSlug: string) => void;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function parseStored(raw: string | null): ProgressMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: ProgressMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!Array.isArray(value)) continue;
      const lessons = value.filter((entry): entry is string => typeof entry === 'string');
      if (lessons.length > 0) result[key] = Array.from(new Set(lessons));
    }
    return result;
  } catch {
    return {};
  }
}

export function ProgressProvider({ children }: PropsWithChildren) {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (active) setProgress(parseStored(raw));
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress)).catch(() => undefined);
  }, [progress, ready]);

  const toggleLesson = useCallback((courseSlug: string, lessonSlug: string) => {
    setProgress((previous) => {
      const existing = previous[courseSlug] ?? [];
      const next = existing.includes(lessonSlug)
        ? existing.filter((slug) => slug !== lessonSlug)
        : [...existing, lessonSlug];
      const updated: ProgressMap = { ...previous };
      if (next.length > 0) updated[courseSlug] = next;
      else delete updated[courseSlug];
      return updated;
    });
  }, []);

  const value = useMemo<ProgressContextValue>(() => {
    const completed = (courseSlug: string) => progress[courseSlug] ?? [];
    return {
      ready,
      isComplete: (courseSlug, lessonSlug) => (progress[courseSlug] ?? []).includes(lessonSlug),
      completedCount: (courseSlug, totalLessons) => {
        const count = completed(courseSlug).length;
        return typeof totalLessons === 'number' ? Math.min(count, totalLessons) : count;
      },
      totalCompleted: Object.values(progress).reduce((sum, lessons) => sum + lessons.length, 0),
      toggleLesson,
    };
  }, [progress, ready, toggleLesson]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside ProgressProvider.');
  return context;
}
