"use client";

import { useCallback, useEffect, useState } from "react";
import type { DataSource, ServiceResult } from "@/types";

export interface ServiceState<T> {
  data: T | undefined;
  source: DataSource | undefined;
  loading: boolean;
  error: Error | null;
  reload: () => void;
}

/**
 * Runs a service function on the client and tracks its loading / error state.
 * `fetcher` must be a stable reference (a module-level service function).
 */
export function useService<T>(fetcher: () => Promise<ServiceResult<T>>): ServiceState<T> {
  const [state, setState] = useState<Omit<ServiceState<T>, "reload">>({
    data: undefined,
    source: undefined,
    loading: true,
    error: null,
  });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let alive = true;
    fetcher()
      .then(
        (res) =>
          alive && setState({ data: res.data, source: res.source, loading: false, error: null }),
      )
      .catch(
        (err: unknown) =>
          alive &&
          setState((s) => ({
            ...s,
            loading: false,
            error: err instanceof Error ? err : new Error(String(err)),
          })),
      );
    return () => {
      alive = false;
    };
  }, [fetcher, nonce]);

  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    setNonce((n) => n + 1);
  }, []);

  return { ...state, reload };
}
