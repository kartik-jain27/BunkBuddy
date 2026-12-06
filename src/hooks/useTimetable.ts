/**
 * useTimetable.ts — the weekly slots plus editor actions. Live like the others.
 */

import { useCallback } from 'react';

import {
  createSlots as createSlotRecords,
  deleteSlot as deleteSlotRecord,
  listSlots,
  restoreSlot as restoreSlotRecord,
  updateSlot as updateSlotRecord,
  type SlotPatch,
} from '../db/repo/slots';
import type { Slot, SlotDraft } from '../lib/timetable';
import { runWrite } from './runWrite';
import { useLiveQuery } from './useLiveQuery';

export interface UseTimetableResult {
  slots: Slot[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createSlots: (drafts: SlotDraft[]) => Promise<Slot[]>;
  updateSlot: (id: string, patch: SlotPatch) => Promise<void>;
  deleteSlot: (id: string) => Promise<void>;
  restoreSlot: (id: string) => Promise<void>;
}

const NO_SLOTS: Slot[] = [];

export function useTimetable(): UseTimetableResult {
  const query = useLiveQuery(listSlots, NO_SLOTS, "Couldn't load your timetable.");
  const { refresh: refreshQuery } = query;

  const refresh = useCallback(async (): Promise<void> => {
    refreshQuery();
  }, [refreshQuery]);

  const createSlots = useCallback((drafts: SlotDraft[]) => runWrite(() => createSlotRecords(drafts)), []);
  const updateSlot = useCallback(
    (id: string, patch: SlotPatch) => runWrite(() => updateSlotRecord(id, patch)),
    [],
  );
  const deleteSlot = useCallback((id: string) => runWrite(() => deleteSlotRecord(id)), []);
  const restoreSlot = useCallback((id: string) => runWrite(() => restoreSlotRecord(id)), []);

  return {
    slots: query.data,
    loading: query.loading,
    error: query.error,
    refresh,
    createSlots,
    updateSlot,
    deleteSlot,
    restoreSlot,
  };
}
