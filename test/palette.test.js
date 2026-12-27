import assert from "node:assert/strict";
import test from "node:test";
import { THEMES, themeColors } from "../src/core/palette.js";

for (const [id, theme] of Object.entries(THEMES)) {
  test(`${id} theme has valid colors and returns them correctly`, () => {
    const expectedColors = Object.fromEntries(
      Object.entries(theme).filter(([key]) => key !== "name")
    );

    for (const [key, value] of Object.entries(expectedColors)) {
      assert.match(
        value,
        /^#[0-9a-f]{6}$/i,
        `${id}.${key} should be a valid #rrggbb hex color`
      );
    }

    assert.deepEqual(
      themeColors(id).colors,
      expectedColors,
      `themeColors("${id}") should return the expected colors`
    );
  });
}
