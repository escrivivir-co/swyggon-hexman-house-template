# CLAUDE.md — Contexto para continuar

## Que es este proyecto

SWYGGON genera texturas de "grafiti tipografico" para paredes interiores de una nave 3D en Unreal Engine (proyecto GalaxiaSWYGGON en Blender). Los textos son fragmentos del corpus literario del autor, almacenado en `/Users/morente/Desktop/FUNDACION/`.

## Estado actual

- Pipeline completo: markdown → Monte Carlo → SVG + PNG
- Primera entrega hecha: `SALIDA-FEBRERO-26/` con 10 paredes interiores + 2 exteriores
- El programa exporta a `output/`. Las entregas finales se renombran manualmente (ej: `SALIDA-FEBRERO-26/`)
- Exteriores: fotos de portada manuales, no generadas

## Estructura de carpetas

- `src/` — Codigo TypeScript del generador
- `input/` — Textos, tipografia, definicion de paredes (se edita entre entregas)
- `output/` — Salida del programa (se renombra para cada entrega)
- `PLANOS_CHABOLO/` — Fotos de referencia de la nave (Blender)
- `SALIDA-FEBRERO-26/` — Primera entrega

## Corpus literario (fuente de textos)

Los textos vienen de `/Users/morente/Desktop/FUNDACION/`:

- `CAPITULOS/` — 12 capitulos del tratado. Los mas potentes: cap04 (arquitecturas), cap06 (futuros cancelados), cap10 (regimen material), cap11 (sacrificio)
- `PASO_PAGINA/` — Novela lirica experimental. Prosa densa con ritmo hipnotico
- `NOVELITA/` — 23 textos literarios (0-22). Destaca 13 (penitente)
- `AÑO_2026/` — Articulos y relatos en produccion
- `PLAN_ARTICULISTA_RELATISTA.md` — Indice maestro que conecta todo

### Criterio de seleccion de fragmentos

Para el grafiti funcionan: frases cortas que golpean, listas ritmicas, imagenes concretas (manos, cuerpos, caidas, objetos). No abstracto. El estilo del autor: prosa densa con ritmo de lista, imagenes politicas convertidas en vividas.

Fragmentos estrella:
- "Los futuros no se cierran. Se asesinan."
- "Debajo de cada bit hay un atomo. Debajo de cada atomo hay un cuerpo."
- "Computar cuesta cuerpos."
- "Estas no son utopias. Son tecnologias probadas."
- "Preguntando caminamos."
- "F.A.R.O. — Frente Anarquista de Resistencia Ontologica"

## La nave (geometria)

Planta poligonal tipo nave espacial. Zonas: ZONA CENTRAL (hexagonal), SALA2, SALA3, SALA4, COCINA, ASEO, ACCESO. Medidas visibles en `PLANOS_CHABOLO/nave.webp`. Paredes interiores divididas en paneles por vigas estructurales.

Para futuras entregas: el autor podria exportar vertices exactos desde Blender con un script Python (`bpy.data.objects[x].data.vertices`) para tener poligonos precisos en lugar de las aproximaciones actuales.

## Estilos tipograficos actuales

4 capas en `input/typography.json`:
1. **grito** — Impact, rojo/oro, grande (15%)
2. **proclama** — Georgia bold, blanco/crema (30%)
3. **carne** — Times, ocres/tierra (30%)
4. **murmullo** — Courier, gris, baja opacidad (25%)

Fondo: `#0D0D0F` (casi negro)

## Que queda por hacer

- Exportar vertices reales de Blender para poligonos mas precisos
- Posiblemente generar paredes con forma no rectangular (trapezoidales, paneles entre vigas)
- El autor tiene 12 articulos y 12 relatos planificados (ver PLAN_ARTICULISTA_RELATISTA.md) — a medida que los produzca, se pueden incorporar como textos nuevos
- Considerar variacion de paleta por sala (cocina = tonos calidos, aseo = tonos frios, etc.)
- Las texturas actuales usan fuentes del sistema; para un look mas personalizado se podrian instalar fuentes custom

## Comandos

```bash
npm start          # genera output/
npm run dev        # watch mode (regenera al cambiar src/)
```
