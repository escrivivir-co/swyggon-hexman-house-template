import { readFileSync } from "node:fs";

/**
 * Parsea un archivo markdown y extrae párrafos como array de strings.
 * - Los headings (#, ##, etc.) se limpian de marcadores y se incluyen como párrafos.
 * - Los bloques de texto separados por líneas en blanco son párrafos.
 * - Se ignoran líneas vacías y se hace trim.
 */
export function parseMarkdown(filePath: string): string[] {
  const content = readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const paragraphs: string[] = [];
  let currentParagraph = "";

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === "") {
      // Línea vacía → fin de párrafo
      if (currentParagraph) {
        paragraphs.push(currentParagraph);
        currentParagraph = "";
      }
      continue;
    }

    // Limpiar marcadores markdown
    let cleaned = trimmed;

    // Headings: "## Título" → "Título"
    cleaned = cleaned.replace(/^#{1,6}\s+/, "");

    // Bold/italic: **text**, *text*, __text__, _text_
    cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, "$1");
    cleaned = cleaned.replace(/\*(.+?)\*/g, "$1");
    cleaned = cleaned.replace(/__(.+?)__/g, "$1");
    cleaned = cleaned.replace(/_(.+?)_/g, "$1");

    // Links: [text](url) → text
    cleaned = cleaned.replace(/\[(.+?)\]\(.+?\)/g, "$1");

    // Inline code: `code` → code
    cleaned = cleaned.replace(/`(.+?)`/g, "$1");

    if (currentParagraph) {
      currentParagraph += " " + cleaned;
    } else {
      currentParagraph = cleaned;
    }
  }

  // Último párrafo pendiente
  if (currentParagraph) {
    paragraphs.push(currentParagraph);
  }

  return paragraphs.filter((p) => p.length > 0);
}
