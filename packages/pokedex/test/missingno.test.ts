import { describe, expect, it } from "vitest";
import { isMissingNoSearch } from "../src";

describe("isMissingNoSearch", () => {
  it.each(["missingno", "MissingNo", "MISSINGNO", "  missingno  "])(
    "recognises the easter egg search %j",
    (q) => {
      expect(isMissingNoSearch(q)).toBe(true);
    },
  );

  it.each(["", "missing", "missingno?", "pikachu"])("does not recognise another search %j", (q) => {
    expect(isMissingNoSearch(q)).toBe(false);
  });
});
