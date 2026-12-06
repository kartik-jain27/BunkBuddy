import { FlexWidget, SvgWidget, TextWidget, type HexColor } from 'react-native-android-widget';

import type { AttendanceStatus } from '../lib/attendance';
import { ringSvg, type WidgetPage, type WidgetSubject, type WidgetUndo } from '../lib/widget';
import { fontSize, layout, radii, spacing, type ThemeColors } from '../theme/tokens';

/** The mark just made from the widget, so its slab can offer to take it back. */
export interface LastTap {
  subjectId: string;
  undo: WidgetUndo;
}

/** Heights in dp, used to work out how many slabs fit. */
export const WIDGET_SIZE = {
  row: layout.tickCrossSize + spacing.xs,
  padding: spacing.sm * 2,
  footer: spacing.xxl,
};

interface Props {
  view: WidgetPage;
  colors: ThemeColors;
  lastTap?: LastTap;
  /** Shown instead of the slabs (no subjects, or a failure). */
  message?: string;
}

// Theme colours used here are all hex literals; the widget library wants them typed as such.
const hex = (color: string) => color as HexColor;

// The list fills the widget with no padding around it: the library misplaces a padded list.
export function TodayWidget({ view, colors, lastTap, message }: Props) {
  if (message) {
    return (
      <FlexWidget clickAction="OPEN_APP" style={{ width: 'match_parent', height: 'match_parent', backgroundColor: hex(colors.surface), borderRadius: radii.xl, padding: spacing.lg, justifyContent: 'center', alignItems: 'center' }}>
        <TextWidget text={message} style={{ color: hex(colors.textMuted), fontSize: fontSize.sm, textAlign: 'center' }} />
      </FlexWidget>
    );
  }

  // A plain picture, not a scrolling list: Android scales it to fit, so nothing gets cut off.
  return (
    <FlexWidget style={{ width: 'match_parent', height: 'match_parent', backgroundColor: hex(colors.background), borderRadius: radii.xl, padding: spacing.sm }}>
      {view.subjects.map((subject) => (
        <FlexWidget key={subject.id} style={{ width: 'match_parent', height: WIDGET_SIZE.row, paddingBottom: spacing.xs }}>
          <Slab subject={subject} page={view.page} colors={colors} undo={lastTap?.subjectId === subject.id ? lastTap.undo : undefined} />
        </FlexWidget>
      ))}
      {view.pages > 1 ? (
        <FlexWidget clickAction="PAGE" clickActionData={{ page: view.page + 1 }} style={{ width: 'match_parent', height: WIDGET_SIZE.footer, justifyContent: 'center', alignItems: 'center' }}>
          <TextWidget text={`More subjects ▾  ${view.page + 1}/${view.pages}`} style={{ color: hex(colors.textMuted), fontSize: fontSize.sm, fontWeight: 'bold' }} />
        </FlexWidget>
      ) : null}
    </FlexWidget>
  );
}

function Slab({ subject, page, colors, undo }: { subject: WidgetSubject; page: number; colors: ThemeColors; undo?: WidgetUndo }) {
  const danger = subject.tone === 'danger';
  const ring = ringSvg(subject, { track: colors.surfaceMuted, arc: danger ? colors.danger : colors.primary, text: colors.text });

  return (
    <FlexWidget style={{ width: 'match_parent', height: 'match_parent', flexDirection: 'row', alignItems: 'center', backgroundColor: hex(danger ? colors.dangerSoft : colors.surface), borderRadius: radii.lg, paddingLeft: spacing.md, paddingRight: spacing.sm }}>
      <FlexWidget style={{ flex: 1 }} clickAction="OPEN_APP">
        <TextWidget text={subject.name} maxLines={1} truncate="END" style={{ color: hex(colors.text), fontSize: fontSize.md, fontWeight: 'bold' }} />
        {undo ? null : <TextWidget text={subject.advice} maxLines={1} truncate="END" style={{ color: hex(danger ? colors.danger : colors.textMuted), fontSize: fontSize.xs }} />}
        {undo ? <TextWidget text="↶ Undo" clickAction="UNDO" clickActionData={{ ...undo, page }} style={{ color: hex(colors.primary), fontSize: fontSize.sm, fontWeight: 'bold' }} /> : null}
      </FlexWidget>
      <SvgWidget svg={ring} style={{ width: layout.minTouchTarget, height: layout.minTouchTarget, marginLeft: spacing.sm }} />
      <MarkButton subject={subject} page={page} tapped="present" colors={colors} />
      <MarkButton subject={subject} page={page} tapped="absent" colors={colors} />
    </FlexWidget>
  );
}

function MarkButton({ subject, page, tapped, colors }: { subject: WidgetSubject; page: number; tapped: AttendanceStatus; colors: ThemeColors }) {
  const present = tapped === 'present';

  return (
    <FlexWidget
      clickAction="MARK"
      clickActionData={{ subjectId: subject.id, tapped, shownTotal: subject.total, page }}
      accessibilityLabel={`Mark ${subject.name} ${tapped}`}
      style={{ width: layout.minTouchTarget, height: layout.tickCrossSize, justifyContent: 'center', alignItems: 'center' }}
    >
      <TextWidget text={present ? '✓' : '✗'} style={{ color: hex(present ? colors.safe : colors.danger), fontSize: fontSize.xxl, fontWeight: 'bold' }} />
    </FlexWidget>
  );
}
