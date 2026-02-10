import sharp from "sharp";

/**
 * Convierte un SVG string a PNG y lo guarda en disk.
 */
export async function renderPng(svgString: string, outputPath: string): Promise<void> {
  const buffer = Buffer.from(svgString, "utf-8");
  await sharp(buffer).png().toFile(outputPath);
}
