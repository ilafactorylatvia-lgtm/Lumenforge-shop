// The production SVG that travels with a paid order: the generation's
// traced artwork fitted into the tag's shape contour at the ordered
// size, in millimetres, so the workshop can cut from it directly.
//
// Until now the fulfilment email attached the pipeline's raw trace —
// a pixel-frame SVG with no contour and no physical size. The assembly
// here wraps that trace unchanged (same paths, one group transform)
// in an SVG whose frame is the blank itself: width/height in mm, a
// viewBox of size × size, the shape's contour as a hairline path, and
// the artwork group scaled so its canvas maps onto the blank's frame
// exactly. The pipeline already composes the artwork inside the
// shape's safe area on its square canvas, so the frame-to-frame map
// keeps the design where the customer saw it.
//
// Shapes (owner, 2026-12-21): exactly round, octagon and square; the
// square's corners carry a 1 mm radius at every size. Design-library
// orders are always round. Legacy lettering ids may carry the dormant
// "octagonal" / "hammer" shape words; they normalise to octagon /
// round here just like everywhere else.

export const TAG_SHAPES = ["round", "octagon", "square"];

export function shapeOfDesignId(designId) {
  if (typeof designId === "string" && designId.startsWith("upload:")) {
    // Customer-uploaded artwork: upload:<shape>.
    const raw = designId.slice("upload:".length);
    if (raw === "octagon" || raw === "octagonal") return "octagon";
    if (raw === "square") return "square";
    return "round";
  }
  if (typeof designId !== "string" || !designId.startsWith("lettering:")) {
    return "round";
  }
  const parts = designId.slice("lettering:".length).split(":");
  // Current ids: <style>:<technique>:<shape>; legacy: <style>:<shape>.
  const raw = parts[1] === "line" || parts[1] === "relief" ? parts[2] : parts[1];
  if (raw === "octagon" || raw === "octagonal") return "octagon";
  if (raw === "square") return "square";
  return "round";
}

const fmt = (n) => {
  const r = Math.round(n * 1000) / 1000;
  return Object.is(r, -0) ? "0" : String(r);
};

// The artwork group transform needs more digits than the contour:
// the scale factor is size/2048 ≈ 0.015, where 3 decimals would round
// the design up by over 2%.
const fmtScale = (n) => {
  const r = Math.round(n * 1e6) / 1e6;
  return Object.is(r, -0) ? "0" : String(r);
};

// The blank's contour as path data in the size × size mm frame.
export function contourPath(shape, sizeMm) {
  const s = sizeMm;
  if (shape === "octagon") {
    // Regular octagon inscribed in the square frame: each corner cut
    // is s/(2+√2) ≈ 29.29% of the side — the same cut the preview's
    // clip-path and the snapshot's mask use.
    const a = s / (2 + Math.SQRT2);
    const pts = [
      [a, 0],
      [s - a, 0],
      [s, a],
      [s, s - a],
      [s - a, s],
      [a, s],
      [0, s - a],
      [0, a],
    ];
    return "M" + pts.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join("L") + "Z";
  }
  if (shape === "square") {
    // Exactly 1 mm corner radius at every size (sizes run 20–40 mm,
    // so the radius is always well below half the side).
    const r = 1;
    return [
      `M${fmt(r)} 0`,
      `H${fmt(s - r)}`,
      `A${r} ${r} 0 0 1 ${fmt(s)} ${fmt(r)}`,
      `V${fmt(s - r)}`,
      `A${r} ${r} 0 0 1 ${fmt(s - r)} ${fmt(s)}`,
      `H${fmt(r)}`,
      `A${r} ${r} 0 0 1 0 ${fmt(s - r)}`,
      `V${fmt(r)}`,
      `A${r} ${r} 0 0 1 ${fmt(r)} 0`,
      "Z",
    ].join(" ");
  }
  const c = s / 2;
  return `M${fmt(c - s / 2)} ${fmt(c)}a${fmt(c)} ${fmt(c)} 0 1 0 ${fmt(s)} 0a${fmt(c)} ${fmt(c)} 0 1 0 ${fmt(-s)} 0Z`;
}

// Wrap a traced artwork SVG (vtracer output: an <svg> with pixel
// width/height and the design as paths) into the production frame.
// Anything unparseable falls back to the input unchanged — the
// workshop then gets exactly what it gets today, never a broken file.
export function assembleProductionSvg(svgText, designId, sizeMm) {
  if (typeof svgText !== "string" || !svgText.includes("<svg")) return svgText;
  const size = Number(sizeMm);
  if (!Number.isFinite(size) || size <= 0) return svgText;
  const open = svgText.match(/<svg\b[^>]*>/);
  if (!open) return svgText;
  const openTag = open[0];
  const num = (attr) => {
    const m = openTag.match(new RegExp(`${attr}="([0-9.]+)"`));
    return m ? Number(m[1]) : null;
  };
  let srcW = num("width");
  let srcH = num("height");
  if (!srcW || !srcH) {
    const vb = openTag.match(/viewBox="([0-9.]+)[ ,]([0-9.]+)[ ,]([0-9.]+)[ ,]([0-9.]+)"/);
    if (vb) {
      srcW = Number(vb[3]);
      srcH = Number(vb[4]);
    }
  }
  if (!srcW || !srcH) return svgText;
  const closeIdx = svgText.lastIndexOf("</svg>");
  if (closeIdx < 0) return svgText;
  const inner = svgText.slice(open.index + openTag.length, closeIdx).trim();
  if (!inner) return svgText;
  const shape = shapeOfDesignId(designId);
  const sx = size / srcW;
  const sy = size / srcH;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fmt(size)}mm" height="${fmt(size)}mm" viewBox="0 0 ${fmt(size)} ${fmt(size)}">`,
    `<!-- LumenForge production file: ${shape} tag, ${fmt(size)} mm across. The hairline path is the blank contour; the group is the traced design, fitted to the blank's frame. -->`,
    `<path d="${contourPath(shape, size)}" fill="none" stroke="#000000" stroke-width="0.1"/>`,
    `<g transform="scale(${fmtScale(sx)} ${fmtScale(sy)})">${inner}</g>`,
    `</svg>`,
  ].join("\n");
}
