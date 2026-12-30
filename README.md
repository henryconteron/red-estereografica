# Red estereográfica y paleoesfuerzos

Herramienta web para proyectar planos y líneas en la red de Schmidt (igual área) o de Wulff (igual ángulo), con contornos de densidad y estadística de orientaciones, y para analizar fallas con estrías: ejes P y T, diedros rectos e inversión del tensor de esfuerzos reducido.

Página: https://henryconteron.github.io/red-estereografica/

## Fichas e informe

El inicio tiene cuatro fichas: los planos, el patrón, las fallas y los esfuerzos. Cada una hace una pregunta y responde al momento, con una red que sale de tus medidas. En las fichas se puede agregar cada medida con botones, sin escribir el formato. **Más detalle** abre la misma parte en las secciones completas, que siguen el mismo orden y colores, y **Menos detalle** regresa.

El informe se arma con lo que haya, incluso un solo dato, y sale en PDF o como texto. El nombre del estudio, el sitio, el autor y las notas se guardan en el navegador y no van en los enlaces.

## Qué hace

**Planos y líneas**
- Notaciones: dirección de buzamiento/buzamiento, rumbo con la regla de la mano derecha, rumbo y cuadrante (`030 45 SE`, `N30E 45SE`), dirección/inmersión o inmersión/dirección. Lee CSV, TSV, punto y coma o espacios.
- Planos como círculos mayores, polos o ambos; hemisferio inferior.
- Contornos de Kamb (1959) o Kamb modificado de Vollmer (1995) (exponencial o inverso lineal), en desviaciones estándar o en múltiplos de la densidad uniforme (MUD).
- Tensor de orientación (autovectores y autovalores), índices de forma de Woodcock (1977) y de Vollmer (1990), media de Fisher (1953) con α95, círculo de mejor ajuste y eje π de un pliegue.
- Lectura de la orientación bajo el cursor o el dedo.

**Fallas y paleoesfuerzos**
- Fallas con estría como dirección e inmersión más sentido (`N`, `I`, `D`, `S`, `+`) o como rake (Aki y Richards). La estría se proyecta sobre el plano y se avisa si está lejos de él.
- Inversión lineal de Michael (1984) y búsqueda directa del mínimo desajuste angular (rejilla completa más Nelder–Mead).
- Incertidumbre por remuestreo (Michael, 1987): conos del 95 % de cada eje e intervalo de Φ.
- Φ = (σ2 − σ3)/(σ1 − σ3), índice de régimen R′ (Delvaux et al., 1997) y SHmax (Lund y Townend, 2007).
- Ejes P y T por falla y medios (Bingham enlazado, Marrett y Allmendinger, 1990), diedros rectos (Angelier y Mechler, 1977).
- Diagrama de Mohr normalizado, histograma de desajustes y tabla falla por falla.
- Exporta la red en SVG o PNG, los resultados en CSV y un enlace con los datos.

La pestaña **Metodología** tiene las convenciones, las ecuaciones, la verificación y las referencias.

## Verificación

```
node tests/pruebas.js      # 417 pruebas, menos de 1 s (Node 18+)
```

