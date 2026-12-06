import { Animated } from "react-native";

/** Native-free Reanimated API used by component tests. Expo Router adds `call` to this object. */
export default { ...Animated };

export function useSharedValue<T>(initialValue: T): { value: T } {
  return { value: initialValue };
}

export function useAnimatedStyle<T>(updater: () => T): T {
  return updater();
}

export function withTiming<T>(value: T): T {
  return value;
}

export function withSequence<T>(...values: T[]): T {
  const value = values.at(-1);
  if (value === undefined) throw new Error("withSequence needs an animation");
  return value;
}

export function withRepeat<T>(value: T): T {
  return value;
}

export function cancelAnimation(_animation: { value: unknown }): void {}

export const useReducedMotion = jest.fn(() => false);
