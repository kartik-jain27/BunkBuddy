import { useRef, type ReactNode } from 'react';
import { Animated, PanResponder } from 'react-native';

interface DragRowProps {
  dragging: boolean;
  /** Follows the finger while this row is dragged. */
  dragY: Animated.Value;
  /** Slides the row aside while another row is dragged. */
  shift: Animated.Value;
  onGrab: () => void;
  onDrag: (distanceY: number) => void;
  onDragEnd: (distanceY: number) => void;
  onDragCancel: () => void;
  children: ReactNode;
}

/**
 * Wraps a list row for useReorderDrag. The row starts the drag itself (long
 * press); this wrapper only claims the touch once dragging has begun.
 */
export function DragRow({ dragging, dragY, shift, onGrab, onDrag, onDragEnd, onDragCancel, children }: DragRowProps) {
  const live = useRef({ dragging, onGrab, onDrag, onDragEnd, onDragCancel });
  live.current = { dragging, onGrab, onDrag, onDragEnd, onDragCancel };
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: () => live.current.dragging,
      onMoveShouldSetPanResponderCapture: () => live.current.dragging,
      onPanResponderGrant: () => live.current.onGrab(),
      onPanResponderMove: (_, gesture) => live.current.onDrag(gesture.dy),
      onPanResponderRelease: (_, gesture) => live.current.onDragEnd(gesture.dy),
      onPanResponderTerminate: () => live.current.onDragCancel(),
      onPanResponderTerminationRequest: () => false,
    }),
  ).current;

  return (
    <Animated.View {...panResponder.panHandlers} style={{ transform: [{ translateY: dragging ? dragY : shift }] }}>
      {children}
    </Animated.View>
  );
}
