import { groupByMonth } from './history';

describe('groupByMonth', () => {
  const r = (id: string, date: string) => ({ id, date });
  it('groups newest month first and newest day first', () => {
    const groups = groupByMonth([
      r('a', '2026-10-30'), r('b', '2026-11-02'), r('c', '2026-11-05'), r('d', '2026-09-01'),
    ]);
    expect(groups.map((g) => g.label)).toEqual(['November 2026', 'October 2026', 'September 2026']);
    expect(groups[0].records.map((x) => x.id)).toEqual(['c', 'b']);
  });
  it('returns [] for no records', () => {
    expect(groupByMonth([])).toEqual([]);
  });
  it('does not mutate its input', () => {
    const input = [r('a', '2026-01-01'), r('b', '2026-02-01')];
    groupByMonth(input);
    expect(input.map((x) => x.id)).toEqual(['a', 'b']);
  });
});
