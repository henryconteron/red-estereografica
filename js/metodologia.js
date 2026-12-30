/* Pestaña de metodología: convenciones, ecuaciones (KaTeX), verificación y referencias. */
/* global katex */
(function (root) {
  "use strict";
  function ec(tex) { return "<div class='ecuacion' data-tex='" + tex.replace(/'/g, "&#39;") + "'></div>"; }
  function i(tex) { return "<span data-texi='" + tex.replace(/'/g, "&#39;") + "'></span>"; }
  function doi(d) { return " <a href='https://doi.org/" + d + "'>doi:" + d + "</a>"; }

  var HTML = [
    "<h2>Metodología</h2>",
    "<p>La página proyecta orientaciones en la red estereográfica, calcula su estadística y su densidad, y analiza fallas con estrías para estimar el <b>tensor de esfuerzos reducido</b>: la orientación de los esfuerzos principales " + i("\\sigma_1 \\ge \\sigma_2 \\ge \\sigma_3") + " (compresión positiva) y la forma del elipsoide " + i("\\Phi") + ". No da magnitudes absolutas: con estrías solas no se pueden obtener.</p>",

    "<h3>1. Convenciones</h3>",
    "<p>Los vectores se escriben en el sistema Norte–Este–Abajo. Una línea con dirección de inmersión " + i("t") + " e inmersión " + i("p") + " es " + i("\\mathbf{v} = (\\cos p\\cos t,\\ \\cos p\\sin t,\\ \\sin p)") + ". Un plano se guarda como dirección de buzamiento " + i("\\alpha") + " y buzamiento " + i("\\delta") + "; si se escribe con el rumbo, se usa la regla de la mano derecha (el plano buza a la derecha del rumbo, " + i("\\alpha = \\text{rumbo} + 90°") + ") o un cuadrante explícito (" + i("030\\ 45\\ \\text{SE}") + "). La normal que apunta hacia el bloque de techo es</p>",
    ec("\\mathbf{n} = (\\sin\\delta\\cos\\alpha,\\ \\sin\\delta\\sin\\alpha,\\ -\\cos\\delta)"),
    "<p>y el polo del plano es " + i("-\\mathbf{n}") + ". El <b>rake</b> sigue a Aki y Richards (1980): ángulo " + i("\\lambda") + " en el plano medido desde el rumbo (mano derecha), positivo si el techo sube; 0° es sinestral, 180° dextral, −90° normal y 90° inverso. El deslizamiento del techo es</p>",
    ec("\\mathbf{s} = \\big(\\cos\\lambda\\cos\\phi + \\sin\\lambda\\cos\\delta\\sin\\phi,\\ \\cos\\lambda\\sin\\phi - \\sin\\lambda\\cos\\delta\\cos\\phi,\\ -\\sin\\lambda\\sin\\delta\\big)"),
    "<p>con " + i("\\phi") + " el rumbo. Si la estría se da como dirección e inmersión, se proyecta sobre el plano (se avisa si estaba a más de 10° de él y se descarta si está a más de 45°) y su sentido se elige con la letra: <b>N</b> o <b>I</b> fijan la componente vertical del techo (hacia abajo o hacia arriba) y <b>D</b> o <b>S</b> la de rumbo, con " + i("(\\mathbf{n}\\times\\mathbf{s})\\cdot\\hat{\\mathbf{z}}_{\\text{abajo}} > 0") + " para un movimiento dextral; <b>+</b> indica que el techo se mueve hacia la dirección escrita. La página avisa cuando la letra elegida es poco fiable (por ejemplo N o I con una estría casi horizontal). En la tabla, el sentido se nombra con la componente de buzamiento si el cabeceo de la estría es de 20° o más, y con la de rumbo si es de 70° o menos.</p>",

    "<h3>2. Proyección</h3>",
    "<p>Se usa el hemisferio inferior. Para un vector que forma un ángulo " + i("\\theta = 90° - p") + " con la vertical, la distancia al centro en una red de radio 1 es</p>",
    ec("r_{\\text{igual área}} = \\sqrt{2}\\,\\sin\\frac{\\theta}{2} \\qquad r_{\\text{igual ángulo}} = \\tan\\frac{\\theta}{2}"),
    "<p>(proyección azimutal de Lambert, red de Schmidt, y proyección estereográfica, red de Wulff), en la dirección del azimut. La red de igual área es la que se usa para contar densidades. Los planos se dibujan como círculos mayores y los conos de confianza como círculos menores; si un cono cruza el círculo primitivo, el tramo del hemisferio superior se dibuja por su antípoda.</p>",

    "<h3>3. Estadística de orientaciones</h3>",
    "<p><b>Tensor de orientación</b> (Scheidegger, 1965; Woodcock, 1977). Con " + i("N") + " vectores unitarios " + i("\\mathbf{x}_k") + ":</p>",
    ec("\\mathbf{T} = \\frac{1}{N}\\sum_{k=1}^{N} \\mathbf{x}_k\\mathbf{x}_k^{\\mathsf T}, \\qquad S_1 \\ge S_2 \\ge S_3,\\quad S_1+S_2+S_3 = 1"),
    "<p>Los autovectores dan la dirección de máxima concentración (" + i("\\mathbf{e}_1") + ") y, para polos de estratificación plegada, el <b>eje π</b> del pliegue (" + i("\\mathbf{e}_3") + ", normal al círculo mayor de mejor ajuste). Se calculan por el método de Jacobi. Índices de forma de Woodcock (1977) e índices de Vollmer (1990):</p>",
    ec("K = \\frac{\\ln(S_1/S_2)}{\\ln(S_2/S_3)},\\quad C = \\ln\\frac{S_1}{S_3};\\qquad P = S_1 - S_2,\\quad G = 2(S_2 - S_3),\\quad R = 3S_3"),
    "<p>" + i("K > 1") + " indica agrupamiento y " + i("K < 1") + " guirnalda; " + i("C") + " mide la intensidad. " + i("P + G + R = 1") + ".</p>",
    "<p><b>Media de Fisher</b> (Fisher, 1953). Como los polos y las líneas son ejes, antes de sumar se orienta cada vector hacia " + i("\\mathbf{e}_1") + ". Con la resultante " + i("R = |\\sum \\mathbf{x}_k|") + ":</p>",
    ec("\\kappa \\approx \\frac{N-1}{N-R}, \\qquad \\cos\\alpha_{95} = 1 - \\frac{N-R}{R}\\left[\\left(\\frac{1}{0.05}\\right)^{1/(N-1)} - 1\\right]"),
    "<p>La media de Fisher solo tiene sentido si los datos forman un grupo; para una guirnalda (pliegue) hay que usar el eje π.</p>",

    "<p>La ficha «El patrón» dice agrupados, pliegue o dispersos según cuál de los tres índices de Vollmer (1990) es mayor: P, G o R. Es un resumen; con pocos datos cualquiera de los tres puede salir por azar.</p>",
    "<h3>4. Densidad y contornos</h3>",
    "<p>En cada nodo de una rejilla de 91 × 91 sobre la red se suman los pesos de los datos según su distancia angular " + i("\\theta") + " al nodo, con " + i("c = |\\cos\\theta|") + " porque los datos son axiales. <b>Kamb (1959)</b> cuenta los datos dentro de un casquete cuyo tamaño se elige para que, con datos uniformes, el número esperado esté " + i("k") + " desviaciones estándar por encima de cero (" + i("k = 3") + " es el valor de Kamb):</p>",
    ec("A = \\frac{k^2}{N + k^2}\\ (\\text{fracción del hemisferio}),\\quad c_0 = 1 - A,\\quad \\mu = NA,\\quad \\sigma = \\sqrt{N A(1-A)},\\quad \\frac{\\mu}{\\sigma} = k"),
    "<p><b>Kamb modificado</b> (Vollmer, 1995): en lugar de contar dentro del casquete, cada dato pesa según su distancia, lo que da curvas suaves sin cambiar la escala. Con el núcleo exponencial</p>",
    ec("w(c) = e^{f(c-1)},\\quad f = 2\\left(1 + \\frac{N}{k^2}\\right)"),
    "<p>y con " + i("c") + " uniforme entre 0 y 1 (datos axiales uniformes en la esfera), la media y la desviación del total en un nodo son</p>",
    ec("\\mu = N\\,\\frac{1-e^{-f}}{f},\\qquad \\sigma^2 = N\\left[\\frac{1-e^{-2f}}{2f} - \\left(\\frac{1-e^{-f}}{f}\\right)^2\\right]"),
    "<p>que, salvo términos en " + i("e^{-f}") + ", dan otra vez " + i("\\mu/\\sigma = k") + ". El núcleo inverso lineal es " + i("w = 2(c - c_0)/(1 - c_0)") + " dentro del casquete de Kamb, con " + i("E[w] = A") + " y " + i("E[w^2] = 4A/3") + ". La densidad se muestra en <b>desviaciones estándar</b> (" + i("\\textstyle\\sum w/\\sigma") + "; los datos uniformes dan " + i("k") + ", como en los diagramas de Kamb) o en <b>múltiplos de la densidad uniforme</b> (MUD, " + i("\\textstyle\\sum w/\\mu") + "). Las curvas se trazan por cuadrados en marcha con interpolación lineal.</p>",

    "<h3>5. Fallas y esfuerzos: la hipótesis de Wallace y Bott</h3>",
    "<p>Todos los métodos de inversión suponen que cada falla se deslizó en la dirección de la cizalla que el esfuerzo regional resolvía sobre ella (Wallace, 1951; Bott, 1959), que el esfuerzo fue homogéneo en el sitio y que las fallas no interactuaron. Con compresión positiva, la tracción sobre el plano y la cizalla predicha para el techo son</p>",
    ec("\\mathbf{t} = \\boldsymbol{\\sigma}\\mathbf{n},\\quad \\sigma_n = \\mathbf{n}^{\\mathsf T}\\boldsymbol{\\sigma}\\mathbf{n},\\quad \\hat{\\mathbf{s}}_{\\text{pred}} = -\\frac{\\mathbf{t} - \\sigma_n\\mathbf{n}}{|\\mathbf{t} - \\sigma_n\\mathbf{n}|}"),
    "<p>(el signo menos aparece porque " + i("\\mathbf{n}") + " apunta al techo y la compresión es positiva; con un " + i("\\sigma_1") + " horizontal, un plano de 30° resulta inverso, como debe). La predicción no cambia si al tensor se le suma un esfuerzo isótropo o se lo multiplica por un número positivo, así que solo se pueden conocer cuatro parámetros: tres ángulos de los ejes y la razón</p>",
    ec("\\Phi = \\frac{\\sigma_2 - \\sigma_3}{\\sigma_1 - \\sigma_3} \\in [0,1]"),
    "<p>(Angelier, 1979; Delvaux y Sperner, 2003, la llaman " + i("R") + "; Gephart y Forsyth y Vavryčuk, 2014, usan " + i("R = 1 - \\Phi") + "). La página trabaja con el tensor reducido " + i("\\sigma_1 = 1,\\ \\sigma_2 = \\Phi,\\ \\sigma_3 = 0") + ". El <b>desajuste</b> de una falla es el ángulo " + i("\\alpha") + " entre la estría observada (con su sentido) y " + i("\\hat{\\mathbf{s}}_{\\text{pred}}") + ", entre 0° y 180°.</p>",

    "<h3>6. Inversión lineal de Michael (1984)</h3>",
    "<p>Michael supuso que la cizalla resuelta tiene el mismo tamaño en todas las fallas (" + i("|\\boldsymbol\\tau| = 1") + ") y que la traza es nula. Con eso la relación entre el tensor y la estría es lineal en cinco incógnitas " + i("\\mathbf{m} = (\\sigma_{11}, \\sigma_{12}, \\sigma_{13}, \\sigma_{22}, \\sigma_{23})") + ", " + i("\\sigma_{33} = -\\sigma_{11}-\\sigma_{22}") + " (Vavryčuk, 2014, ecs. 5–9):</p>",
    ec("-\\big[\\boldsymbol\\sigma\\mathbf{n} - (\\mathbf{n}^{\\mathsf T}\\boldsymbol\\sigma\\mathbf{n})\\,\\mathbf{n}\\big] = \\mathbf{s} \\;\\Longrightarrow\\; \\mathbf{A}\\,\\mathbf{m} = \\mathbf{s},\\qquad \\mathbf{m} = (\\mathbf{A}^{\\mathsf T}\\mathbf{A})^{-1}\\mathbf{A}^{\\mathsf T}\\mathbf{s}"),
    "<p>con tres ecuaciones por falla. Cada columna de " + i("\\mathbf{A}") + " es la cizalla predicha por el tensor base de esa incógnita. Los ejes y " + i("\\Phi") + " salen de los autovectores y autovalores del tensor resuelto. Es rápida y no depende de un punto de partida, pero el supuesto " + i("|\\boldsymbol\\tau| = 1") + " no es exacto: por eso su resultado puede alejarse algo del mínimo desajuste angular.</p>",

    "<h3>7. Búsqueda directa del mínimo desajuste</h3>",
    "<p>Se busca el tensor reducido que minimiza la media de " + i("\\sin^2(\\alpha/2) = (1-\\cos\\alpha)/2") + " (función " + i("f_2") + " de Delvaux y Sperner, 2003, próxima a la de Angelier, 1979), que respeta el sentido de movimiento. Para " + i("\\sigma_1 = 1, \\sigma_2 = \\Phi, \\sigma_3 = 0") + " y componentes " + i("n_i = \\mathbf{n}\\cdot\\mathbf{e}_i") + ", " + i("s_i = \\mathbf{s}\\cdot\\mathbf{e}_i") + ":</p>",
    ec("\\sigma_n = n_1^2 + \\Phi n_2^2,\\qquad |\\boldsymbol\\tau|^2 = n_1^2 + \\Phi^2 n_2^2 - \\sigma_n^2,\\qquad \\cos\\alpha = -\\frac{n_1 s_1 + \\Phi\\, n_2 s_2}{|\\boldsymbol\\tau|}"),
    "<p>(el término de " + i("\\sigma_n") + " se anula porque " + i("\\mathbf{s}\\perp\\mathbf{n}") + "). Primero se recorre una rejilla completa: " + i("\\mathbf{e}_1") + " en 700 direcciones casi uniformes del hemisferio (espiral de Fibonacci, unos 5° entre vecinas), " + i("\\mathbf{e}_2") + " girado cada 5° alrededor de " + i("\\mathbf{e}_1") + " y " + i("\\Phi") + " cada 0.1. Los seis mejores mínimos distintos y la solución de Michael se afinan con el método simplex de Nelder y Mead (1965) sobre tres ángulos de rotación y " + i("\\Phi") + ". Se queda el de menor costo.</p>",

    "<h3>8. Incertidumbre por remuestreo</h3>",
    "<p>Como propuso Michael (1987), se repite la inversión con conjuntos remuestreados con reemplazo (las mismas " + i("N") + " fallas, algunas repetidas y otras ausentes). Para cada eje se informa el ángulo que contiene el 95 % de los ejes remuestreados alrededor del mejor eje, y para " + i("\\Phi") + " los percentiles 2.5 y 97.5. En la búsqueda directa cada remuestreo se afina desde la mejor solución (hasta 300 remuestreos, por tiempo). El remuestreo mide la dispersión de los datos, no los errores sistemáticos: si las fallas mezclan dos fases, la incertidumbre puede salir pequeña y el resultado ser equivocado.</p>",
    "<p><b>Comprobación.</b> En 3600 poblaciones sintéticas con esfuerzo conocido (10, 20 o 40 fallas; " + i("\\Phi") + " de 0.1, 0.5 o 0.9; ruido de 10° o 20° en la estría), el cono contuvo el eje verdadero en el 92–94 % de los casos, según el eje y el método. Con 10 o 20 fallas baja hasta 88 % para " + i("\\sigma_2") + " y " + i("\\sigma_3") + " si " + i("\\Phi") + " está cerca de 0, y hasta 90 % para " + i("\\sigma_1") + " y " + i("\\sigma_2") + " si está cerca de 1: ahí esos dos ejes casi se intercambian y el cono ya es muy ancho. Vale para fallas de una sola fase, con el sentido bien leído y planos en cualquier dirección. Se repite con " + "<code>node tests/cobertura.js</code>.</p>",

    "<h3>9. Régimen y SHmax</h3>",
    "<p><b>Índice de régimen</b> (Delvaux et al., 1997; Delvaux y Sperner, 2003): " + i("R' = \\Phi") + " si " + i("\\sigma_1") + " es el eje más vertical (extensión), " + i("R' = 2 - \\Phi") + " si lo es " + i("\\sigma_2") + " (desgarre) y " + i("R' = 2 + \\Phi") + " si lo es " + i("\\sigma_3") + " (compresión). Va de 0 (extensión radial) a 3 (compresión radial); los nombres de la página siguen sus intervalos de 0.25 en 0.25 y 0.5.</p>",
    "<p><b>Dirección del esfuerzo horizontal máximo</b> con el tensor completo (Lund y Townend, 2007, ec. 6): es el azimut " + i("\\alpha") + " de la normal del plano vertical con máximo esfuerzo normal,</p>",
    ec("\\tan 2\\alpha = \\frac{2\\sum_i S_i\\, s_{iN} s_{iE}}{\\sum_i S_i\\,(s_{iN}^2 - s_{iE}^2)}"),
    "<p>con " + i("S_i") + " los esfuerzos principales y " + i("s_{iN}, s_{iE}") + " las componentes norte y este de sus ejes; de las dos soluciones se toma la de máximo y no la de mínimo (su ec. 7). No es lo mismo que la dirección horizontal de " + i("\\sigma_1") + ": cuando " + i("\\sigma_1") + " es vertical, SHmax depende de " + i("\\sigma_2") + " y " + i("\\sigma_3") + ". Si los dos esfuerzos horizontales difieren en menos de 0.02 (en unidades de " + i("\\sigma_1 - \\sigma_3") + "), la dirección se informa como no definida.</p>",

    "<h3>10. Cinemática: ejes P y T, diedros rectos</h3>",
    "<p>Para cada falla, los ejes de acortamiento y alargamiento cinemáticos están en el plano de movimiento a 45° del plano de falla (Marrett y Allmendinger, 1990): " + i("\\mathbf{P} \\propto \\mathbf{n} - \\mathbf{s}") + ", " + i("\\mathbf{T} \\propto \\mathbf{n} + \\mathbf{s}") + ", " + i("\\mathbf{B} = \\mathbf{n}\\times\\mathbf{s}") + ". Los ejes medios (\"Bingham enlazado\") son los autovectores de " + i("\\mathbf{M} = \\frac{1}{N}\\sum \\tfrac12(\\mathbf{n}\\mathbf{s}^{\\mathsf T} + \\mathbf{s}\\mathbf{n}^{\\mathsf T})") + ": el autovalor mayor da T y el menor P, y los planos a 45° de ambos forman la solución de plano de falla equivalente (Allmendinger et al., 2012). Describen la deformación, no el esfuerzo.</p>",
    "<p><b>Diedros rectos</b> (Angelier y Mechler, 1977). Cada falla y su plano auxiliar dividen el espacio en dos diedros de acortamiento y dos de alargamiento; una dirección " + i("\\mathbf{v}") + " cae en el de acortamiento si " + i("(\\mathbf{v}\\cdot\\mathbf{n})(\\mathbf{v}\\cdot\\mathbf{s}) < 0") + ". En cada nodo se cuenta el porcentaje de fallas que lo ponen en acortamiento. " + i("\\sigma_1") + " debe caer en la zona del 100 % y " + i("\\sigma_3") + " en la del 0 % si las fallas son compatibles. La página marca el centro de las direcciones con el máximo y el mínimo porcentaje (de 4000 direcciones).</p>",

    "<h3>11. Mohr y tendencia al deslizamiento</h3>",
    "<p>Con el tensor reducido, cada falla se dibuja en el diagrama de Mohr normalizado por su " + i("\\sigma_n") + " y " + i("|\\boldsymbol\\tau|") + ". La tabla da " + i("\\tau/\\sigma_n") + ", la tendencia al deslizamiento de Morris et al. (1996), en una escala relativa con presión de poros nula y " + i("\\sigma_3 = 0") + ": sirve para comparar fallas entre sí, no como un valor absoluto, porque el tensor reducido no fija el esfuerzo medio.</p>",

    "<h3>12. Verificación</h3>",
    "<p>Las pruebas automáticas (" + i("\\texttt{node tests/pruebas.js}") + ") y los guiones de " + i("\\texttt{tests/python}") + " comprueban:</p>",
    "<ul>",
    "<li><b>Proyecciones y conversiones</b>: casos de mano (horizontales, verticales, cuadrantes, regla de la mano derecha, rake de Aki y Richards para fallas normales, inversas, dextrales y sinestrales), ida y vuelta de la proyección y polos idénticos (0.000°) a los de <i>mplstereonet</i> 0.6.3 (J. Kington) para 40 planos.</li>",
    "<li><b>Densidad</b>: para 40 polos y cuatro nodos, la suma de pesos de los núcleos de Kamb, exponencial e inverso lineal coincide con <i>mplstereonet</i> 0.6.3 hasta la sexta decimal, y la desviación estándar de los núcleos de Kamb y exponencial también. Para el inverso lineal, <i>mplstereonet</i> usa la desviación de Kamb; aquí se usa la del propio núcleo (" + i("E[w^2] = 4A/3") + "), por lo que esa unidad σ difiere. Ojo: <i>mplstereonet</i> resta 0.5 al conteo antes de dividir; esta página no lo hace. Con datos uniformes simulados la densidad media sale en " + i("k") + " σ y en 1 MUD.</li>",
    "<li><b>Estadística</b>: autovalores comparados con la descomposición de numpy, índices de Woodcock y Vollmer en casos límite (puntual, guirnalda, uniforme), α95 de Fisher con un caso calculado a mano y eje π de un pliegue sintético.</li>",
    "<li><b>Inversión</b>: con fallas sintéticas generadas con la hipótesis de Wallace y Bott (sin ruido) la búsqueda directa recupera los ejes con menos de 0.1° y " + i("\\Phi") + " con menos de 0.01 en varios regímenes; con 8° de ruido, el remuestreo contiene el tensor verdadero. La inversión de Michael de esta página coincide con una implementación independiente en numpy escrita desde las ecuaciones de Vavryčuk (2014) para los cuatro conjuntos de Angelier (1990).</li>",
    "<li><b>Agia Varvara</b> (33 fallas): la búsqueda directa da σ1 074/73, σ2 240/17, σ3 331/04, Φ = 0.29 y desajuste medio de 7.1°. Angelier (1990, tabla 2, exploración 4-D) publicó 073/73, 240/17, 331/04, 0.30 y 7°.</li>",
    "<li><b>Tymbaki</b> (38 fallas) y <b>Arroyo Montado</b> (20 fallas): se escribió aparte, en las pruebas, la inversión directa de Angelier (1990), que minimiza " + i("\\upsilon") + " y no el ángulo. Da σ1 232/80, σ2 055/10, σ3 325/00 y Φ = 0.25 en Tymbaki, contra 232/80, 055/10, 325/00 y 0.23 publicados (tabla 1), y 015/77, 190/13, 281/01 y 0.51 en Arroyo Montado, contra 017/78, 191/12, 281/01 y 0.52. La búsqueda de esta página minimiza el ángulo y por eso difiere algo más: 4 a 8° en los ejes de Tymbaki (Φ = 0.06) y 3 a 10° en los de Arroyo Montado (Φ = 0.50).</li>",
    "<li><b>SHmax</b>: comparado con una búsqueda numérica del máximo del esfuerzo normal horizontal en todos los azimuts.</li>",
    "<li><b>Diedros rectos</b>: con fallas sintéticas, la dirección de " + i("\\sigma_1") + " siempre cae en la zona del 100 %.</li>",
    "</ul>",
    "<p><b>Falla por falla.</b> Angelier (1990) da para cada falla el ángulo entre la estría medida y la calculada. La inversión directa de las pruebas repite su promedio en los cuatro sitios: 13.2° contra 12.9° en Agia Varvara, 13.2° contra 12.2° en Tymbaki, 22.0° contra 19.9° en Arroyo Montado y 19.7° contra 19.7° en <b>Kamogawa</b>. La búsqueda de esta página da en Kamogawa 19.0°, igual que la exploración 4D del artículo.</p>",
    "<p><b>Datos corregidos.</b> Los cuatro ejemplos vienen del paquete de R <i>structr</i>, que tiene nueve fallas mal transcritas. En Kamogawa, siete habían perdido el primer dígito: un ángulo de estría de 85° figuraba como 5° y un buzamiento de 82° como 2°, y el desajuste medio salía de 30°. En Tymbaki (falla 20) y Arroyo Montado (falla 14) cambiaban el ángulo y el extremo de la estría. Cada corrección se aceptó porque la falla pasa a coincidir con los dos estimadores que publica el artículo, ANG y RUP. No se compararon los ejes publicados de Kamogawa, porque no se tuvo esa tabla.</p>",
    "<p><b>Contra FaultKin.</b> Kelsch (2023) publica 303 fallas con estría del sur del rift de Río Grande (Texas) y la dirección del eje T que FaultKin 8 calcula para cada una. Esta página da la misma en las 303, con 1° o menos de diferencia, que es el redondeo de la tabla. La tesis da también el eje T medio de 14 grupos. En nueve la tabla trae tantas fallas como dice el texto:</p>",
    "<table class='tabla'><thead><tr><th>Grupo</th><th class='num'>Fallas</th><th class='num'>T medio, FaultKin</th><th class='num'>T medio, esta página</th></tr></thead><tbody>",
    "<tr><td>Castolon 1, 2 y 3</td><td class='num'>13, 5 y 2</td><td class='num'>292°, 201° y 341°</td><td class='num'>292°, 201° y 341°</td></tr>",
    "<tr><td>Old Ore Road 1 y 2</td><td class='num'>24 y 12</td><td class='num'>070° y 186°</td><td class='num'>070° y 186°</td></tr>",
    "<tr><td>Sierra del Carmen 3</td><td class='num'>10</td><td class='num'>096°</td><td class='num'>096°</td></tr>",
    "<tr><td>Black Gap norte 1</td><td class='num'>30</td><td class='num'>239°</td><td class='num'>239°</td></tr>",
    "<tr><td>Black Gap norte 2</td><td class='num'>6</td><td class='num'>062°</td><td class='num'>233° (a 9° como eje)</td></tr>",
    "<tr><td>Sierra del Carmen 2</td><td class='num'>16</td><td class='num'>009°</td><td class='num'>101°, sin valor</td></tr>",
    "</tbody></table>",
    "<p>En siete la diferencia es de 0.5° o menos. En Black Gap norte 2 quedan 9° y no se encontró la causa: la autora quitaba y ponía fallas a mano, y la tabla puede no reflejar el último conjunto. En Sierra del Carmen 2 la tabla mezcla ocho fallas dextrales y ocho sinestrales del mismo rumbo: los ejes P de unas son los T de otras, casi se anulan, y cualquier media es arbitraria. La página avisa ahora cuando pasa eso. Esto comprueba los ejes P y T, no la inversión de esfuerzos, que FaultKin no hace. No se comparó con Win-Tensor.</p>",

    "<h3>13. Limitaciones</h3>",
    "<ul>",
    "<li>La inversión supone un solo tensor homogéneo. Un desajuste medio alto, o una nube de remuestreo partida en dos, suele indicar varias fases: separa los datos (por ejemplo con criterios de campo o por compatibilidad con los diedros) y vuelve a invertir.</li>",
    "<li>El sentido de movimiento manda: un sentido equivocado se ve como una falla con desajuste cercano a 180°.</li>",
    "<li>" + i("\\Phi") + " está mal restringido con pocas fallas o con fallas de pocas orientaciones; mira el intervalo del remuestreo antes de interpretarlo.</li>",
    "<li>Las fallas sin sentido conocido se dibujan pero no entran en la inversión. No hay ponderación por calidad de la estría.</li>",
    "</ul>",

    "<h3>Referencias</h3>",
    "<ul class='referencias'>",
    "<li>Aki, K. y Richards, P. G. (1980). <i>Quantitative Seismology</i>. W. H. Freeman, San Francisco.</li>",
    "<li>Allmendinger, R. W., Cardozo, N. y Fisher, D. M. (2012). <i>Structural Geology Algorithms: Vectors and Tensors</i>. Cambridge University Press." + doi("10.1017/CBO9780511920202") + "</li>",
    "<li>Angelier, J. (1979). Determination of the mean principal directions of stresses for a given fault population. <i>Tectonophysics</i>, 56, T17–T26." + doi("10.1016/0040-1951(79)90081-7") + "</li>",
    "<li>Angelier, J. (1990). Inversion of field data in fault tectonics to obtain the regional stress — III. A new rapid direct inversion method by analytical means. <i>Geophysical Journal International</i>, 103, 363–376." + doi("10.1111/j.1365-246X.1990.tb01777.x") + "</li>",
    "<li>Angelier, J. y Mechler, P. (1977). Sur une méthode graphique de recherche des contraintes principales également utilisable en tectonique et en séismologie : la méthode des dièdres droits. <i>Bulletin de la Société Géologique de France</i>, 7(XIX), 1309–1318.</li>",
    "<li>Bott, M. H. P. (1959). The mechanics of oblique slip faulting. <i>Geological Magazine</i>, 96(2), 109–117.</li>",
    "<li>Delvaux, D., Moeys, R., Stapel, G., Petit, C., Levi, K., Miroshnichenko, A., Ruzhich, V. y San'kov, V. (1997). Paleostress reconstructions and geodynamics of the Baikal region, Central Asia, Part 2. Cenozoic rifting. <i>Tectonophysics</i>, 282, 1–38." + doi("10.1016/S0040-1951(97)00210-2") + "</li>",
    "<li>Delvaux, D. y Sperner, B. (2003). New aspects of tectonic stress inversion with reference to the TENSOR program. En Nieuwland, D. A. (ed.), <i>New Insights into Structural Interpretation and Modelling</i>, Geological Society, London, Special Publications, 212, 75–100." + doi("10.1144/GSL.SP.2003.212.01.06") + "</li>",
    "<li>Fisher, R. A. (1953). Dispersion on a sphere. <i>Proceedings of the Royal Society of London A</i>, 217, 295–305." + doi("10.1098/rspa.1953.0064") + "</li>",
    "<li>Kamb, W. B. (1959). Ice petrofabric observations from Blue Glacier, Washington, in relation to theory and experiment. <i>Journal of Geophysical Research</i>, 64(11), 1891–1909." + doi("10.1029/JZ064i011p01891") + "</li>",
    "<li>Kelsch, J. M. (2023). <i>Southern Rio Grande rift kinematics and geochronology, Big Bend fold geometry, and the use of real data in geoscience education</i>. Tesis doctoral, University of Texas at El Paso. <a href='https://scholarworks.utep.edu/open_etd/3990'>scholarworks.utep.edu/open_etd/3990</a></li>",
    "<li>Lund, B. y Townend, J. (2007). Calculating horizontal stress orientations with full or partial knowledge of the tectonic stress tensor. <i>Geophysical Journal International</i>, 170, 1328–1335." + doi("10.1111/j.1365-246X.2007.03468.x") + "</li>",
    "<li>Marrett, R. y Allmendinger, R. W. (1990). Kinematic analysis of fault-slip data. <i>Journal of Structural Geology</i>, 12(8), 973–986." + doi("10.1016/0191-8141(90)90093-E") + "</li>",
    "<li>Michael, A. J. (1984). Determination of stress from slip data: faults and folds. <i>Journal of Geophysical Research</i>, 89(B13), 11517–11526." + doi("10.1029/JB089iB13p11517") + "</li>",
    "<li>Michael, A. J. (1987). Use of focal mechanisms to determine stress: a control study. <i>Journal of Geophysical Research</i>, 92(B1), 357–368." + doi("10.1029/JB092iB01p00357") + "</li>",
    "<li>Morris, A., Ferrill, D. A. y Henderson, D. B. (1996). Slip-tendency analysis and fault reactivation. <i>Geology</i>, 24(3), 275–278." + doi("10.1130/0091-7613(1996)024<0275:STAAAT>2.3.CO;2") + "</li>",
    "<li>Nelder, J. A. y Mead, R. (1965). A simplex method for function minimization. <i>The Computer Journal</i>, 7(4), 308–313." + doi("10.1093/comjnl/7.4.308") + "</li>",
    "<li>Scheidegger, A. E. (1965). On the statistics of the orientation of bedding planes, grain axes, and similar sedimentological data. <i>U.S. Geological Survey Professional Paper</i>, 525-C, C164–C167.</li>",
    "<li>Stephan, T. <i>structr: Structural geology analysis in R</i> (paquete de R; conjunto de datos angelier1990). https://tobiste.github.io/structr/</li>",
    "<li>Vavryčuk, V. (2014). Iterative joint inversion for stress and fault orientations from focal mechanisms. <i>Geophysical Journal International</i>, 199, 69–77." + doi("10.1093/gji/ggu224") + "</li>",
    "<li>Vollmer, F. W. (1990). An application of eigenvalue methods to structural domain analysis. <i>Geological Society of America Bulletin</i>, 102(6).</li>",
    "<li>Vollmer, F. W. (1995). C program for automatic contouring of spherical orientation data using a modified Kamb method. <i>Computers &amp; Geosciences</i>, 21(1).</li>",
    "<li>Wallace, R. E. (1951). Geometry of shearing stress and relation to faulting. <i>Journal of Geology</i>, 59, 118–130." + doi("10.1086/625831") + "</li>",
    "<li>Woodcock, N. H. (1977). Specification of fabric shapes using an eigenvalue method. <i>Geological Society of America Bulletin</i>, 88, 1231–1236." + doi("10.1130/0016-7606(1977)88<1231:SOFSDU>2.0.CO;2") + "</li>",
    "</ul>"
  ].join("");

  function pintar(cont) {
    cont.insertAdjacentHTML("beforeend", HTML);
    if (typeof katex === "undefined") return;
    cont.querySelectorAll("[data-tex]").forEach(function (e) { try { katex.render(e.getAttribute("data-tex"), e, { displayMode: true, throwOnError: false }); } catch (x) { e.textContent = e.getAttribute("data-tex"); } });
    cont.querySelectorAll("[data-texi]").forEach(function (e) { try { katex.render(e.getAttribute("data-texi"), e, { throwOnError: false }); } catch (x) { e.textContent = e.getAttribute("data-texi"); } });
  }
  root.Metodologia = { pintar: pintar, HTML: HTML };
})(this);
