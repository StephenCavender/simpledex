import { render, screen } from "@testing-library/react-native";
import { useReducedMotion } from "react-native-reanimated";

import { PokeBall } from "@/components/poke-ball";

const mockUseReducedMotion = jest.mocked(useReducedMotion);

describe("PokeBall", () => {
  beforeEach(() => mockUseReducedMotion.mockReturnValue(false));

  it("animates when reduced motion is disabled", async () => {
    await render(<PokeBall />);

    expect(screen.getByLabelText("Loading")).toHaveProp("testID", "poke-ball-animated");
  });

  it("stays static when reduced motion is enabled", async () => {
    mockUseReducedMotion.mockReturnValue(true);

    await render(<PokeBall />);

    expect(screen.getByLabelText("Loading")).toHaveProp("testID", "poke-ball-static");
  });
});
