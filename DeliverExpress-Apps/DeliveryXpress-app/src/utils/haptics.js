import { Platform, Vibration } from 'react-native'

/** Trigger a subtle tactile tap feedback without extra native modules. */
export function selectionTick() {
  try {
    if (Platform.OS === 'android') Vibration.vibrate(10)
  } catch (e) {}
}

/** Trigger crisp feedback when adding items or applying offers. */
export function lightImpact() {
  try {
    if (Platform.OS === 'android') Vibration.vibrate(18)
  } catch (e) {}
}

/** Trigger double-pulse confirmation on order or payment success. */
export function successFeedback() {
  try {
    if (Platform.OS === 'android') Vibration.vibrate([0, 20, 45, 30])
  } catch (e) {}
}
