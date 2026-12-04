#!/bin/bash
# Prueba de todo: levanta el servidor local con un Blob falso y corre cada prueba en celular y compu emulados.
# Uso: python3 build.py && bash pruebas/todo.sh   (necesita node, python3 y playwright con chromium)
cd "$(dirname "$0")" || exit 1
node -e "const s=require('fs').readFileSync('../public/index.html','utf8');for(const x of s.matchAll(/<script>([\\s\\S]*?)<\\/script>/g)){try{new Function(x[1])}catch(e){console.log('✗ SINTAXIS: '+e.message);process.exit(1)}}" || exit 1
mkdir -p node_modules/@vercel/blob /tmp/t && cp blob-falso/* node_modules/@vercel/blob/ && rm -rf api && cp -r ../api api
[ -f /tmp/t/srv.pid ] && kill "$(cat /tmp/t/srv.pid)" 2>/dev/null; node "$PWD/server.js" >/dev/null 2>&1 & SRV=$!; echo $SRV > /tmp/t/srv.pid; sleep 1
LISTA="${@:-mz97 capas107 cp105 cue100 midi98 ui102 nav103 esc99 rueda104 cdj109 cam109 union111 arr110 sync96 tel112 todas113 audit114 estable114 simplify115 silencio116 guardado117 estabilidad118 paquete119 notas120 muestras121 tempo122 biblioteca128 tempo129 traer130}"
MAL=0
for t in $LISTA; do
  out=$(timeout 300 python3 $t.py 2>&1); 
  if echo "$out" | grep -qE "Traceback|ERR|errores \[[^]]|pageerror"; then echo "✗ $t"; echo "$out" | grep -E "Traceback|Error|ERR|errores" | head -3; MAL=$((MAL+1)); else echo "✓ $t"; fi
done
kill $SRV 2>/dev/null
echo; [ $MAL = 0 ] && echo "TODO BIEN ($(echo $LISTA | wc -w) pruebas)" || echo "$MAL CON FALLAS"
exit $MAL
