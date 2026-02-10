// --- Vectores ---

export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

// --- Geometría ---

export interface Triangle2D {
  a: Vec2;
  b: Vec2;
  c: Vec2;
}

export interface Polygon2D {
  vertices: Vec2[];
  /** Bounding box: [minX, minY, maxX, maxY] */
  bounds: [number, number, number, number];
}

// --- Configuración de paredes ---

export interface WallDef {
  name: string;
  vertices: Vec3[];
}

export interface WallsConfig {
  walls: WallDef[];
  resolution: number;
  density: number;
  maxAttempts: number;
}

// --- Tipografía ---

export interface TypographyStyle {
  name: string;
  fontFamily: string;
  fontWeight: string;
  sizeRange: [number, number];
  colors: string[];
  rotationRange: [number, number];
  opacity: number;
  probability: number;
}

export interface TypographyConfig {
  styles: TypographyStyle[];
  background: string;
}

// --- Resultado del Monte Carlo ---

export interface TextPlacement {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  color: string;
  rotation: number;
  opacity: number;
  /** Estimated bounding box width in pixels */
  estimatedWidth: number;
  /** Estimated bounding box height in pixels */
  estimatedHeight: number;
}

// --- Resultado de procesamiento de una pared ---

export interface WallResult {
  name: string;
  polygon: Polygon2D;
  placements: TextPlacement[];
  svgWidth: number;
  svgHeight: number;
  coverage: number;
}
