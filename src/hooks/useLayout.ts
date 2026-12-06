/**
 * useLayout.ts — the day's time blocks, which weekdays have classes, and the
 * actions that fill the blocks. Live like the other hooks.
 */

import { useCallback, useMemo } from 'react';

import {
  assignSubject as assignSubjectRecord,
  clearCell as clearCellRecord,
  clearLayout as clearLayoutRecords,
  listLayout,
  markFree as markFreeRecord,
  saveLayout as saveLayoutRecords,
  setBlockTimes as setBlockTimesRecords,
  type LayoutData,
} from '../db/repo/layout';
import type { Block, BlockDraft } from '../lib/layout';
import { runWrite } from './runWrite';
import { useLiveQuery } from './useLiveQuery';
import { useProfile } from './useProfile';

const EMPTY: LayoutData = { blocks: [], freeKeys: [] };

export interface UseLayoutResult {
  blocks: Block[];
  freeKeys: ReadonlySet<string>;
  classDays: number[];
  loading: boolean;
  error: string | null;
  saveLayout: (drafts: ReadonlyArray<BlockDraft>, days: ReadonlyArray<number>) => Promise<void>;
  clearLayout: () => Promise<void>;
  setBlockTimes: (updates: ReadonlyArray<Pick<Block, 'id' | 'start' | 'end'>>) => Promise<void>;
  assignSubject: (blockId: string, weekday: number, subjectId: string) => Promise<void>;
  markFree: (blockId: string, weekday: number) => Promise<void>;
  clearCell: (blockId: string, weekday: number) => Promise<void>;
}

export function useLayout(): UseLayoutResult {
  const query = useLiveQuery(listLayout, EMPTY, "Couldn't load your timetable.");
  const { profile } = useProfile();
  const freeKeys = useMemo(() => new Set(query.data.freeKeys), [query.data.freeKeys]);

  const saveLayout = useCallback((drafts: ReadonlyArray<BlockDraft>, days: ReadonlyArray<number>) => runWrite(() => saveLayoutRecords(drafts, days)), []);
  const clearLayout = useCallback(() => runWrite(() => clearLayoutRecords()), []);
  const setBlockTimes = useCallback((updates: ReadonlyArray<Pick<Block, 'id' | 'start' | 'end'>>) => runWrite(() => setBlockTimesRecords(updates)), []);
  const assignSubject = useCallback((blockId: string, weekday: number, subjectId: string) => runWrite(() => assignSubjectRecord(blockId, weekday, subjectId)), []);
  const markFree = useCallback((blockId: string, weekday: number) => runWrite(() => markFreeRecord(blockId, weekday)), []);
  const clearCell = useCallback((blockId: string, weekday: number) => runWrite(() => clearCellRecord(blockId, weekday)), []);

  return {
    blocks: query.data.blocks,
    freeKeys,
    classDays: profile?.classDays ?? [1, 2, 3, 4, 5],
    loading: query.loading,
    error: query.error,
    saveLayout,
    clearLayout,
    setBlockTimes,
    assignSubject,
    markFree,
    clearCell,
  };
}
