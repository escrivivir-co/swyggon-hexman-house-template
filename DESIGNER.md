# Guia de diseno tipografico

## Anadir fuentes

El sistema usa fuentes del sistema operativo por nombre CSS.
En `input/typography.json`, el campo `fontFamily` acepta cualquier fuente instalada en el sistema.

Fuentes seguras (disponibles en macOS/Windows/Linux):
- `Arial`, `Arial Black`, `Helvetica`
- `Georgia`, `Times New Roman`
- `Courier New`
- `Impact`, `Trebuchet MS`, `Verdana`

Para usar fuentes custom: instalarlas en el sistema antes de ejecutar.
sharp renderiza SVG con las fuentes del sistema — si la fuente no existe, fallback a serif.

## Editar estilos

Archivo: `input/typography.json`

```json
{
  "styles": [
    {
      "name": "nombre_del_estilo",
      "fontFamily": "Georgia",
      "fontWeight": "bold",         // "normal" | "bold"
      "sizeRange": [28, 52],        // [min, max] en px
      "colors": ["#FFFFFF", "#FF0000"],  // hex, se elige uno al azar
      "rotationRange": [-5, 5],     // [min, max] en grados
      "opacity": 0.9,               // 0.0 a 1.0
      "probability": 0.3            // peso relativo (no necesita sumar 1)
    }
  ],
  "background": "#0D0D0F"           // color de fondo de la textura
}
```

### Campos clave

| Campo | Que hace | Ejemplo |
|-------|----------|---------|
| `sizeRange` | Rango de tamano de fuente | `[10, 20]` = texto pequeno, `[60, 120]` = titulares |
| `colors` | Paleta de colores (hex) | Se elige uno al azar por fragmento |
| `rotationRange` | Inclinacion del texto | `[0, 0]` = recto, `[-15, 15]` = muy inclinado |
| `probability` | Frecuencia relativa del estilo | Mayor numero = aparece mas |
| `opacity` | Transparencia | `0.3` = fantasma, `1.0` = solido |

### Receta: 4 capas tipograficas

La configuracion actual usa 4 capas que simulan profundidad:

1. **grito** — Poco frecuente, grande, rojo/oro. Los titulares que golpean.
2. **proclama** — Frecuente, mediano, blanco/crema. El cuerpo visible.
3. **carne** — Frecuente, mediano, ocres/tierra. Textura calida.
4. **murmullo** — Frecuente, pequeno, gris, baja opacidad. El ruido de fondo.

Para un look mas limpio: eliminar "murmullo" y subir la densidad.
Para un look mas caotico: subir `rotationRange` y anadir mas colores.

## Cambiar densidad

En `input/walls.json`:

```json
"density": 0.70
```

- `0.3` — Grafiti disperso, mucho fondo visible
- `0.5` — Equilibrado
- `0.7` — Denso, poco fondo (configuracion actual)
- `0.9` — Muy compacto, casi sin huecos

## Cambiar resolucion

```json
"resolution": 2048
```

- `1024` — Rapido, baja calidad
- `2048` — Estandar (actual)
- `4096` — Alta calidad, mas lento

## Cambiar textos

Editar `input/paragraphs.md`. Markdown estandar:
- Parrafos separados por lineas en blanco
- Headings (`#`, `##`) se limpian y se usan como parrafos
- Bold, italic, links se limpian automaticamente
- Cada parrafo se fragmenta en trozos de 1-8 palabras al colocar

Truco: parrafos cortos y contundentes funcionan mejor que parrafos largos.
Las frases que quieras que aparezcan completas, ponlas solas en su propio parrafo.
