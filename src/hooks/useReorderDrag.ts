/**
 * useReorderDrag.ts — long-press-and-drag reordering for the Home list.
 * Rows slide aside while the dragged row follows the finger, and the list
 * auto-scrolls near the top and bottom edges.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, type FlatList, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { moveItem, shiftFor, targetIndex } from '../lib/reorder';

const EDGE = 70;
const SPEED = 14;
const BOTTOM_INSET = 84;

interface DragState {
  ids: string[];
  from: number;
  target: number;
  dy: number;
  effective: number;
  startScroll: number;
  grabbed: boolean;
}

interface Options {
  visibleIds: string[];
  onDrop: (visibleOrder: string[]) => void;
}

export function useReorderDrag<ItemT>({ visibleIds, onDrop }: Options) {
  const listRef = useRef<FlatList<ItemT>>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragY = useRef(new Animated.Value(0)).current;
  const shifts = useRef<Record<string, Animated.Value>>({});
  const rows = useRef<Record<string, { y: number; height: number }>>({});
  const scrollY = useRef(0);
  const viewport = useRef(0);
  const content = useRef(0);
  const drag = useRef<DragState | null>(null);
  const idsRef = useRef(visibleIds);
  idsRef.current = visibleIds;

  const getShift = useCallback((id: string) => {
    if (!shifts.current[id]) shifts.current[id] = new Animated.Value(0);
    return shifts.current[id];
  }, []);

  const resetVisuals = useCallback(() => {
    dragY.setValue(0);
    Object.values(shifts.current).forEach((v) => v.setValue(0));
  }, [dragY]);

  const startDrag = useCallback((id: string) => {
    const ids = idsRef.current;
    const from = ids.indexOf(id);
    if (from < 0) return;
    resetVisuals();
    drag.current = { ids, from, target: from, dy: 0, effective: 0, startScroll: scrollY.current, grabbed: false };
    setDraggingId(id);
  }, [resetVisuals]);

  const update = useCallback((dy: number) => {
    const d = drag.current;
    if (!d) return;
    d.dy = dy;
    const effective = dy + scrollY.current - d.startScroll;
    d.effective = effective;
    dragY.setValue(effective);
    const heights = d.ids.map((id) => rows.current[id]?.height ?? 0);
    const target = targetIndex(heights, d.from, effective);
    if (target === d.target) return;
    d.target = target;
    const draggedHeight = heights[d.from];
    d.ids.forEach((id, index) => {
      if (index === d.from) return;
      Animated.timing(getShift(id), { toValue: shiftFor(index, d.from, target, draggedHeight), duration: 160, useNativeDriver: true }).start();
    });
  }, [dragY, getShift]);

  const grab = useCallback(() => {
    if (drag.current) drag.current.grabbed = true;
  }, []);

  const finish = useCallback((dy: number) => {
    const d = drag.current;
    if (!d) return;
    update(dy);
    const order = moveItem(d.ids, d.from, d.target);
    const moved = d.target !== d.from;
    drag.current = null;
    resetVisuals();
    setDraggingId(null);
    if (moved) onDrop(order);
  }, [onDrop, resetVisuals, update]);

  const cancel = useCallback(() => {
    drag.current = null;
    resetVisuals();
    setDraggingId(null);
  }, [resetVisuals]);

  /** Finger lifted after a long press with no drag: leave drag mode. */
  const release = useCallback(() => {
    setTimeout(() => {
      if (drag.current && !drag.current.grabbed) cancel();
    }, 150);
  }, [cancel]);

  useEffect(() => {
    if (draggingId === null) return;
    const timer = setInterval(() => {
      const d = drag.current;
      if (!d) return;
      const row = rows.current[d.ids[d.from]];
      if (!row) return;
      const top = row.y + d.effective - scrollY.current;
      const bottom = top + row.height;
      let next = scrollY.current;
      if (top < EDGE) next -= SPEED;
      else if (bottom > viewport.current - BOTTOM_INSET) next += SPEED;
      const max = Math.max(0, content.current - viewport.current);
      next = Math.max(0, Math.min(max, next));
      if (next === scrollY.current) return;
      scrollY.current = next;
      listRef.current?.scrollToOffset({ offset: next, animated: false });
      update(d.dy);
    }, 16);
    return () => clearInterval(timer);
  }, [draggingId, update]);

  const reportRow = useCallback((id: string, e: LayoutChangeEvent) => {
    rows.current[id] = { y: e.nativeEvent.layout.y, height: e.nativeEvent.layout.height };
  }, []);

  const listProps = {
    scrollEnabled: draggingId === null,
    scrollEventThrottle: 16,
    onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollY.current = e.nativeEvent.contentOffset.y;
    },
    onLayout: (e: LayoutChangeEvent) => {
      viewport.current = e.nativeEvent.layout.height;
    },
    onContentSizeChange: (_w: number, h: number) => {
      content.current = h;
    },
  };

  return { listRef, listProps, draggingId, dragY, getShift, reportRow, startDrag, grab, update, finish, cancel, release };
}
