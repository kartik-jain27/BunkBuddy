import { TOUR_STEPS } from './tour';

describe('TOUR_STEPS', () => {
  it('has unique ids and a title and body on every card', () => {
    expect(new Set(TOUR_STEPS.map((s) => s.id)).size).toBe(TOUR_STEPS.length);
    for (const step of TOUR_STEPS) {
      expect(step.title.length).toBeGreaterThan(0);
      expect(step.body.length).toBeGreaterThan(0);
    }
  });
  it('shows each demo at most once', () => {
    expect(new Set(TOUR_STEPS.map((s) => s.demo)).size).toBe(TOUR_STEPS.length);
  });
});
