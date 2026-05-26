import { useMemo } from "react";
import { generatePath } from "../lib/pathGenerator";
import type { GridState, OverlayConfig } from "../types";

type Props = {
  state: GridState;
  overlay: OverlayConfig;
};

function OverlayGrid({
  width,
  height,
  cols,
  rows,
}: {
  width: number;
  height: number;
  cols: number;
  rows: number;
}) {
  const lines = [];
  for (let i = 1; i < cols; i++) {
    const x = (width / cols) * i;
    lines.push(
      <line key={`v${i}`} x1={x} y1={0} x2={x} y2={height} vectorEffect="non-scaling-stroke" />,
    );
  }
  for (let j = 1; j < rows; j++) {
    const y = (height / rows) * j;
    lines.push(
      <line key={`h${j}`} x1={0} y1={y} x2={width} y2={y} vectorEffect="non-scaling-stroke" />,
    );
  }
  return (
    <g className="preview-overlay">
      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
      {lines}
    </g>
  );
}

export function ShapePreview({ state, overlay }: Props) {
  const result = useMemo(
    () =>
      generatePath({
        cells: state.cells,
        columnWidths: state.columnWidths,
        rowHeights: state.rowHeights,
        radius: state.radius,
      }),
    [state.cells, state.columnWidths, state.rowHeights, state.radius],
  );

  const hasShape = result.d.length > 0;
  const showCanvas = hasShape || overlay.enabled;

  return (
    <div className="preview">
      <div className="preview-frame">
        {showCanvas ? (
          <svg
            viewBox={`0 0 ${result.width} ${result.height}`}
            preserveAspectRatio="xMidYMid meet"
            xmlns="http://www.w3.org/2000/svg"
          >
            {hasShape && <path d={result.d} fill="#3E87FF" />}
            {overlay.enabled && (
              <OverlayGrid
                width={result.width}
                height={result.height}
                cols={overlay.cols}
                rows={overlay.rows}
              />
            )}
          </svg>
        ) : (
          <div className="preview-empty">Wähle Zellen, um eine Form zu erzeugen</div>
        )}
      </div>
    </div>
  );
}
