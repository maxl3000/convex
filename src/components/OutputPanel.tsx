import { useMemo, useState } from "react";
import { generatePath } from "../lib/pathGenerator";
import {
  downloadSvg,
  toCssClipPath,
  toPathD,
  toShapeOutside,
  toSvgMarkup,
} from "../lib/output";
import type { GridState } from "../types";

type Props = {
  state: GridState;
};

type TabId = "svg" | "css" | "d" | "shape";

const TABS: { id: TabId; label: string }[] = [
  { id: "svg", label: "SVG (Webflow Embed)" },
  { id: "css", label: "CSS clip-path" },
  { id: "d", label: "Pfad d" },
  { id: "shape", label: "Text-Umfluss" },
];

export function OutputPanel({ state }: Props) {
  const [tab, setTab] = useState<TabId>("svg");
  const [copied, setCopied] = useState(false);

  const sourceW = useMemo(
    () => state.columnWidths.reduce((a, b) => a + b, 0),
    [state.columnWidths],
  );
  const sourceH = useMemo(
    () => state.rowHeights.reduce((a, b) => a + b, 0),
    [state.rowHeights],
  );

  const [customSize, setCustomSize] = useState(false);
  const [exportW, setExportW] = useState<number>(sourceW);
  const [exportH, setExportH] = useState<number>(sourceH);
  const [shapeMargin, setShapeMargin] = useState<number>(16);
  const [floatSide, setFloatSide] = useState<"left" | "right">("left");

  const result = useMemo(() => {
    if (!customSize || sourceW === 0 || sourceH === 0) {
      return generatePath({
        cells: state.cells,
        columnWidths: state.columnWidths,
        rowHeights: state.rowHeights,
        radius: state.radius,
      });
    }
    const scaleW = exportW / sourceW;
    const scaleH = exportH / sourceH;
    return generatePath({
      cells: state.cells,
      columnWidths: state.columnWidths.map((w) => w * scaleW),
      rowHeights: state.rowHeights.map((h) => h * scaleH),
      radius: state.radius,
    });
  }, [
    customSize,
    state.cells,
    state.columnWidths,
    state.rowHeights,
    state.radius,
    sourceW,
    sourceH,
    exportW,
    exportH,
  ]);

  const text = useMemo(() => {
    if (!result.d) return "";
    switch (tab) {
      case "svg":
        return toSvgMarkup(result, { fill: "#3E87FF" });
      case "css":
        return toCssClipPath(result);
      case "d":
        return toPathD(result);
      case "shape":
        return toShapeOutside(result, {
          fill: "#3E87FF",
          shapeMargin,
          float: floatSide,
        });
    }
    return "";
  }, [tab, result, shapeMargin, floatSide]);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const handleDownload = () => {
    if (!result.d) return;
    downloadSvg(result, "convex-shape.svg");
  };

  return (
    <div className="output">
      <div className="output-tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={tab === t.id ? "active" : ""}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="export-size">
        <label className="checkbox">
          <input
            type="checkbox"
            checked={customSize}
            onChange={(e) => setCustomSize(e.target.checked)}
          />
          Export-Größe anpassen (viewBox)
        </label>
        {customSize && (
          <div className="export-size-inputs">
            <label>
              Breite
              <input
                type="number"
                min={1}
                value={exportW}
                onChange={(e) => setExportW(Math.max(1, Number(e.target.value) || 1))}
              />
            </label>
            <label>
              Höhe
              <input
                type="number"
                min={1}
                value={exportH}
                onChange={(e) => setExportH(Math.max(1, Number(e.target.value) || 1))}
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setExportW(sourceW);
                setExportH(sourceH);
              }}
            >
              Auf Quelle zurücksetzen
            </button>
          </div>
        )}
      </div>

      {tab === "shape" && (
        <div className="shape-controls">
          <label>
            shape-margin (px)
            <input
              type="number"
              min={0}
              value={shapeMargin}
              onChange={(e) => setShapeMargin(Math.max(0, Number(e.target.value) || 0))}
            />
          </label>
          <div className="seg">
            <button
              className={floatSide === "left" ? "active" : ""}
              onClick={() => setFloatSide("left")}
            >
              Float links
            </button>
            <button
              className={floatSide === "right" ? "active" : ""}
              onClick={() => setFloatSide("right")}
            >
              Float rechts
            </button>
          </div>
          <small className="shape-hint">
            Tipp: Aktiviere „Export-Größe", um den Pfad in der echten Pixelgröße
            zu erzeugen — shape-outside skaliert nicht über viewBox.
          </small>
        </div>
      )}

      <textarea readOnly value={text} placeholder="Keine Form ausgewählt" />
      <div className="output-actions">
        <button onClick={handleCopy} disabled={!text}>
          {copied ? "Kopiert ✓" : "In Zwischenablage"}
        </button>
        <button onClick={handleDownload} disabled={!result.d}>
          SVG herunterladen
        </button>
      </div>
    </div>
  );
}
