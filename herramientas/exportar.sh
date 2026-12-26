#!/usr/bin/env bash
# Exporta un capitulo a MP4 sin navegador, todo dentro de Docker (correr desde Git Bash en la maquina):
#   bash herramientas/exportar.sh <id del proyecto> "<capitulo>" <archivo.mp4 en la maquina> [opciones de exportar.mjs]
# 1) frontend_container: cuadros JPG en paralelo + plan del audio (exportar.mjs)
# 2) los cuadros (frontend) y los sonidos (backend) pasan a chatterbox_container
# 3) chatterbox: mezcla el audio y codifica el MP4 (exportar_mezcla.py, ffmpeg); se copia a la maquina
# Al final borra las carpetas temporales y apaga chatterbox si estaba apagado.
set -euo pipefail
export MSYS_NO_PATHCONV=1
PROY="$1"; CAP="$2"; DESTINO="$3"; shift 3
AQUI="$(cd "$(dirname "$0")" && pwd)"
TMP=/tmp/exportar/actual

docker exec -w /home/app frontend_container node herramientas/exportar.mjs --proyecto "$PROY" --capitulo "$CAP" --salida "$TMP" "$@"

ENCENDIDO=$(docker inspect -f '{{.State.Running}}' chatterbox_container)
[ "$ENCENDIDO" = "true" ] || docker start chatterbox_container >/dev/null
docker exec chatterbox_container sh -c "rm -rf $TMP && mkdir -p $TMP/sonidos"
echo "pasando cuadros y sonidos a chatterbox..."
docker exec frontend_container tar -C "$TMP" -cf - plan.json audio.json cuadros | docker exec -i chatterbox_container tar -C "$TMP" -xf -
RUTAS=$(docker exec frontend_container node -e "const a=require('$TMP/audio.json'); console.log(a.sonidos.map(s=>s.ruta).join(' '))")
[ -z "$RUTAS" ] || docker exec backend_container tar -cf - $RUTAS 2>/dev/null | docker exec -i chatterbox_container tar -C "$TMP/sonidos" -xf -
docker exec -i chatterbox_container sh -c "cat > $TMP/mezcla.py" < "$AQUI/exportar_mezcla.py"
docker exec chatterbox_container python3 "$TMP/mezcla.py" "$TMP"
docker cp "chatterbox_container:$TMP/video.mp4" "$DESTINO"
docker exec chatterbox_container rm -rf "$TMP"
docker exec frontend_container rm -rf "$TMP"
[ "$ENCENDIDO" = "true" ] || docker stop chatterbox_container >/dev/null
echo "MP4: $DESTINO"
