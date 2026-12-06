/**
 * useSubjects.ts — subjects with derived counts plus the actions the UI needs.
 * Live: re-reads after every write anywhere in the app.
 */

import { useCallback } from 'react';

import {
  createSubject as createSubjectRecord,
  deleteSubjectCascade,
  listSubjectsWithCounts,
  reorderSubjects as reorderSubjectRecords,
  restore,
  updateSubject as updateSubjectRecord,
  type CreateSubjectInput,
  type SubjectPatch,
} from '../db/repo/subjects';
import type { DeleteToken, Subject, SubjectWithCounts } from '../db/types';
import { runWrite } from './runWrite';
import { useLiveQuery } from './useLiveQuery';

export interface UseSubjectsResult {
  subjects: SubjectWithCounts[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createSubject: (input: CreateSubjectInput) => Promise<Subject>;
  updateSubject: (id: string, patch: SubjectPatch) => Promise<void>;
  deleteSubject: (id: string) => Promise<DeleteToken>;
  restoreSubject: (token: DeleteToken) => Promise<void>;
  reorderSubjects: (ids: ReadonlyArray<string>) => Promise<void>;
}

const NO_SUBJECTS: SubjectWithCounts[] = [];

export function useSubjects(): UseSubjectsResult {
  const query = useLiveQuery(listSubjectsWithCounts, NO_SUBJECTS, "Couldn't load your subjects.");
  const { refresh: refreshQuery } = query;

  const refresh = useCallback(async (): Promise<void> => {
    refreshQuery();
  }, [refreshQuery]);

  const createSubject = useCallback(
    (input: CreateSubjectInput) => runWrite(() => createSubjectRecord(input)),
    [],
  );
  const updateSubject = useCallback(
    (id: string, patch: SubjectPatch) => runWrite(() => updateSubjectRecord(id, patch)),
    [],
  );
  const deleteSubject = useCallback((id: string) => runWrite(() => deleteSubjectCascade(id)), []);
  const restoreSubject = useCallback((token: DeleteToken) => runWrite(() => restore(token)), []);
  const reorderSubjects = useCallback(
    (ids: ReadonlyArray<string>) => runWrite(() => reorderSubjectRecords(ids)),
    [],
  );

  return {
    subjects: query.data,
    loading: query.loading,
    error: query.error,
    refresh,
    createSubject,
    updateSubject,
    deleteSubject,
    restoreSubject,
    reorderSubjects,
  };
}
