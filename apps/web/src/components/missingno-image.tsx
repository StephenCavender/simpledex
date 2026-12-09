/** The original MissingNo glitch sprite, scaled without smoothing its pixels. */
export function MissingNoImage(): React.JSX.Element {
  return (
    <img
      src="/missingno.png"
      alt="MissingNo"
      width={160}
      height={160}
      className="object-contain"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
