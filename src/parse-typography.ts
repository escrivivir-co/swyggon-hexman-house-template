import { readFileSync } from "node:fs";
import type { TypographyConfig, TypographyStyle } from "./types.js";

/**
 * Carga y valida el archivo typography.json.
 */
export function parseTypography(filePath: string): TypographyConfig {
  const raw = JSON.parse(readFileSync(filePath, "utf-8"));

  if (!raw.styles || !Array.isArray(raw.styles) || raw.styles.length === 0) {
    throw new Error("typography.json debe tener al menos un estilo en 'styles'");
  }

  const styles: TypographyStyle[] = raw.styles.map((s: any, i: number) => {
    if (!s.fontFamily) throw new Error(`Estilo ${i}: falta 'fontFamily'`);
    return {
      name: s.name ?? `style_${i}`,
      fontFamily: s.fontFamily,
      fontWeight: s.fontWeight ?? "normal",
      sizeRange: s.sizeRange ?? [16, 48],
      colors: s.colors ?? ["#FFFFFF"],
      rotationRange: s.rotationRange ?? [0, 0],
      opacity: s.opacity ?? 1.0,
      probability: s.probability ?? 1.0,
    };
  });

  return {
    styles,
    background: raw.background ?? "#1A1A1A",
  };
}

/**
 * Selecciona un estilo aleatorio ponderado por probability.
 */
export function pickRandomStyle(styles: TypographyStyle[]): TypographyStyle {
  const totalWeight = styles.reduce((sum, s) => sum + s.probability, 0);
  let r = Math.random() * totalWeight;
  for (const style of styles) {
    r -= style.probability;
    if (r <= 0) return style;
  }
  return styles[styles.length - 1];
}
