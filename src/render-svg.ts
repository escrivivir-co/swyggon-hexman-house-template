import type { WallResult } from "./types.js";

/**
 * Escapa caracteres especiales para XML/SVG.
 */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Genera un SVG string a partir del resultado de Monte Carlo.
 * Usa clip-path para que el texto no se salga del polígono.
 */
export function renderSvg(result: WallResult, background: string): string {
  const { polygon, placements, svgWidth, svgHeight } = result;

  // Construir path del polígono para clip-path
  const polyPoints = polygon.vertices
    .map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
    .join(" ");

  const polyPath = polygon.vertices
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`)
    .join(" ") + " Z";

  // Construir elementos de texto
  const textElements = placements
    .map((p, i) => {
      const transform = p.rotation !== 0
        ? `translate(${p.x.toFixed(2)},${p.y.toFixed(2)}) rotate(${p.rotation.toFixed(1)})`
        : `translate(${p.x.toFixed(2)},${p.y.toFixed(2)})`;

      return `    <text
      transform="${transform}"
      font-family="${escapeXml(p.fontFamily)}"
      font-weight="${p.fontWeight}"
      font-size="${p.fontSize}"
      fill="${p.color}"
      opacity="${p.opacity}"
      text-anchor="middle"
      dominant-baseline="central"
    >${escapeXml(p.text)}</text>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     width="${svgWidth}" height="${svgHeight}"
     viewBox="0 0 ${svgWidth} ${svgHeight}">
  <defs>
    <clipPath id="wall-clip">
      <polygon points="${polyPoints}" />
    </clipPath>
  </defs>

  <!-- Fondo -->
  <rect width="100%" height="100%" fill="${escapeXml(background)}" />

  <!-- Borde del polígono -->
  <path d="${polyPath}" fill="none" stroke="#444" stroke-width="2" />

  <!-- Texto recortado al polígono -->
  <g clip-path="url(#wall-clip)">
${textElements}
  </g>
</svg>`;
}
