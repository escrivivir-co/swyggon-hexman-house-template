# Entrega SWYGGON — Que hay en cada carpeta

## Carpetas de entrega (ejemplo: SALIDA-FEBRERO-26/)

Contiene todo lo que necesitas para texturizar la nave en Unreal:

### Paredes exteriores
- `EXTERIOR.png`, `EXTERIOR_2.png` — Imagenes de portada para las paredes exteriores

### Paredes interiores (generadas)
Un par SVG + PNG por cada pared interior:

| Archivo | Pared | Dimensiones aprox |
|---------|-------|-------------------|
| `zona_central_N.*` | Zona central, pared norte | 9m x 4.5m |
| `zona_central_E.*` | Zona central, pared este | 4.5m x 4.5m |
| `zona_central_triangulo_sup.*` | Zona central, triangulo superior | 9m x 2m |
| `sala2_pared.*` | Sala 2 | 5.08m x 3.7m |
| `sala3_pared.*` | Sala 3 | 5.8m x 3.7m |
| `sala4_pared.*` | Sala 4 | 5.08m x 3.7m |
| `cocina_pared.*` | Cocina | 3.73m x 2.8m |
| `aseo_pared.*` | Aseo | 2.96m x 2.8m |
| `acceso_panel_izq.*` | Acceso, panel izquierdo | 2.03m x 3.2m |
| `acceso_panel_der.*` | Acceso, panel derecho | 2.03m x 3.2m |

### Formato
- **PNG** (2048px lado mayor) — Para importar como textura en Unreal directamente
- **SVG** — Vectorial, por si necesitas reescalar o editar

## Carpeta input/ (textos fuente)

Si quieres coger los textos directamente:
- `input/paragraphs.md` — Los fragmentos literarios usados
- `input/typography.json` — Configuracion de estilos
- `input/walls.json` — Definicion de paredes con medidas

## Carpeta PLANOS_CHABOLO/

Fotos de referencia de la nave en Blender:
- `nave.webp` — Vista cenital con medidas
- `nave2.webp` — Vista perspectiva estructura
- `nave4.webp` — Vista con zonas etiquetadas
- `base.png` — Texture atlas actual
- `sample.png` — Catalogo de materiales de referencia

## Como importar en Unreal

1. Copiar los PNG al directorio Content de tu proyecto Unreal
2. Crear Material por pared: Texture Sample → Base Color
3. Aplicar cada material a su mesh/face correspondiente
4. Las texturas ya tienen fondo oscuro (#0D0D0F), compatible con la estetica de la nave

## Regenerar texturas

Si quieres regenerar con textos o estilos diferentes:

```bash
cd /ruta/a/SWYGGON
npm start
```

Genera nuevos archivos en `output/`. Luego renombrar la carpeta output a algo como `SALIDA-MARZO-26/` y copiar las portadas exteriores dentro.
