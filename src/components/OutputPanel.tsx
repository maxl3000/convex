import { useMemo, useState } from "react";
import { generatePath } from "../lib/pathGenerator";
import {
  downloadSvg,
  toCssClipPath,
  toPathD,
  toShapeOutsideSnippet,
  toSvgMarkup,
} from "../lib/output";
import { buildPolygon } from "../lib/polygon";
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

const LOREM =
  "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy " +
  "eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam " +
  "voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet " +
  "clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.";

function WrapPreview({
  polygon,
  ratio,
  shapeMargin,
  float,
  imageUrl,
}: {
  polygon: string;
  ratio: number;
  shapeMargin: number;
  float: "left" | "right";
  imageUrl: string;
}) {
  if (!polygon) return null;
  return (
    <div className="wrap-preview">
      <div
        className="wrap-shape"
        aria-hidden="true"
        style={{
          float,
          width: "42%",
          aspectRatio: String(ratio),
          shapeOutside: `polygon(${polygon})`,
          shapeMargin: `${shapeMargin}px`,
        }}
      >
        <div
          className="wrap-shape-img"
          style={{
            width: "100%",
            height: "100%",
            clipPath: `polygon(${polygon})`,
            backgroundImage: `url("${imageUrl || ""}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      </div>
      <h3 className="wrap-headline">Deine Headline</h3>
      <p className="wrap-text">{LOREM}</p>
    </div>
  );
}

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

  const [shapeClass, setShapeClass] = useState("shape-float");
  const [shapeMargin, setShapeMargin] = useState<number>(16);
  const [floatSide, setFloatSide] = useState<"left" | "right">("left");
  const [imageUrl, setImageUrl] = useState("https://placehold.co/600x400");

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

  const ratio = result.height > 0 ? result.width / result.height : 1;

  const polygon = useMemo(() => {
    if (tab !== "shape" || !result.d) return "";
    return buildPolygon(result.d, result.width, result.height);
  }, [tab, result.d, result.width, result.height]);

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
        return toShapeOutsideSnippet({
          polygon,
          className: shapeClass,
          ratioW: result.width,
          ratioH: result.height,
          shapeMargin,
          float: floatSide,
          imageUrl,
        });
    }
    return "";
  }, [tab, result, polygon, shapeClass, imageUrl, shapeMargin, floatSide]);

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

      {tab === "shape" ? (
        <div className="shape-controls">
          <label>
            CSS-Klasse
            <input
              type="text"
              value={shapeClass}
              onChange={(e) => setShapeClass(e.target.value)}
              placeholder="shape-float"
            />
          </label>
          <label>
            Bild-URL
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://…/bild.jpg"
            />
          </label>
          <label>
            Offset / shape-margin (px)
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
          <WrapPreview
            polygon={polygon}
            ratio={ratio}
            shapeMargin={shapeMargin}
            float={floatSide}
            imageUrl={imageUrl}
          />
        </div>
      ) : (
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
      )}

      <textarea readOnly value={text} placeholder="Keine Form ausgewählt" />
      <div className="output-actions">
        <button onClick={handleCopy} disabled={!text}>
          {copied ? "Kopiert ✓" : "In Zwischenablage"}
        </button>
        {tab !== "shape" && (
          <button onClick={handleDownload} disabled={!result.d}>
            SVG herunterladen
          </button>
        )}
      </div>
    </div>
  );
}
