/**
 * tour.ts — the cards of the first-run walkthrough. Pure data.
 */

export type TourDemo = 'add' | 'mark' | 'swipe' | 'drag' | 'menu' | 'week' | 'tasks' | 'target';

export interface TourStep {
  id: string;
  demo: TourDemo;
  title: string;
  body: string;
}

export const TOUR_STEPS: ReadonlyArray<TourStep> = [
  { id: 'add', demo: 'add', title: 'Add your subjects', body: 'On the Today tab, tap + above your subject list. You can start from the attended and total classes you already have.' },
  { id: 'mark', demo: 'mark', title: 'Mark a class in one tap', body: 'Tap ✓ if you attended and ✗ if you missed. Tap the same button again to take the mark back.' },
  { id: 'swipe', demo: 'swipe', title: 'Swipe left to delete', body: 'Swipe a subject or a task to the left, then tap the red Delete. You get a few seconds to Undo.' },
  { id: 'drag', demo: 'drag', title: 'Hold and drag to reorder', body: 'Press and hold a subject or a task, then drag it up or down to where you want it.' },
  { id: 'menu', demo: 'menu', title: 'Fix your numbers with ⋮', body: 'Tap the ⋮ on a subject to undo the last mark, or to change its attended and occurred counts.' },
  { id: 'week', demo: 'week', title: 'Set up your timetable once', body: 'On the Week tab, tap Make timetable and enter your class times. Then tap a block to pick a subject or mark a free lecture. Today’s classes get ✓ and ✗ right there.' },
  { id: 'tasks', demo: 'tasks', title: 'Keep your assignments', body: 'On the Tasks tab, tap + and type. Keep typing to add the next one. Tabs group tasks by subject.' },
  { id: 'target', demo: 'target', title: 'Set your target', body: 'In Settings, drag the slider to your college’s minimum. Every “can bunk” number follows it.' },
];
