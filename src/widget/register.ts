import { registerWidgetTaskHandler, requestWidgetUpdate } from 'react-native-android-widget';

import { subscribeChanges } from '../db/changes';
import { isHandlingTap, renderToday, widgetTask } from './widgetTask';

registerWidgetTaskHandler(widgetTask);

// Redraw the widget whenever something is changed inside the app.
subscribeChanges(() => {
  if (isHandlingTap()) return;
  requestWidgetUpdate({ widgetName: 'TodayWidget', renderWidget: (info) => renderToday(info.height) }).catch(() => {
    // The widget redraws itself on its next tap or timed update.
  });
});
