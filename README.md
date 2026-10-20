# Simulador de Ciencias Naturales (AppDocente)

Todos los archivos están en **una sola carpeta** (sin subcarpetas), para poder subirlos desde cualquier equipo.

**Al abrir la app solo se descargan 76 KB** (inicio, estilos, menú y navegación). Cada simulador y cada clase se descarga únicamente cuando entras a ella.

## Subir a GitHub

1. Descomprime este ZIP.
2. En tu repositorio: **Add file → Upload files**.
3. Selecciona **todos** los archivos de la carpeta (Ctrl + A) y arrástralos. Los que tienen el mismo nombre reemplazan a los anteriores.
4. **Commit changes**. En 1 o 2 minutos el enlace muestra la versión nueva (recarga con **Ctrl + F5**).

> **Sube todos los archivos juntos.** Varios conservan el nombre de la versión anterior pero con contenido nuevo (`comun.js`, `presentacion.js`, `cargador.js`...), y funcionan solo si están todos actualizados. Si ya tenías la versión anterior en GitHub, puedes borrar `clase-6-calor.js` y `clase-8-atomo.js`: ahora cada clase tiene su propio archivo (`clase-6-calor-1.js`, `clase-8-atomo-1.js`, etc.).

El sitio es público: **no subas nombres de estudiantes, notas ni datos personales.**

## Qué hace cada archivo

| Archivo | Para qué sirve | Peso |
|---|---|---|
| `index.html` | Página de inicio (muy liviana). Esta es la que se abre. | 1 KB |
| `estilos.css` | Colores y diseño de toda la app. | 23 KB |
| `cargador.js` | Descarga cada simulador o clase solo cuando se abre. Aquí se registran los nuevos. | 5 KB |
| `curriculo.js` | Menú: niveles, unidades, OA, clases y simuladores (aquí se conecta cada simulador con run:lazy) | 40 KB |
| `comun.js` | Utilidades compartidas por los simuladores de calor y de átomo (SV, RG, SL, CK, bindRg, hx, ramp...) | 2 KB |
| `sim-laboratorio-calor.js` | Simulador: laboratorio virtual del equilibrio térmico | 21 KB |
| `sim-conduccion.js` | Simulador: conducción del calor (dos objetos en contacto) | 12 KB |
| `sim-temperatura.js` | Simulador: temperatura y calor (cubo en el aire) | 11 KB |
| `presentacion.js` | Motor de presentaciones de clase (diapositivas, cubo animado, unir conceptos, cronómetro, fecha, video) | 23 KB |
| `clase-5-electricidad-1.js` | Clase 1 · 5° básico · OA 8: el circuito eléctrico y la energía que se transforma | 18 KB |
| `clase-5-electricidad-2.js` | Clase 2 · 5° básico · OA 8: científicos y la electricidad a través del tiempo | 18 KB |
| `clase-6-calor-1.js` | Clase 1 · 6° básico · OA 10: calor y temperatura | 8 KB |
| `clase-6-calor-2.js` | Clase 2 · 6° básico · OA 10: planificamos una investigación sobre el equilibrio térmico | 25 KB |
| `sim-circuito.js` | Simulador: transformaciones de la energía eléctrica (tablero libre) | 26 KB |
| `anim-comun.js` | Base de las animaciones (registro ANIMS y ayudas de dibujo compartidas) | 3 KB |
| `anim-barreras.js` | Animaciones: barreras defensivas del cuerpo (7° básico, Unidad 3, OA 4) | 37 KB |
| `anim-atomo3d.js` | Animación: modelos atómicos 3D manipulables (8° básico, OA 12, Clase 2) | 10 KB |
| `clase-7-barreras-1.js` | Clase 1 · 7° básico · barreras defensivas del cuerpo | 17 KB |
| `clase-7-barreras-2.js` | Clase 2 · 7° básico · un modelo de la barrera primaria | 28 KB |
| `clase-7-barreras-3.js` | Clase 3 · 7° básico · un modelo de la barrera secundaria | 29 KB |
| `clase-7-barreras-4.js` | Clase 4 · 7° básico · nuestro modelo de las barreras defensivas | 15 KB |
| `historia-atomismo.js` | Línea de tiempo animada de la historia del atomismo (se usa dentro de las clases de 8°) | 16 KB |
| `clase-8-atomo-1.js` | Clase 1 · 8° básico · OA 12: el átomo y sus partes | 24 KB |
| `clase-8-atomo-2.js` | Clase 2 · 8° básico · OA 12: la historia del átomo | 29 KB |
| `clase-8-atomo-3.js` | Clase 3 · 8° básico · OA 12: investigando la historia del átomo | 15 KB |
| `sim-conveccion.js` | Simulador: convección del calor | 9 KB |
| `sim-radiacion.js` | Simulador: radiación del calor | 9 KB |
| `sim-linea-atomica.js` | Simulador 3D: línea de tiempo de los modelos atómicos | 23 KB |
| `atomo-comun.js` | Ayudas compartidas por los experimentos atómicos (canvas, textos, flechas, imágenes de modelos) | 9 KB |
| `sim-rutherford.js` | Experimento de Rutherford (lámina de oro y un solo átomo) | 14 KB |
| `sim-dalton.js` | Experimento de Dalton: conservación de la masa | 6 KB |
| `sim-thomson.js` | Experimento de Thomson: rayos catódicos | 7 KB |
| `sim-bohr.js` | Experimento de Bohr: espectros de emisión | 10 KB |
| `sim-doble-rendija.js` | Experimento mecano-cuántico: doble rendija | 7 KB |
| `sim-barrera-primaria.js` | Simulador 2D: barrera primaria (piel, mucosas y microbiota) | 21 KB |
| `app.js` | Navegación entre pantallas (niveles, unidades, OA, clases y simuladores) | 8 KB |

## Actualizar un archivo que ya existe

Sube **solo los archivos que cambiaste** con el mismo nombre (Add file → Upload files). Cada simulador o clase vive en su propio archivo, así que un cambio en uno no afecta a los demás.

## Agregar un simulador o una clase nueva

1. Crea `sim-nombre.js` (o `clase-N-tema.js`) que empiece con `'use strict';` y defina una función global:
   ```js
   'use strict';
   function miSimulador(box){
     box.innerHTML = '...';
     return function stop(){ /* detener animaciones y listeners */ };
   }
   ```
2. En `cargador.js`, en **ARCHIVO_DE**, agrega:  `"miSimulador": "sim-nombre.js"`
   Si usa piezas de otros archivos (por ejemplo `comun.js`), agrégalo también en **DEPENDENCIAS**:  `"sim-nombre.js": ["comun.js"]`
3. En `curriculo.js`, donde corresponda: `run:lazy('miSimulador')`
4. Sube a GitHub: el archivo nuevo, `cargador.js` y `curriculo.js`.

**Clases con diapositivas:** una clase nueva usa `presentacion(box, SLIDES, CFG)`. Si una diapositiva usa `class="atomo"`, `class="hist"` o `data-anim="nombre"`, el archivo que necesita se descarga solo. Si creas una animación nueva con `data-anim`, anótala en **ARCHIVO_DE_ANIM** de `cargador.js`.

## Imágenes, audio y video

Ponlos en la misma carpeta, comprimidos: imágenes en **WebP** (squoosh.app), audio en **MP3**, video en **MP4** liviano. No los incrustes dentro del código.
