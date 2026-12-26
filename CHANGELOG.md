# Cambios

Lo más reciente va primero. En negrita, lo que puede cambiar un resultado anterior.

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
