import { Image } from "expo-image";

const MISSINGNO_SIZE = 160;

/** The original MissingNo glitch sprite. */
export function MissingNoImage(): React.JSX.Element {
  return (
    <Image
      source={require("../../assets/images/missingno.png")}
      role="img"
      accessibilityRole="image"
      alt="MissingNo"
      accessibilityLabel="MissingNo"
      contentFit="contain"
      style={{ width: MISSINGNO_SIZE, height: MISSINGNO_SIZE }}
    />
  );
}
