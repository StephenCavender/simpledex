import { ENCOUNTER_FALLBACK_MS, EncounterSession } from "@simpledex/pokedex";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { EncounterArtworkContext } from "@/components/encounter-artwork-context";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const STRIPES = Array.from({ length: 10 }, (_, index) => index);

const EncounterContext = createContext<React.RefObject<EncounterSession> | null>(null);

/** Remembers the encounter for the lifetime of the app's root layout. */
export function EncounterProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const encountered = useRef(new EncounterSession());
  return <EncounterContext.Provider value={encountered}>{children}</EncounterContext.Provider>;
}

/**
 * Plays a short battle-intro wipe over content that renders normally underneath.
 * The root provider ensures later Pokémon screens don't play it again.
 */
export function EncounterScene({ children }: { children: React.ReactNode }): React.JSX.Element {
  const encountered = useContext(EncounterContext);
  if (!encountered) throw new Error("EncounterScene must be inside EncounterProvider");
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(() => encountered.current.shouldPlay(reducedMotion));
  const wipe = useSharedValue(0);
  const flash = useSharedValue(1);

  useEffect(() => {
    encountered.current.markPlayed();
  }, [encountered]);

  useEffect(() => {
    if (reducedMotion) setVisible(false);
  }, [reducedMotion]);

  useEffect(() => {
    if (!visible) return;
    const timeout = setTimeout(() => setVisible(false), ENCOUNTER_FALLBACK_MS);
    return () => clearTimeout(timeout);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    wipe.value = withTiming(1, { duration: 400 });
    flash.value = withRepeat(
      withSequence(withTiming(0.35, { duration: 120 }), withTiming(1, { duration: 120 })),
      -1,
    );
    return () => {
      cancelAnimation(wipe);
      cancelAnimation(flash);
    };
  }, [flash, visible, wipe]);

  const wipeStyle = useAnimatedStyle(() => ({
    opacity: flash.value,
    transform: [{ translateX: -360 * (1 - wipe.value) }],
  }));

  return (
    <View className="flex-1">
      <EncounterArtworkContext.Provider value={() => setVisible(false)}>
        {children}
      </EncounterArtworkContext.Provider>
      {visible && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skip encounter"
          testID="encounter-scene"
          onPress={() => setVisible(false)}
          className="absolute inset-0 z-50"
        >
          <Animated.View className="flex-1" style={wipeStyle}>
            {STRIPES.map((stripe) => (
              <View
                key={stripe}
                className={`flex-1 ${stripe % 2 === 0 ? "bg-foreground" : "bg-background"}`}
              />
            ))}
          </Animated.View>
        </Pressable>
      )}
    </View>
  );
}
