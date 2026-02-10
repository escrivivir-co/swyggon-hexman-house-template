import type {
  Polygon2D,
  Triangle2D,
  TypographyConfig,
  TextPlacement,
  Vec3,
  WallResult,
} from "./types.js";
import {
  projectTo2D,
  scaleToPixels,
  triangulatePolygon,
  buildCumulativeAreas,
  selectTriangleByArea,
  randomPointInTriangle,
  rectInsidePolygon,
} from "./geometry.js";
import { pickRandomStyle } from "./parse-typography.js";

// --- Grid de ocupación ---

class OccupancyGrid {
  private grid: boolean[][];
  private gridW: number;
  private gridH: number;
  private cellSize: number;

  constructor(width: number, height: number, cellSize = 16) {
    this.cellSize = cellSize;
    this.gridW = Math.ceil(width / cellSize);
    this.gridH = Math.ceil(height / cellSize);
    this.grid = Array.from({ length: this.gridW }, () =>
      new Array(this.gridH).fill(false)
    );
  }

  /** Proporción de celdas ocupadas (0..1) */
  coverage(): number {
    let occupied = 0;
    const total = this.gridW * this.gridH;
    for (let x = 0; x < this.gridW; x++) {
      for (let y = 0; y < this.gridH; y++) {
        if (this.grid[x][y]) occupied++;
      }
    }
    return total > 0 ? occupied / total : 0;
  }

  /** Comprueba si el área está suficientemente libre. threshold = max proporción ocupada permitida */
  isAreaFree(x: number, y: number, w: number, h: number, maxOccupied: number): boolean {
    const gx1 = Math.max(0, Math.floor(x / this.cellSize));
    const gy1 = Math.max(0, Math.floor(y / this.cellSize));
    const gx2 = Math.min(this.gridW - 1, Math.floor((x + w) / this.cellSize));
    const gy2 = Math.min(this.gridH - 1, Math.floor((y + h) / this.cellSize));

    let total = 0;
    let occ = 0;
    for (let gx = gx1; gx <= gx2; gx++) {
      for (let gy = gy1; gy <= gy2; gy++) {
        total++;
        if (this.grid[gx][gy]) occ++;
      }
    }
    return total > 0 ? occ / total <= maxOccupied : true;
  }

  markOccupied(x: number, y: number, w: number, h: number): void {
    const gx1 = Math.max(0, Math.floor(x / this.cellSize));
    const gy1 = Math.max(0, Math.floor(y / this.cellSize));
    const gx2 = Math.min(this.gridW - 1, Math.floor((x + w) / this.cellSize));
    const gy2 = Math.min(this.gridH - 1, Math.floor((y + h) / this.cellSize));

    for (let gx = gx1; gx <= gx2; gx++) {
      for (let gy = gy1; gy <= gy2; gy++) {
        this.grid[gx][gy] = true;
      }
    }
  }
}

// --- Estimación de tamaño de texto ---

/**
 * Estima el ancho y alto de un fragmento de texto en píxeles.
 * Aproximación basada en fontSize y número de caracteres.
 */
function estimateTextSize(text: string, fontSize: number): { width: number; height: number } {
  // Ratio promedio ancho/alto de un carácter ~ 0.6
  const charWidthRatio = 0.6;
  const width = text.length * fontSize * charWidthRatio;
  const height = fontSize * 1.2; // line-height ~1.2
  return { width, height };
}

// --- Función principal ---

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Rellena un polígono-pared con texto usando Monte Carlo + rejection sampling.
 */
export function fillPolygonWithText(
  vertices3D: Vec3[],
  paragraphs: string[],
  typography: TypographyConfig,
  resolution: number,
  density: number,
  maxAttempts: number
): WallResult {
  // 1. Proyectar 3D → 2D y escalar a píxeles
  const vertices2D = projectTo2D(vertices3D);
  const polygon = scaleToPixels(vertices2D, resolution);

  const [, , svgWidth, svgHeight] = polygon.bounds;

  // 2. Triangular para muestreo
  const triangles = triangulatePolygon(polygon);
  if (triangles.length === 0) {
    throw new Error("No se pudo triangular el polígono");
  }
  const { cumulative, total } = buildCumulativeAreas(triangles);

  // 3. Configurar Monte Carlo
  const targetCoverage = density * 0.95;
  const overlapThreshold = 1.0 - density; // A mayor densidad, menos tolerancia a solapamiento
  const grid = new OccupancyGrid(svgWidth, svgHeight);

  const placements: TextPlacement[] = [];
  let paragraphIdx = 0;

  // 4. Bucle Monte Carlo
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (grid.coverage() >= targetCoverage) break;

    // Elegir texto
    const paragraph = paragraphs[paragraphIdx % paragraphs.length];
    paragraphIdx++;

    // Fragmentar: tomar 1-8 palabras
    const words = paragraph.split(/\s+/);
    const nWords = Math.min(1 + Math.floor(Math.random() * 8), words.length);
    const startWord = Math.floor(Math.random() * Math.max(1, words.length - nWords));
    const fragment = words.slice(startWord, startWord + nWords).join(" ");

    if (!fragment) continue;

    // Elegir estilo tipográfico
    const style = pickRandomStyle(typography.styles);
    const fontSize = Math.round(randRange(style.sizeRange[0], style.sizeRange[1]));
    const color = pickRandom(style.colors);
    const rotation = randRange(style.rotationRange[0], style.rotationRange[1]);

    // Estimar tamaño
    const { width: estW, height: estH } = estimateTextSize(fragment, fontSize);
    if (estW <= 0 || estH <= 0) continue;

    // Elegir posición (muestreo en triángulo ponderado por área)
    const triIdx = selectTriangleByArea(cumulative, total);
    const point = randomPointInTriangle(triangles[triIdx]);
    const [cx, cy] = point;

    // Rejection: ¿cabe dentro del polígono?
    if (!rectInsidePolygon(cx, cy, estW, estH, rotation, polygon)) continue;

    // Rejection: ¿hay espacio libre?
    const topLeftX = cx - estW / 2;
    const topLeftY = cy - estH / 2;
    if (!grid.isAreaFree(topLeftX, topLeftY, estW, estH, overlapThreshold)) continue;

    // ACCEPT
    placements.push({
      text: fragment,
      x: cx,
      y: cy,
      fontSize,
      fontFamily: style.fontFamily,
      fontWeight: style.fontWeight,
      color,
      rotation,
      opacity: style.opacity,
      estimatedWidth: estW,
      estimatedHeight: estH,
    });

    grid.markOccupied(topLeftX, topLeftY, estW, estH);
  }

  return {
    name: "",
    polygon,
    placements,
    svgWidth: Math.ceil(svgWidth),
    svgHeight: Math.ceil(svgHeight),
    coverage: grid.coverage(),
  };
}
