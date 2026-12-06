import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';

/** Id of the row being dragged, or null. Provide it around the list. */
export const DragIdContext = createContext<string | null>(null);

interface CellProps {
  item: { id: string };
  style?: StyleProp<ViewStyle>;
  onLayout?: (e: LayoutChangeEvent) => void;
  children?: ReactNode;
}

/**
 * A stable CellRendererComponent for a draggable FlatList: it lifts the dragged
 * row above its neighbours and reports every row's layout to the drag hook.
 * Pass `reportRow` from useReorderDrag; the identity only changes if it does.
 */
export function useDragCell(reportRow: (id: string, e: LayoutChangeEvent) => void) {
  return useMemo(
    () =>
      function DragCell({ item, style, onLayout, children }: CellProps) {
        const draggingId = useContext(DragIdContext);
        return (
          <View
            style={[style, { zIndex: draggingId === item.id ? 10 : 0 }]}
            onLayout={(e) => {
              reportRow(item.id, e);
              onLayout?.(e);
            }}
          >
            {children}
          </View>
        );
      },
    [reportRow],
  );
}
