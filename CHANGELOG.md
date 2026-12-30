# Cambios

Lo más reciente va primero. En negrita, lo que puede cambiar un resultado anterior.

## Sin publicar

- **Los ejemplos de Angelier (1990) tenían nueve fallas mal transcritas** en la fuente digital: siete en Kamogawa, una en Tymbaki y una en Arroyo Montado. En Kamogawa el desajuste medio pasa de 29.4° a 19.0°, igual al publicado. En los otros dos los ejes cambian hasta 2°. Si guardaste un trabajo con esos ejemplos, vuelve a cargarlos. Tus datos no se ven afectados.
- Comparado con FaultKin 8 en 303 fallas publicadas: los ejes P y T son los mismos. Aviso nuevo cuando los ejes medios casi se anulan, porque hay fallas de sentidos opuestos.
- El desajuste de cada falla se compara con el publicado en los cuatro sitios.

## 2026-12-29

- La página abre sin conexión después de la primera visita y se puede instalar en el celular o en el computador.
- Se incorpora `geo-nucleo` 0.3.0. Se conservan los formatos de orientación, la validación de columnas vacías y la protección de las etiquetas del CSV.
- **Al cambiar las fallas, el CSV, las figuras y el informe esperan al cálculo nuevo.** Antes podían salir con los esfuerzos de las fallas anteriores.
- El CSV deja vacío SHmax cuando no está definido; antes escribía un azimut sin sentido.
- **`120;;45` y otras filas con un hueco son un error visible.** Antes se leían saltando el hueco.
- Un enlace ya no pisa lo que tienes guardado: si hay trabajo tuyo, se abre aparte, solo en esa pestaña, y «Guardar como mío» lo deja como propio. Funciona también con la página ya abierta, y «atrás» y «adelante» devuelven lo que tocaba.
- Una dirección dañada ya no impide abrir la página.
- Un número escrito a medias en una ficha, como `1 2` o `0x10`, se rechaza en vez de leerse como otro.
- Tymbaki y Arroyo Montado ya están comparados con los ejes que publicó Angelier (1990): los datos y el sentido de movimiento quedan confirmados. Falta Kamogawa.
- La inversión de Agia Varvara coincide con la publicada por Angelier (1990): ejes a menos de 2°, Φ 0,29 frente a 0,30. La metodología lo dice, junto con lo que falta comparar.
- El cálculo no cambia.

## 2026-12-25

- Inicio con cuatro fichas (los planos, el patrón, las fallas y los esfuerzos), cada una con un dibujo que sale de los datos. Las secciones completas siguen el mismo orden y color.
- Informe con lo que haya, incluso un solo plano, en PDF o texto.
- Cada medida se puede agregar con campos y botones, sin escribir el formato.
- Los esfuerzos se recalculan solos al cambiar las fallas: ya no queda en pantalla un resultado de datos anteriores.
- La página abre vacía. Los ejemplos se abren aparte y quedan marcados como ejemplo.
- El cálculo no cambia. Los enlaces, los datos guardados y las direcciones anteriores siguen abriendo.

## 2026-12-21

- Comprobada la cobertura real de los conos del 95 % con datos sintéticos (metodología y `tests/cobertura.js`). Los resultados no cambian.
- Acepta el signo de grados (`120° 45°`, `N30°E 45°SE`).
- **Un buzamiento a medias como `45-5` o `45°30'` se leía como 45. Ahora es un error visible.**
- Usa `geo-nucleo` 0.1.0 para lo común con las otras herramientas.
- La coma decimal funciona cuando las columnas se separan con punto y coma, tabulador, barra o espacio. Antes `120,5;60;-90` se leía mal sin avisar.
- Una fila con números de más es un error visible.
- Vista en celular sin desbordes.
- Política de seguridad de contenido en la página y pruebas automáticas en cada cambio.
