import type { TourDemo } from '../../lib/tour';
import { AddDemo, DragDemo, MarkDemo, SwipeDemo } from './demosA';
import { MenuDemo, TargetDemo, TasksDemo, WeekDemo } from './demosB';

/** The little looping animation for one tour card. */
export function TourDemoView({ demo }: { demo: TourDemo }) {
  switch (demo) {
    case 'add': return <AddDemo />;
    case 'mark': return <MarkDemo />;
    case 'swipe': return <SwipeDemo />;
    case 'drag': return <DragDemo />;
    case 'menu': return <MenuDemo />;
    case 'week': return <WeekDemo />;
    case 'tasks': return <TasksDemo />;
    case 'target': return <TargetDemo />;
  }
}
