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

const PLACEHOLDER_ROWS = Array.from({ length: 6 }, (_, index) => index);
const FACTS = Array.from({ length: 4 }, (_, index) => index);
const STATS = Array.from({ length: 4 }, (_, index) => index);

function SkeletonFrame({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reducedMotion) {
      opacity.value = 1;
      return;
    }
    opacity.value = withRepeat(
      withSequence(withTiming(0.45, { duration: 700 }), withTiming(1, { duration: 700 })),
      -1,
    );
    return () => cancelAnimation(opacity);
  }, [opacity, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      testID={reducedMotion ? "loading-skeleton-static" : "loading-skeleton-animated"}
      className={className}
      style={animatedStyle}
    >
      {children}
    </Animated.View>
  );
}

function Block({ className }: { className: string }): React.JSX.Element {
  return <View className={`rounded bg-muted ${className}`} />;
}

/** List-shaped placeholders shown while the Pokédex query is loading. */
export function PokedexSkeleton(): React.JSX.Element {
  return (
    <SkeletonFrame label="Loading" className="gap-4 p-4">
      {PLACEHOLDER_ROWS.map((row) => (
        <View key={row} className="flex-row items-center gap-4 rounded-lg border border-border p-4">
          <Block className="size-16" />
          <View className="flex-1 gap-2">
            <Block className="h-3 w-16" />
            <Block className="h-5 w-1/2" />
            <Block className="h-4 w-3/4" />
          </View>
        </View>
      ))}
    </SkeletonFrame>
  );
}

/** Detail-shaped placeholders shown while the Pokémon query is loading. */
export function PokemonSkeleton(): React.JSX.Element {
  return (
    <SkeletonFrame label="Loading" className="gap-6 p-4">
      <View className="items-center gap-3">
        <Block className="h-4 w-12" />
        <Block className="h-9 w-48" />
        <Block className="h-6 w-32" />
      </View>
      <View className="items-center">
        <Block className="size-60" />
      </View>
      <View className="flex-row flex-wrap gap-3">
        {FACTS.map((fact) => (
          <View key={fact} className="min-w-[45%] flex-1 gap-2 rounded-lg bg-muted p-4">
            <Block className="h-3 w-16 self-center bg-background" />
            <Block className="h-6 w-24 self-center bg-background" />
          </View>
        ))}
      </View>
      <View className="gap-3">
        <Block className="h-6 w-28" />
        {STATS.map((stat) => (
          <View key={stat} className="flex-row items-center gap-2">
            <Block className="h-3 w-28" />
            <Block className="h-3 flex-1" />
            <Block className="h-3 w-8" />
          </View>
        ))}
      </View>
    </SkeletonFrame>
  );
}

/** Evolution-chain-shaped placeholders shown inside a loaded detail screen. */
export function EvolutionsSkeleton(): React.JSX.Element {
  return (
    <SkeletonFrame label="Loading evolutions" className="gap-3 py-2">
      <View className="flex-row gap-3">
        {[0, 1, 2].map((stage) => (
          <View
            key={stage}
            className="flex-1 items-center gap-2 rounded-lg border border-border p-3"
          >
            <Block className="size-12" />
            <Block className="h-4 w-16" />
          </View>
        ))}
      </View>
    </SkeletonFrame>
  );
}
