# SWYGGON

Generador de texturas tipográficas para paredes poligonales 3D.
Monte Carlo + rejection sampling sobre polígonos arbitrarios.

## Quickstart

```bash
npm install
npm start        # lee input/, escribe output/
```

## Estructura

```
input/
  paragraphs.md      ← texto fuente (markdown)
  typography.json     ← estilos tipográficos
  walls.json          ← paredes: vértices 3D, resolución, densidad
output/               ← SVG + PNG por pared (generado)
src/                  ← código fuente TypeScript
```

## Pipeline

1. `paragraphs.md` se parsea en párrafos (limpia markdown)
2. Cada pared de `walls.json` se proyecta de 3D a 2D y se escala a píxeles
3. El polígono 2D se triangula (ear clipping)
4. Monte Carlo muestrea posiciones dentro de los triángulos (ponderado por área)
5. Para cada posición: elige fragmento de texto + estilo tipográfico aleatorio
6. Rejection sampling: descarta si el texto sale del polígono o solapa demasiado
7. Genera SVG con clip-path del polígono + todos los textos posicionados
8. Convierte SVG a PNG con sharp

## Configuración rápida

**Densidad** (`walls.json` → `density`): 0.0 = disperso, 1.0 = máxima cobertura.
**Resolución** (`walls.json` → `resolution`): px del lado mayor de cada textura.
**Estilos**: ver `DESIGNER.md`.
**Entrega**: ver `SWYGGON.md`.

## Dependencias

- Node.js >= 18
- sharp (SVG → PNG)
- tsx (ejecución directa de TypeScript)

## Licencia

Proyecto interno. Textos sujetos a derechos del autor.
