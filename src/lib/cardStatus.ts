import { canBunk, mustAttend, riskLevel, type Counts } from './attendance';

export type CardTone = 'safe' | 'warning' | 'danger' | 'none';

export interface CardStatus {
  tone: CardTone;
  /** The big number, or null when there is nothing to count. */
  value: number | null;
  /** The short words beside it. */
  label: string;
}

function classes(n: number): string {
  return n === 1 ? 'class' : 'classes';
}

/** What a subject card shows: how many classes can be bunked, or must be attended. */
export function cardStatus(c: Counts, target: number): CardStatus {
  switch (riskLevel(c, target)) {
    case 'no-data':
      return { tone: 'none', value: null, label: 'Mark a class to see your numbers' };
    case 'safe': {
      const n = canBunk(c, target);
      return { tone: 'safe', value: n, label: `${classes(n)} you can bunk` };
    }
    case 'warning':
      return { tone: 'warning', value: 0, label: 'classes you can bunk' };
    case 'danger': {
      const n = mustAttend(c, target);
      if (n === null) return { tone: 'danger', value: null, label: `${target}% can't be reached anymore` };
      return { tone: 'danger', value: n, label: `${classes(n)} to attend` };
    }
  }
}
