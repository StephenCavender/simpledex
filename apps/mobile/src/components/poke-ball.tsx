import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const THROW_DURATION = 350;
const WOBBLE_DURATION = 120;
const CYCLE_DURATION = 1600;

interface PokeBallProps {
  /** Announced instead of the removed loading text. */
  label?: string;
  /** Width and height in points. */
  size?: number;
}

/** A Poké Ball that arcs in, wobbles three times, and clicks shut on repeat. */
export function PokeBall({ label = "Loading", size = 48 }: PokeBallProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const throwProgress = useSharedValue(reducedMotion ? 1 : 0);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) {
      throwProgress.value = 1;
      rotation.value = 0;
      scale.value = 1;
      return;
    }

    throwProgress.value = withRepeat(
      withSequence(
        withTiming(1, { duration: THROW_DURATION }),
        withTiming(1, { duration: CYCLE_DURATION - THROW_DURATION }),
        withTiming(0, { duration: 0 }),
      ),
      -1,
    );
    rotation.value = withRepeat(
      withSequence(
        withTiming(0, { duration: THROW_DURATION }),
        ...[-18, 18, -18, 18, -18, 18, 0].map((angle) =>
          withTiming(angle, { duration: WOBBLE_DURATION }),
        ),
        withTiming(0, {
          duration: CYCLE_DURATION - THROW_DURATION - 7 * WOBBLE_DURATION,
        }),
      ),
      -1,
    );
    scale.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1190 }),
        withTiming(0.9, { duration: 60 }),
        withTiming(1, { duration: 60 }),
        withTiming(1, { duration: CYCLE_DURATION - 1310 }),
      ),
      -1,
    );

    return () => {
      cancelAnimation(throwProgress);
      cancelAnimation(rotation);
      cancelAnimation(scale);
    };
  }, [reducedMotion, rotation, scale, throwProgress]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: -56 * (1 - throwProgress.value) },
      { translateY: -40 * (1 - throwProgress.value) },
      { rotate: `${rotation.value}deg` },
      { scale: scale.value },
    ],
  }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      testID={reducedMotion ? "poke-ball-static" : "poke-ball-animated"}
      className="items-center justify-center"
      style={{ width: size, height: size }}
    >
      <Animated.View
        className="overflow-hidden rounded-full border-2 border-foreground bg-card"
        style={[{ width: size, height: size }, animatedStyle]}
      >
        <View className="h-1/2 bg-poke-ball" />
        <View className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-foreground" />
        <View className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-foreground bg-card">
          <View className="size-1.5 rounded-full border border-foreground bg-card" />
        </View>
      </Animated.View>
    </View>
  );
}
