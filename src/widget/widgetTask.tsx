/**
 * widgetTask.tsx — draws the Today widget and handles its taps, even while the
 * app is closed. A tap does what ✓ / ✗ on a Today tab card does.
 */

import type { WidgetRepresentation, WidgetTaskHandlerProps } from 'react-native-android-widget';

import { getDatabase, setDatabase } from '../db/client';
import { openAndMigrate } from '../db/migrate';
import { getProfile } from '../db/repo/profile';
import { addExtraRecord, clearRecord, clearSlotRecord, listRecordsForDate, setRecord } from '../db/repo/records';
import { listSlots } from '../db/repo/slots';
import { listSubjectsWithCounts } from '../db/repo/subjects';
import { runWrite } from '../hooks/runWrite';
import { toDateKey } from '../lib/dates';
import { buildDayRows, pickQuickMarkTarget } from '../lib/day';
import { buildWidgetSubjects, pageWidgetSubjects, parseWidgetMark, parseWidgetUndo, type WidgetMark, type WidgetPage } from '../lib/widget';
import { darkColors, lightColors } from '../theme/tokens';
import { TodayWidget, WIDGET_SIZE, type LastTap } from './TodayWidget';

let opening: Promise<void> | null = null;
let queue: Promise<unknown> = Promise.resolve();
let handlingTap = false;

/** True while a widget tap is saving; that tap redraws the widget itself. */
export const isHandlingTap = () => handlingTap;

/** Reuses the app's connection when it is running; otherwise opens one. */
function ensureDatabase(): Promise<void> {
  try {
    getDatabase();
    return Promise.resolve();
  } catch {
    opening ??= openAndMigrate()
      .then(setDatabase)
      .finally(() => {
        opening = null;
      });
    return opening;
  }
}

function represent(view: WidgetPage, lastTap?: LastTap, message?: string): WidgetRepresentation {
  const text = message ?? (view.subjects.length === 0 ? 'Add a subject in the app.' : undefined);
  return {
    light: <TodayWidget view={view} lastTap={lastTap} message={text} colors={lightColors} />,
    dark: <TodayWidget view={view} lastTap={lastTap} message={text} colors={darkColors} />,
  };
}

export async function renderToday(height: number, page = 0, lastTap?: LastTap): Promise<WidgetRepresentation> {
  await ensureDatabase();
  const [subjects, profile] = await Promise.all([listSubjectsWithCounts(), getProfile()]);
  return represent(pageWidgetSubjects(buildWidgetSubjects(subjects, profile.targetPct), height, WIDGET_SIZE, page), lastTap);
}

/** Same rule as the app's quick mark: today's unmarked class, else an extra class. */
async function applyMark({ subjectId, tapped, shownTotal }: WidgetMark): Promise<LastTap | undefined> {
  const subject = (await listSubjectsWithCounts()).find((s) => s.id === subjectId);
  // A changed count means this is a double tap or an old widget: only redraw.
  if (!subject || subject.total !== shownTotal) return undefined;

  const date = toDateKey(new Date());
  const [slots, records] = await Promise.all([listSlots(), listRecordsForDate(date)]);
  const slot = pickQuickMarkTarget(subjectId, buildDayRows(slots, records, date))?.slot;
  if (!slot) return { subjectId, undo: { recordId: await runWrite(() => addExtraRecord(subjectId, date, tapped)) } };

  await runWrite(() => setRecord({ subjectId, slotId: slot.id, date, status: tapped }));
  return { subjectId, undo: { slotId: slot.id, date } };
}

async function applyTap(clickAction: string | undefined, data: Record<string, unknown> | undefined): Promise<LastTap | undefined> {
  const mark = clickAction === 'MARK' ? parseWidgetMark(data) : null;
  const undo = clickAction === 'UNDO' ? parseWidgetUndo(data) : null;
  if (!mark && !undo) return undefined;

  await ensureDatabase();
  handlingTap = true;
  try {
    if (mark) return await applyMark(mark);
    if (undo) await runWrite(() => ('recordId' in undo ? clearRecord(undo.recordId) : clearSlotRecord(undo.slotId, undo.date)));
    return undefined;
  } finally {
    handlingTap = false;
  }
}

export async function widgetTask({ widgetInfo, widgetAction, clickAction, clickActionData, renderWidget }: WidgetTaskHandlerProps): Promise<void> {
  if (widgetAction === 'WIDGET_DELETED') return;

  // One at a time, so quick repeated taps can't both pass the count check.
  const run = queue.then(async () => {
    try {
      const lastTap = widgetAction === 'WIDGET_CLICK' ? await applyTap(clickAction, clickActionData) : undefined;
      const page = widgetAction === 'WIDGET_CLICK' ? Number(clickActionData?.page ?? 0) : 0;
      renderWidget(await renderToday(widgetInfo.height, page, lastTap));
    } catch {
      renderWidget(represent({ subjects: [], page: 0, pages: 1 }, undefined, "Couldn't load or save. Tap to open the app."));
    }
  });
  queue = run;
  await run;
}
