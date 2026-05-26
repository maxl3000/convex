import type { PathResult } from "./pathGenerator";

export function toSvgMarkup(
  result: PathResult,
  options: { fill?: string; preserveAspectRatio?: string } = {},
): string {
  const fill = options.fill ?? "currentColor";
  const par = options.preserveAspectRatio ?? "xMidYMid meet";
  const { d, width, height } = result;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="${par}" width="100%" height="100%"><path d="${d}" fill="${fill}"/></svg>`;
}

export function toCssClipPath(result: PathResult): string {
  return `clip-path: path('${result.d}');`;
}

export function toPathD(result: PathResult): string {
  return result.d;
}

function sanitizeClass(name: string): string {
  const cleaned = name.trim().replace(/^\.+/, "").trim();
  return cleaned || "shape-float";
}

export function toShapeOutsideSnippet(options: {
  polygon: string;
  className: string;
  ratioW: number;
  ratioH: number;
  shapeMargin: number;
  float: "left" | "right";
}): string {
  const cls = sanitizeClass(options.className);
  const w = Math.round(options.ratioW);
  const h = Math.round(options.ratioH);
  const poly = options.polygon;
  return `<!-- Klasse "${cls}" auf dein Bild-Element in Webflow, dieses <style> in ein Code Embed.

  Damit Text umfließt, MUSS die Struktur so aussehen:
   - Eltern-Container: display: block  (NICHT Flex/Grid – dort wird float ignoriert!)
   - Float zuerst, danach Headline + Text als normale Geschwister im selben Container:

  <div style="display:block">
    <img class="${cls}" src="…">
    <h2>Deine Headline</h2>
    <p>Dein Text …</p>
  </div>
-->
<style>
.${cls} {
  float: ${options.float};
  width: 100%;
  aspect-ratio: ${w} / ${h};
  shape-outside: polygon(${poly});
  shape-margin: ${options.shapeMargin}px;
  clip-path: polygon(${poly});
  object-fit: cover;
}
</style>`;
}

export function downloadSvg(result: PathResult, filename = "shape.svg") {
  const blob = new Blob([toSvgMarkup(result)], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
