import { fireEvent, render, screen } from "@testing-library/react-native";
import { Text, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { EncounterProvider, EncounterScene } from "@/components/encounter";

const mockUseReducedMotion = jest.mocked(useReducedMotion);

describe("EncounterScene", () => {
  beforeEach(() => mockUseReducedMotion.mockReturnValue(false));

  it("plays once per session, can be skipped, and never delays content", async () => {
    const { rerender } = await render(
      <EncounterProvider>
        <EncounterScene key="eevee">
          <Text>eevee</Text>
          <View testID="eevee-artwork" />
        </EncounterScene>
      </EncounterProvider>,
    );

    expect(screen.getByText("eevee")).toBeOnTheScreen();
    expect(screen.getByTestId("eevee-artwork")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Skip encounter" }));
    expect(screen.queryByRole("button", { name: "Skip encounter" })).not.toBeOnTheScreen();

    await rerender(
      <EncounterProvider>
        <EncounterScene key="flareon">
          <Text>flareon</Text>
        </EncounterScene>
      </EncounterProvider>,
    );

    expect(screen.getByText("flareon")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Skip encounter" })).not.toBeOnTheScreen();
  });

  it("doesn't play when reduced motion is enabled", async () => {
    mockUseReducedMotion.mockReturnValue(true);

    await render(
      <EncounterProvider>
        <EncounterScene>
          <Text>eevee</Text>
        </EncounterScene>
      </EncounterProvider>,
    );

    expect(screen.getByText("eevee")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Skip encounter" })).not.toBeOnTheScreen();
  });
});
