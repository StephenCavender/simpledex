import { render, screen } from "@testing-library/react-native";
import { useReducedMotion } from "react-native-reanimated";
import { PokedexSkeleton } from "@/components/loading-skeleton";

describe("loading skeletons", () => {
  beforeEach(() => jest.mocked(useReducedMotion).mockReturnValue(false));

  it("pulse while content loads", async () => {
    await render(<PokedexSkeleton />);

    expect(screen.getByLabelText("Loading")).toHaveProp("testID", "loading-skeleton-animated");
  });

  it("are static with reduced motion", async () => {
    jest.mocked(useReducedMotion).mockReturnValue(true);
    await render(<PokedexSkeleton />);

    expect(screen.getByLabelText("Loading")).toHaveProp("testID", "loading-skeleton-static");
  });
});
