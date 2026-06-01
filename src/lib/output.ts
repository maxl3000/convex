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

type PathCommand =
  | { type: "M" | "L"; x: number; y: number }
  | { type: "A"; rx: number; ry: number; large: number; sweep: number; x: number; y: number }
  | { type: "Z" };

function parsePath(d: string): PathCommand[] {
  const commands: PathCommand[] = [];
  const re = /([MLAZ])([^MLAZ]*)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(d)) !== null) {
    const cmd = m[1];
    const args = m[2]
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number);
    if (cmd === "M") commands.push({ type: "M", x: args[0], y: args[1] });
    else if (cmd === "L") commands.push({ type: "L", x: args[0], y: args[1] });
    else if (cmd === "A")
      commands.push({
        type: "A",
        rx: args[0],
        ry: args[1],
        large: args[3],
        sweep: args[4],
        x: args[5],
        y: args[6],
      });
    else if (cmd === "Z") commands.push({ type: "Z" });
  }
  return commands;
}

function fmtPct(n: number): string {
  if (Math.abs(n) < 1e-9) return "0";
  const rounded = Math.round(n * 1000) / 1000;
  return rounded.toString();
}

export function toShapeBody(result: PathResult): string {
  const { d, width, height } = result;
  if (!d || width <= 0 || height <= 0) return "";
  const commands = parsePath(d);
  const xPct = (x: number) => fmtPct((x / width) * 100);
  const yPct = (y: number) => fmtPct((y / height) * 100);

  const lines: string[] = [];
  let started = false;
  for (const c of commands) {
    if (c.type === "M") {
      lines.push(
        started
          ? `move to ${xPct(c.x)}% ${yPct(c.y)}%`
          : `from ${xPct(c.x)}% ${yPct(c.y)}%`,
      );
      started = true;
    } else if (c.type === "L") {
      lines.push(`line to ${xPct(c.x)}% ${yPct(c.y)}%`);
    } else if (c.type === "A") {
      const dir = c.sweep === 1 ? "cw" : "ccw";
      const size = c.large === 1 ? "large" : "small";
      lines.push(
        `arc to ${xPct(c.x)}% ${yPct(c.y)}% of ${xPct(c.rx)}% ${yPct(c.ry)}% ${dir} ${size}`,
      );
    } else if (c.type === "Z") {
      lines.push("close");
    }
  }
  return lines.join(",\n  ");
}

export function toCssClipPathShape(result: PathResult): string {
  const body = toShapeBody(result);
  if (!body) return "";
  return `clip-path: shape(\n  ${body}\n);`;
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
