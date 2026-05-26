export type Pt = { x: number; y: number };

export function samplePathPoints(d: string, targetSegment = 6): Pt[] {
  if (!d || typeof document === "undefined") return [];
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  svg.style.left = "-99999px";
  svg.style.visibility = "hidden";
  const path = document.createElementNS(svgNS, "path");
  path.setAttribute("d", d);
  svg.appendChild(path);
  document.body.appendChild(svg);
  try {
    const total = path.getTotalLength();
    if (!total || !Number.isFinite(total)) return [];
    const count = Math.max(24, Math.min(600, Math.ceil(total / targetSegment)));
    const pts: Pt[] = [];
    for (let i = 0; i < count; i++) {
      const p = path.getPointAtLength((i / count) * total);
      pts.push({ x: p.x, y: p.y });
    }
    return pts;
  } finally {
    document.body.removeChild(svg);
  }
}

// Drops points that lie (within tol) on the straight line between their
// neighbours, so long edges collapse to their endpoints while corner arcs
// keep their sampled points.
export function simplifyCollinear(pts: Pt[], tol = 0.05): Pt[] {
  if (pts.length < 3) return pts;
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = out[out.length - 1];
    const b = pts[i];
    const c = pts[i + 1];
    const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    if (Math.abs(cross) > tol) out.push(b);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function fmtPct(n: number): string {
  return (Math.round(n * 1000) / 1000).toString();
}

export function toPercentPolygon(pts: Pt[], width: number, height: number): string {
  if (!pts.length || width <= 0 || height <= 0) return "";
  return pts
    .map((p) => `${fmtPct((p.x / width) * 100)}% ${fmtPct((p.y / height) * 100)}%`)
    .join(", ");
}

// Percentage-based so the polygon scales with the element size; only the
// element's aspect ratio needs to match the shape to avoid distortion.
export function buildPolygon(d: string, width: number, height: number): string {
  const pts = simplifyCollinear(samplePathPoints(d));
  return toPercentPolygon(pts, width, height);
}