- Polos de 40 planos idénticos a los de mplstereonet 0.6.3, y sumas de los núcleos de conteo de Kamb y de Vollmer idénticas hasta la sexta decimal (referencia en `tests/referencias/mplstereonet.json`, generada con `tests/python/comparar_mplstereonet.py`).
- Autovalores comparados con numpy.
- Inversión: recuperación exacta (< 0.1°, ΔΦ < 0.01) con fallas sintéticas en cinco regímenes; con ruido de 8°, el tensor verdadero queda dentro de los intervalos del remuestreo.
- Los conos del 95 % contuvieron el eje verdadero en el 92–94 % de 3600 poblaciones sintéticas (hasta 88 % en el peor caso, con pocas fallas y Φ cerca de 0): `node tests/cobertura.js`, unos 9 minutos.
- La inversión de Michael coincide con una implementación independiente en numpy (`tests/python/michael_numpy.py`, escrita desde las ecuaciones de Vavryčuk, 2014) para los cuatro conjuntos de Angelier (1990).
- En Agia Varvara (33 fallas) la búsqueda directa da σ1 074/73, σ2 240/17, σ3 331/04, Φ = 0,29 y desajuste medio de 7,1°. Angelier (1990, tabla 2, exploración 4-D) publicó 073/73, 240/17, 331/04, 0,30 y 7°.
- En Tymbaki (38 fallas) y Arroyo Montado (20), la inversión directa de Angelier (1990), escrita aparte en las pruebas, da los ejes de su tabla 1 con diferencias de 0 a 2° y Φ a menos de 0,03. La búsqueda de la página, que minimiza el ángulo, queda a entre 3 y 10° de esos ejes.
- Falla por falla, el desajuste medio de los cuatro sitios repite el publicado: 13,2° contra 12,9°, 13,2° contra 12,2°, 22,0° contra 19,9° y 19,7° contra 19,7° (Kamogawa).
- Contra FaultKin 8 (Kelsch, 2023): el eje T de 303 fallas coincide en todas a 1° o menos, y el eje T medio de siete de nueve grupos a 0,5° o menos. De los otros dos, uno queda a 9° y el otro mezcla fallas de sentidos opuestos.
- SHmax comparado con una búsqueda numérica del máximo esfuerzo horizontal.

**Datos corregidos:** los ejemplos vienen del paquete de R structr, con nueve fallas mal transcritas (siete en Kamogawa) que se corrigieron con los estimadores que publica el artículo para cada falla. **No verificado:** los ejes publicados de Kamogawa y la comparación con Win-Tensor.

## Archivos

```
index.html            página
js/geometria.js       vectores, notaciones, rake y proyecciones
js/datos.js           lectura de planos, líneas y fallas
js/estadistica.js     tensor de orientación, Fisher, densidad y curvas de nivel
js/esfuerzos.js       Wallace–Bott, Michael, búsqueda directa, remuestreo, P/T, diedros, R′, SHmax
js/dibujo.js          red en SVG, Mohr, histograma y exportación
js/ejemplos.js        datos de ejemplo (Angelier, 1990, vía structr; sintéticos)
js/metodologia.js     metodología
js/fichas.js          preguntas, dibujos e informe
js/marco.js           inicio, fichas e informe: piezas comunes con mis otras herramientas
vendor/letras/        Fredoka y Nunito Sans (SIL OFL 1.1)
tests/                pruebas y referencias
```

Todo el cálculo se hace en el navegador. KaTeX (MIT) y `geo-nucleo` (MIT, funciones comunes con mis otras herramientas) van incluidos en `vendor/`; `geo-nucleo` no se edita aquí.

## Licencia

MIT.

Las letras Fredoka y Nunito Sans van en `vendor/letras/` con su licencia SIL OFL 1.1.

## Sin conexión

Abre [la página](https://henryconteron.github.io/red-estereografica/) una vez con internet. Después abre también sin conexión, y el navegador ofrece instalarla («Agregar a pantalla de inicio» en el celular). Todos los cálculos se hacen en el equipo.

`sw.js` guarda la copia. La lista de archivos y la versión las escribe `node tests/version.cjs --poner`: córrelo después de cambiar cualquier archivo de la página. `node tests/sinconexion.cjs` comprueba que la copia está completa, que no mezcla versiones y que no toca las de otras páginas del mismo dominio.

## Citar y cambios

Los datos para citar están en [CITATION.cff](CITATION.cff) (GitHub los muestra en «Cite this repository») y los cambios, en [CHANGELOG.md](CHANGELOG.md). Cada cambio corre las pruebas de cálculo y `node tests/pagina.mjs`, que abre la página en Chrome y recorre pestañas, fichas e informe. Los `.js` y `.css` se piden con `?v=` y una huella de su contenido: después de cambiarlos, `node tests/version.cjs --poner` (necesita Node 22, sin instalar nada más).

Para avisar de un error o proponer un cambio, mira [CONTRIBUTING.md](CONTRIBUTING.md).
