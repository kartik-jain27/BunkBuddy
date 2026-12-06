import { applyVisibleOrder, moveItem, shiftFor, sortByOrder, targetIndex } from './reorder';

const H = [100, 100, 100, 100];

describe('targetIndex', () => {
  it('stays put for small drags', () => {
    expect(targetIndex(H, 1, 0)).toBe(1);
    expect(targetIndex(H, 1, 49)).toBe(1);
    expect(targetIndex(H, 1, -49)).toBe(1);
  });
  it('moves down when the leading edge passes the next row midpoint', () => {
    expect(targetIndex(H, 0, 51)).toBe(1);
    expect(targetIndex(H, 0, 151)).toBe(2);
    expect(targetIndex(H, 0, 9999)).toBe(3);
  });
  it('moves up symmetrically and clamps at the top', () => {
    expect(targetIndex(H, 3, -51)).toBe(2);
    expect(targetIndex(H, 3, -251)).toBe(0);
    expect(targetIndex(H, 3, -9999)).toBe(0);
  });
});

describe('shiftFor', () => {
  it('slides rows between from and to by the dragged height', () => {
    expect(shiftFor(1, 0, 2, 100)).toBe(-100);
    expect(shiftFor(2, 0, 2, 100)).toBe(-100);
    expect(shiftFor(3, 0, 2, 100)).toBe(0);
    expect(shiftFor(0, 0, 2, 100)).toBe(0);
    expect(shiftFor(1, 2, 0, 100)).toBe(100);
    expect(shiftFor(0, 2, 0, 100)).toBe(100);
    expect(shiftFor(2, 2, 0, 100)).toBe(0);
  });
});

describe('moveItem / applyVisibleOrder / sortByOrder', () => {
  it('moves an item', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
  });
  it('keeps hidden rows in place when reordering a filtered view', () => {
    expect(applyVisibleOrder(['a', 'x', 'b', 'y', 'c'], ['c', 'a', 'b'])).toEqual(['c', 'x', 'a', 'y', 'b']);
  });
  it('sorts by a given order', () => {
    const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    expect(sortByOrder(items, ['c', 'a']).map((i) => i.id)).toEqual(['c', 'a', 'b']);
  });
});
