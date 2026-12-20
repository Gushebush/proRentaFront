import { useCallback, useEffect, useState } from "react";

export function useAsync<T>(fn: () => Promise<T>) {
  const [state, set] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let dead = false;
    set((p) => ({ ...p, loading: true, error: undefined }));
    fn()
      .then((data) => !dead && set({ data, loading: false }))
      .catch((e) => !dead && set({ loading: false, error: e instanceof Error ? e.message : String(e) }));
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  return { ...state, reload: useCallback(() => setTick((t) => t + 1), []) };
}
