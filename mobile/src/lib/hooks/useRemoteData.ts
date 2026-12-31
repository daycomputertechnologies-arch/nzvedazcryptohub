import { useCallback, useEffect, useRef, useState } from 'react';

type LoadOptions = { signal: AbortSignal; force?: boolean };

type RemoteState<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
  refreshing: boolean;
};

export function useRemoteData<T>(
  loader: (options: LoadOptions) => Promise<T>,
  initialData: T | null = null,
) {
  const [state, setState] = useState<RemoteState<T>>({
    data: initialData,
    error: null,
    loading: initialData === null,
    refreshing: false,
  });
  const activeRef = useRef(true);
  const refreshControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    activeRef.current = true;
    const controller = new AbortController();
    loader({ signal: controller.signal })
      .then((data) => {
        if (!activeRef.current || controller.signal.aborted) return;
        setState({ data, error: null, loading: false, refreshing: false });
      })
      .catch((error: unknown) => {
        if (!activeRef.current || controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Something went wrong.';
        setState((previous) => ({
          ...previous,
          error: message,
          loading: false,
          refreshing: false,
        }));
      });

    return () => {
      activeRef.current = false;
      controller.abort();
      refreshControllerRef.current?.abort();
    };
  }, [loader]);

  const refresh = useCallback(() => {
    refreshControllerRef.current?.abort();
    const controller = new AbortController();
    refreshControllerRef.current = controller;
    setState((previous) => ({ ...previous, refreshing: true, error: null }));
    loader({ signal: controller.signal, force: true })
      .then((data) => {
        if (!activeRef.current || controller.signal.aborted) return;
        setState({ data, error: null, loading: false, refreshing: false });
      })
      .catch((error: unknown) => {
        if (!activeRef.current || controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Something went wrong.';
        setState((previous) => ({
          ...previous,
          error: message,
          loading: false,
          refreshing: false,
        }));
      });
  }, [loader]);

  return { ...state, refresh };
}
