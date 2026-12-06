/**
 * useProfile.ts — the single local profile (global target, semester, onboarding).
 * Live: any screen that edits the profile updates every other screen.
 */

import { useCallback } from 'react';

import { getProfile, updateProfile as updateProfileRecord, type ProfilePatch } from '../db/repo/profile';
import type { Profile } from '../db/types';
import { runWrite } from './runWrite';
import { useLiveQuery } from './useLiveQuery';

export interface UseProfileResult {
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  updateProfile: (patch: ProfilePatch) => Promise<void>;
}

export function useProfile(): UseProfileResult {
  const query = useLiveQuery<Profile | null>(getProfile, null, "Couldn't load your profile.");
  const { refresh: refreshQuery } = query;

  const refresh = useCallback(async (): Promise<void> => {
    refreshQuery();
  }, [refreshQuery]);

  const updateProfile = useCallback(
    (patch: ProfilePatch) => runWrite(() => updateProfileRecord(patch)),
    [],
  );

  return { profile: query.data, loading: query.loading, error: query.error, refresh, updateProfile };
}
