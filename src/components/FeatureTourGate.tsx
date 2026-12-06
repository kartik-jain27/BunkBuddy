import { useState } from 'react';

import { useProfile } from '../hooks/useProfile';
import { FeatureTour } from './FeatureTour';

/** Shows the walkthrough the first time the app opens, then never again on its own. */
export function FeatureTourGate() {
  const { profile, updateProfile } = useProfile();
  const [dismissed, setDismissed] = useState(false);
  const visible = profile !== null && !profile.onboarded && !dismissed;

  const close = () => {
    setDismissed(true);
    updateProfile({ onboarded: true }).catch(() => undefined);
  };

  return <FeatureTour visible={visible} onClose={close} />;
}
