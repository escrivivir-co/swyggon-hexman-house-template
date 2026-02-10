import type { Vec2, Vec3, Triangle2D, Polygon2D } from "./types.js";

// --- Operaciones vectoriales 3D ---

export function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function length3(v: Vec3): number {
  return Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
}

export function normalize3(v: Vec3): Vec3 {
  const len = length3(v);
  if (len === 0) return [0, 0, 0];
  return [v[0] / len, v[1] / len, v[2] / len];
}

// --- Proyección 3D → 2D ---

/**
 * Proyecta vértices 3D de un polígono coplanar a coordenadas 2D locales.
 * Devuelve las coordenadas 2D en unidades del mundo (no píxeles todavía).
 */
export function projectTo2D(vertices3D: Vec3[]): Vec2[] {
  if (vertices3D.length < 3) throw new Error("Se necesitan al menos 3 vértices");

  const origin = vertices3D[0];
  const edge1 = sub3(vertices3D[1], origin);
  const edge2 = sub3(vertices3D[vertices3D.length - 1], origin);

  const normal = normalize3(cross3(edge1, edge2));
  const U = normalize3(edge1);
  const V = normalize3(cross3(normal, U));

  return vertices3D.map((v) => {
    const d = sub3(v, origin);
    return [dot3(d, U), dot3(d, V)] as Vec2;
  });
}

/**
 * Escala vértices 2D para que el lado mayor quepa en `resolution` píxeles.
 * Retorna los vértices escalados y el Polygon2D con bounds.
 */
export function scaleToPixels(vertices2D: Vec2[], resolution: number): Polygon2D {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of vertices2D) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }

  const worldW = maxX - minX;
  const worldH = maxY - minY;
  const maxDim = Math.max(worldW, worldH);
  const scale = maxDim > 0 ? resolution / maxDim : 1;

  const margin = resolution * 0.02; // 2% margen
  const scaled: Vec2[] = vertices2D.map(([x, y]) => [
    (x - minX) * scale + margin,
    (y - minY) * scale + margin,
  ]);

  const totalW = worldW * scale + margin * 2;
  const totalH = worldH * scale + margin * 2;

  return {
    vertices: scaled,
    bounds: [0, 0, totalW, totalH],
  };
}

// --- Triangulación (ear clipping) ---

function polygonArea2D(verts: Vec2[]): number {
  let area = 0;
  const n = verts.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += verts[i][0] * verts[j][1];
    area -= verts[j][0] * verts[i][1];
  }
  return area / 2;
}

function isConvex(prev: Vec2, curr: Vec2, next: Vec2, sign: number): boolean {
  const cross =
    (curr[0] - prev[0]) * (next[1] - prev[1]) -
    (curr[1] - prev[1]) * (next[0] - prev[0]);
  return sign > 0 ? cross > 0 : cross < 0;
}

function pointInTriangle2D(p: Vec2, a: Vec2, b: Vec2, c: Vec2): boolean {
  const d1 = (p[0] - b[0]) * (a[1] - b[1]) - (a[0] - b[0]) * (p[1] - b[1]);
  const d2 = (p[0] - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (p[1] - c[1]);
  const d3 = (p[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (p[1] - a[1]);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

/**
 * Triangula un polígono simple 2D usando ear clipping.
 */
export function triangulatePolygon(polygon: Polygon2D): Triangle2D[] {
  const verts = [...polygon.vertices];
  const triangles: Triangle2D[] = [];

  // Asegurar orientación counterclockwise
  if (polygonArea2D(verts) < 0) {
    verts.reverse();
  }
  const sign = 1; // CCW

  const indices = verts.map((_, i) => i);

  let safety = indices.length * 3;
  while (indices.length > 2 && safety-- > 0) {
    let earFound = false;
    for (let i = 0; i < indices.length; i++) {
      const prevIdx = (i - 1 + indices.length) % indices.length;
      const nextIdx = (i + 1) % indices.length;

      const prev = verts[indices[prevIdx]];
      const curr = verts[indices[i]];
      const next = verts[indices[nextIdx]];

      if (!isConvex(prev, curr, next, sign)) continue;

      // Verificar que ningún otro vértice esté dentro del triángulo
      let earValid = true;
      for (let j = 0; j < indices.length; j++) {
        if (j === prevIdx || j === i || j === nextIdx) continue;
        if (pointInTriangle2D(verts[indices[j]], prev, curr, next)) {
          earValid = false;
          break;
        }
      }

      if (earValid) {
        triangles.push({ a: prev, b: curr, c: next });
        indices.splice(i, 1);
        earFound = true;
        break;
      }
    }
    if (!earFound) break;
  }

  return triangles;
}

// --- Área de triángulo ---

export function triangleArea(t: Triangle2D): number {
  return (
    Math.abs(
      (t.b[0] - t.a[0]) * (t.c[1] - t.a[1]) -
        (t.c[0] - t.a[0]) * (t.b[1] - t.a[1])
    ) / 2
  );
}

// --- Muestreo aleatorio en triángulo ---

export function randomPointInTriangle(t: Triangle2D): Vec2 {
  let u = Math.random();
  let v = Math.random();
  if (u + v > 1) {
    u = 1 - u;
    v = 1 - v;
  }
  return [
    t.a[0] + u * (t.b[0] - t.a[0]) + v * (t.c[0] - t.a[0]),
    t.a[1] + u * (t.b[1] - t.a[1]) + v * (t.c[1] - t.a[1]),
  ];
}

// --- Selección de triángulo ponderada por área ---

export function buildCumulativeAreas(triangles: Triangle2D[]): { cumulative: number[]; total: number } {
  const areas = triangles.map(triangleArea);
  const cumulative: number[] = [];
  let total = 0;
  for (const a of areas) {
    total += a;
    cumulative.push(total);
  }
  return { cumulative, total };
}

export function selectTriangleByArea(cumulative: number[], total: number): number {
  const r = Math.random() * total;
  for (let i = 0; i < cumulative.length; i++) {
    if (r <= cumulative[i]) return i;
  }
  return cumulative.length - 1;
}

// --- Point-in-polygon (ray casting) ---

export function pointInPolygon(point: Vec2, polygon: Polygon2D): boolean {
  const [px, py] = point;
  const verts = polygon.vertices;
  let inside = false;
  for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
    const [xi, yi] = verts[i];
    const [xj, yj] = verts[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/**
 * Verifica si un rectángulo (posiblemente rotado) cabe dentro del polígono.
 * Comprueba las 4 esquinas del bounding box rotado.
 */
export function rectInsidePolygon(
  cx: number,
  cy: number,
  width: number,
  height: number,
  rotationDeg: number,
  polygon: Polygon2D
): boolean {
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  // Esquinas relativas al centro
  const halfW = width / 2;
  const halfH = height / 2;
  const corners: Vec2[] = [
    [-halfW, -halfH],
    [halfW, -halfH],
    [halfW, halfH],
    [-halfW, halfH],
  ];

  for (const [dx, dy] of corners) {
    const rx = cx + dx * cos - dy * sin;
    const ry = cy + dx * sin + dy * cos;
    if (!pointInPolygon([rx, ry], polygon)) return false;
  }
  return true;
}
