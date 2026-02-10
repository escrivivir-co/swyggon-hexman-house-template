import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import type { WallsConfig } from "./types.js";
import { parseMarkdown } from "./parse-markdown.js";
import { parseTypography } from "./parse-typography.js";
import { fillPolygonWithText } from "./polygon-wall.js";
import { renderSvg } from "./render-svg.js";
import { renderPng } from "./render-png.js";

// --- Rutas por defecto ---
const INPUT_DIR = resolve("input");
const OUTPUT_DIR = resolve("output");

async function main() {
  console.log("=== SWYGGON — Grafiti tipográfico sobre paredes poligonales ===\n");

  // 1. Cargar inputs
  const paragraphsPath = join(INPUT_DIR, "paragraphs.md");
  const typographyPath = join(INPUT_DIR, "typography.json");
  const wallsPath = join(INPUT_DIR, "walls.json");

  if (!existsSync(paragraphsPath)) throw new Error(`No se encontró: ${paragraphsPath}`);
  if (!existsSync(typographyPath)) throw new Error(`No se encontró: ${typographyPath}`);
  if (!existsSync(wallsPath)) throw new Error(`No se encontró: ${wallsPath}`);

  console.log("Cargando párrafos...");
  const paragraphs = parseMarkdown(paragraphsPath);
  console.log(`  → ${paragraphs.length} párrafos extraídos`);

  console.log("Cargando tipografías...");
  const typography = parseTypography(typographyPath);
  console.log(`  → ${typography.styles.length} estilos cargados`);

  console.log("Cargando definición de paredes...");
  const wallsConfig: WallsConfig = JSON.parse(readFileSync(wallsPath, "utf-8"));
  const { walls, resolution = 2048, density = 0.75, maxAttempts = 50000 } = wallsConfig;
  console.log(`  → ${walls.length} paredes, resolución ${resolution}px, densidad ${density}\n`);

  // 2. Crear directorio de salida
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // 3. Procesar cada pared
  for (let i = 0; i < walls.length; i++) {
    const wall = walls[i];
    const name = wall.name || `wall_${i}`;
    console.log(`Procesando pared "${name}" (${wall.vertices.length} vértices)...`);

    const result = fillPolygonWithText(
      wall.vertices,
      paragraphs,
      typography,
      resolution,
      density,
      maxAttempts
    );
    result.name = name;

    console.log(`  → ${result.placements.length} fragmentos colocados, cobertura: ${(result.coverage * 100).toFixed(1)}%`);

    // 4. Generar SVG
    const svgString = renderSvg(result, typography.background);
    const svgPath = join(OUTPUT_DIR, `${name}.svg`);
    writeFileSync(svgPath, svgString, "utf-8");
    console.log(`  → SVG: ${svgPath}`);

    // 5. Generar PNG
    const pngPath = join(OUTPUT_DIR, `${name}.png`);
    await renderPng(svgString, pngPath);
    console.log(`  → PNG: ${pngPath}`);

    console.log();
  }

  console.log("=== Completado ===");
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
