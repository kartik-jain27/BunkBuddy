import { cardStatus } from './cardStatus';

describe('cardStatus', () => {
  it('no data', () => {
    expect(cardStatus({ present: 0, total: 0 }, 75)).toEqual({ tone: 'none', value: null, label: 'Mark a class to see your numbers' });
  });
  it('safe: how many can be bunked', () => {
    expect(cardStatus({ present: 20, total: 23 }, 75)).toEqual({ tone: 'safe', value: 3, label: 'classes you can bunk' });
    expect(cardStatus({ present: 9, total: 11 }, 75)).toEqual({ tone: 'safe', value: 1, label: 'class you can bunk' });
  });
  it('warning: on the edge, zero to spare', () => {
    expect(cardStatus({ present: 3, total: 4 }, 75)).toEqual({ tone: 'warning', value: 0, label: 'classes you can bunk' });
  });
  it('danger: how many to attend', () => {
    expect(cardStatus({ present: 8, total: 13 }, 75)).toEqual({ tone: 'danger', value: 7, label: 'classes to attend' });
    expect(cardStatus({ present: 7, total: 10 }, 75)).toEqual({ tone: 'danger', value: 2, label: 'classes to attend' });
  });
  it('danger at 100% target is unreachable', () => {
    expect(cardStatus({ present: 9, total: 10 }, 100)).toEqual({ tone: 'danger', value: null, label: "100% can't be reached anymore" });
  });
});
