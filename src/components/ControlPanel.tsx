import type { AspectFormat, GridState, OverlayConfig } from "../types";

type Props = {
  state: GridState;
  totalWidth: number;
  totalHeight: number;
  overlay: OverlayConfig;
  onCols: (n: number) => void;
  onRows: (n: number) => void;
  onRadius: (n: number) => void;
  onUniformMode: (v: boolean) => void;
  onFormat: (f: AspectFormat) => void;
  onCanvasSize: (w: number, h: number) => void;
  onOverlayChange: (next: OverlayConfig) => void;
  onClear: () => void;
  onFill: () => void;
};

const FORMATS: { id: AspectFormat; label: string }[] = [
  { id: "16:9", label: "16:9" },
  { id: "3:2", label: "3:2" },
  { id: "1:1", label: "1:1" },
  { id: "2:3", label: "2:3" },
  { id: "custom", label: "Custom" },
];

export function ControlPanel({
  state,
  totalWidth,
  totalHeight,
  overlay,
  onCols,
  onRows,
  onRadius,
  onUniformMode,
  onFormat,
  onCanvasSize,
  onOverlayChange,
  onClear,
  onFill,
}: Props) {
  const minCellSide = Math.min(
    Math.min(...state.columnWidths),
    Math.min(...state.rowHeights),
  );
  const maxRadius = Math.floor(minCellSide / 2);

  return (
    <div className="controls">
      <div className="control-row">
        <label>
          Spalten
          <input
            type="number"
            min={1}
            max={30}
            value={state.cols}
            onChange={(e) => onCols(parseInt(e.target.value || "1", 10))}
          />
        </label>
        <label>
          Reihen
          <input
            type="number"
            min={1}
            max={30}
            value={state.rows}
            onChange={(e) => onRows(parseInt(e.target.value || "1", 10))}
          />
        </label>
      </div>

      <div className="control-group">
        <span className="control-label">Format</span>
        <div className="seg">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              className={state.format === f.id ? "active" : ""}
              onClick={() => onFormat(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        {state.format === "custom" && (
          <div className="control-row">
            <label>
              Breite
              <input
                type="number"
                min={1}
                value={Math.round(totalWidth)}
                onChange={(e) =>
                  onCanvasSize(Math.max(1, Number(e.target.value) || 1), totalHeight)
                }
              />
            </label>
            <label>
              Höhe
              <input
                type="number"
                min={1}
                value={Math.round(totalHeight)}
                onChange={(e) =>
                  onCanvasSize(totalWidth, Math.max(1, Number(e.target.value) || 1))
                }
              />
            </label>
          </div>
        )}
      </div>

      <div className="control-row">
        <label className="full">
          Radius: {state.radius}
          <input
            type="range"
            min={0}
            max={Math.max(10, maxRadius)}
            value={Math.min(state.radius, maxRadius)}
            onChange={(e) => onRadius(parseInt(e.target.value, 10))}
          />
        </label>
      </div>

      <div className="control-row">
        <label className="checkbox">
          <input
            type="checkbox"
            checked={state.uniformMode}
            onChange={(e) => onUniformMode(e.target.checked)}
          />
          Gleichgroße Zellen
        </label>
      </div>

      <div className="control-group">
        <label className="checkbox">
          <input
            type="checkbox"
            checked={overlay.enabled}
            onChange={(e) => onOverlayChange({ ...overlay, enabled: e.target.checked })}
          />
          Layout-Raster anzeigen
        </label>
        {overlay.enabled && (
          <div className="control-row">
            <label>
              Spalten
              <input
                type="number"
                min={1}
                max={48}
                value={overlay.cols}
                onChange={(e) =>
                  onOverlayChange({
                    ...overlay,
                    cols: Math.max(1, Math.min(48, parseInt(e.target.value || "1", 10))),
                  })
                }
              />
            </label>
            <label>
              Reihen
              <input
                type="number"
                min={1}
                max={48}
                value={overlay.rows}
                onChange={(e) =>
                  onOverlayChange({
                    ...overlay,
                    rows: Math.max(1, Math.min(48, parseInt(e.target.value || "1", 10))),
                  })
                }
              />
            </label>
          </div>
        )}
      </div>

      <div className="control-row buttons">
        <button onClick={onClear}>Alle löschen</button>
        <button onClick={onFill}>Alle füllen</button>
      </div>

      <div className="control-row meta">
        <small>
          viewBox: {Math.round(totalWidth)} × {Math.round(totalHeight)}
        </small>
      </div>
    </div>
  );
}
