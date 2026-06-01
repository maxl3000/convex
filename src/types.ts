export type Cells = boolean[][];

export type AspectFormat = "16:9" | "3:2" | "1:1" | "2:3" | "custom";

export type GridState = {
  cols: number;
  rows: number;
  columnWidths: number[];
  rowHeights: number[];
  cells: Cells;
  radius: number;
  uniformMode: boolean;
  format: AspectFormat;
};

export type OverlayConfig = {
  enabled: boolean;
  cols: number;
  rows: number;
};

export type Point = { x: number; y: number };

export type Direction = "right" | "down" | "left" | "up";

export type CornerType = "convex" | "concave" | "straight" | "saddle" | "none";

export type BoundaryEdge = {
  from: Point;
  to: Point;
  dir: Direction;
};
