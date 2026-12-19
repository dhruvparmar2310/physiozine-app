import * as Haptics from 'expo-haptics';

import { getState } from '../store/appStore';

// Light tap feedback that respects the Settings switch.
export const tap = () => {
  if (getState().haptics) Haptics.selectionAsync().catch(() => {});
};
export const success = () => {
  if (getState().haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
};
