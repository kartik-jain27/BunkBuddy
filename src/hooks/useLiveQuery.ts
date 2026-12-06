/**
 * useLiveQuery.ts — run a read query and re-run it whenever ANY write happens.
 *
 * `loading` is true only until the first result arrives, so lists do not
 * flicker on every refresh. Pass values the fetcher closes over in `deps`.
 */

import { useEffect, useState, useSyncExternalStore, type DependencyList } from 'react';

import { getChangeVersion, subscribeChanges } from '../db/changes';
import { useDatabase } from '../db/DatabaseProvider';

export interface LiveQuery<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useLiveQuery<T>(
  fetcher: () => Promise<T>,
  initial: T,
  errorMessage: string,
  deps: DependencyList = [],
): LiveQuery<T> {
  const db = useDatabase();
  const version = useSyncExternalStore(subscribeChanges, getChangeVersion, getChangeVersion);
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError(errorMessage);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, version, manual, ...deps]);

  return { data, loading, error, refresh: () => setManual((n) => n + 1) };
}
