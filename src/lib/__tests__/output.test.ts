import { describe, expect, it } from "vitest";
import { generatePath } from "../pathGenerator";
import { toCssClipPathShape, toShapeBody } from "../output";

describe("toCssClipPathShape", () => {
  it("empty path yields empty output", () => {
    const out = generatePath({
      cells: [[false]],
      columnWidths: [100],
      rowHeights: [100],
      radius: 10,
    });
    expect(toCssClipPathShape(out)).toBe("");
  });

  it("single rounded rect cell produces from/line/arc/close", () => {
    const out = generatePath({
      cells: [[true]],
      columnWidths: [100],
      rowHeights: [100],
      radius: 20,
    });
    const css = toCssClipPathShape(out);
    expect(css).toMatch(/^clip-path: shape\(\n/);
    expect(css).toMatch(/from \d+(\.\d+)?% \d+(\.\d+)?%/);
    expect(css.match(/line to/g)?.length).toBe(4);
    expect(css.match(/arc to/g)?.length).toBe(4);
    expect(css).toMatch(/cw small/);
    expect(css).toMatch(/close\n\);$/);
  });

  it("converts coords to percentages of width/height (2:3 box)", () => {
    const out = generatePath({
      cells: [[true]],
      columnWidths: [800],
      rowHeights: [1200],
      radius: 50,
    });
    const body = toShapeBody(out);
    // radius 50 of 800px width = 6.25%, of 1200px height ≈ 4.167%
    expect(body).toContain("of 6.25% 4.167%");
    // first arc top-right corner ends at (800, 50) → 100% 4.167%
    expect(body).toContain("arc to 100% 4.167% of 6.25% 4.167% cw small");
  });

  it("concave corner (L-shape) emits ccw arc", () => {
    const out = generatePath({
      cells: [
        [true, true],
        [true, false],
      ],
      columnWidths: [100, 100],
      rowHeights: [100, 100],
      radius: 20,
    });
    const body = toShapeBody(out);
    expect(body.match(/ cw small/g)?.length).toBe(5);
    expect(body.match(/ ccw small/g)?.length).toBe(1);
  });

  it("disconnected subpaths use move to between closes", () => {
    const out = generatePath({
      cells: [[true, false, true]],
      columnWidths: [100, 100, 100],
      rowHeights: [100],
      radius: 10,
    });
    const body = toShapeBody(out);
    expect(body.match(/from /g)?.length).toBe(1);
    expect(body.match(/move to /g)?.length).toBe(1);
    expect(body.match(/close/g)?.length).toBe(2);
  });
});
