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

export function toShapeOutside(
  result: PathResult,
  options: { fill?: string; shapeMargin?: number; float?: "left" | "right" } = {},
): string {
  const fill = options.fill ?? "#3E87FF";
  const margin = options.shapeMargin ?? 16;
  const float = options.float ?? "left";
  const { d, width, height } = result;
  const w = Math.round(width);
  const h = Math.round(height);
  return `<!-- Form, um die der Text fließt -->
<div class="convex-float" aria-hidden="true"></div>
<p class="convex-text">
  Hier steht dein Fließtext. Er folgt der echten Kontur der Form
  statt ihrer Bounding-Box. Füge genug Text ein, dass er höher als
  die Form ist, um den Umfluss zu sehen.
</p>

<style>
.convex-float {
  float: ${float};
  width: ${w}px;
  height: ${h}px;
  shape-outside: path('${d}');
  shape-margin: ${margin}px;
  clip-path: path('${d}');
  background: ${fill};
}
</style>`;
}

export function toPathD(result: PathResult): string {
  return result.d;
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
