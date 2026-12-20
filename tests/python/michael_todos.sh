#!/bin/sh
# Genera tests/referencias/michael_numpy.json con la implementación independiente de michael_numpy.py
# para los cuatro conjuntos de Angelier (1990) tal como los carga la página (dirección y buzamiento, estría).
# Uso: sh tests/python/michael_todos.sh   (desde la raíz del repositorio)
set -e
d=$(mktemp -d)
node -e '
var Ej=require("./js/ejemplos.js"),fs=require("fs");
Object.keys(Ej.ANGELIER).forEach(function(k){fs.writeFileSync(process.argv[1]+"/"+k+".txt",Ej.ANGELIER[k].texto.replace(/ \+/g,""));});
' "$d"
printf "{" > tests/referencias/michael_numpy.json
sep=""
for k in AVB KAM MD1 TYM; do
  printf '%s"%s":' "$sep" "$k" >> tests/referencias/michael_numpy.json
  python3 -I tests/python/michael_numpy.py "$d/$k.txt" | tr -d '\n' >> tests/referencias/michael_numpy.json
  sep=","
done
printf "}\n" >> tests/referencias/michael_numpy.json
rm -r "$d"
