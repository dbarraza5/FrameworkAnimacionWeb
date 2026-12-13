# Planeación: exportar el video en el servidor

## El problema

Hoy el MP4 se arma **en el navegador** con WebCodecs, y el resultado depende del navegador y de la tarjeta de video:

- **Opera** no tiene codificador AAC, así que el audio sale en Opus.
- **Sin codificador por hardware,** el video sale en H.264 Baseline con parámetros raros.

Ese archivo lo abre VLC, pero no lo aceptan el reproductor de Windows, Instagram ni TikTok. Pasó con Dahmer y con Tarra y Bella. El arreglo del 2026-11-28 en `Mp4.js` (preferir High y avisar cuando sale Opus) solo lo mitiga.

## La idea

El servidor arma **todo** el video: dibuja los cuadros, mezcla el sonido y codifica con ffmpeg en **H.264 High + AAC**, siempre igual.

El navegador solo pide el video, muestra el avance y descarga el archivo terminado. **No se sube nada:** el único viaje es la descarga final, la misma que hoy.

## Por qué es viable

- **El motor ya dibuja en Node.** `herramientas/lib/motor.mjs` carga las clases del editor (`src/Clases`) y `render_memoria.mjs` dibuja escenas con `canvas` (node-canvas). Es lo que se usa para revisar cada escena.
- **ffmpeg ya se usa** para convertir audio y video, en `chatterbox_container`, que es opcional.

## Arquitectura propuesta

```
navegador ──POST /api/exportaciones {capitulo | escena, ancho, fps, sonido}──▶ backend (auth, crea el trabajo)
navegador ◀── GET /api/exportaciones/:id (avance %, estado) ──── backend ◀── avance ── servicio de render
navegador ◀── GET /api/exportaciones/:id/archivo (MP4 final) ─── backend ◀── archivo ─┘
```

- **Servicio de render:** un contenedor nuevo, `render_container`, con Node, node-canvas y ffmpeg. Usa el mismo código del motor, porque monta el volumen del frontend: no hay una segunda copia del motor que mantener.
  - Lee la escena o el capítulo desde la base, con los mismos datos que usa el editor.
  - Dibuja cada cuadro y lo pasa por una tubería a ffmpeg, sin guardar imágenes en disco.
  - Mezcla el sonido en Node, con las mismas reglas que `Mezcla.js`/`MotorAudio.js` (tramos, envolventes, fundidos, bucles, recortes y pan), y lo pasa a ffmpeg como WAV.
  - Guarda el MP4 en una carpeta de trabajos y lo borra después de un tiempo (por ejemplo, 24 h).
- **Backend:** crea el trabajo, comprueba el usuario y los permisos igual que hoy, informa el avance y entrega el archivo.
- **Editor:** los botones "Exportar MP4" de la escena y del capítulo crean el trabajo, muestran el avance (con la estimación de tiempo que ya existe) y descargan el resultado. La exportación del navegador queda **como respaldo** cuando el servicio no está disponible, y el aviso del formato se mantiene.

## Riesgos a revisar

1. **Textos:** node-canvas dibuja las fuentes con otra librería (Pango/Cairo). El cuadro del narrador y los títulos pueden verse algo distintos que en el navegador. Hay que instalar en el contenedor las mismas fuentes y comparar cuadro a cuadro.
2. **Mezcla de audio:** hoy usa `OfflineAudioContext`, que existe en el navegador y no en Node. Hay que llevar la mezcla a Node con un resultado igual: comparar con la exportación del navegador.
3. **Decodificar sonidos:** los sonidos del proyecto están en WAV, pero puede haber MP3 u otros formatos. En ese caso los decodifica ffmpeg.
4. **Velocidad:** node-canvas dibuja con el procesador. Hay que medir cuánto tarda un minuto de video a 1080×1920 y 30 fps. Si es lento, se pueden dibujar varios cuadros en paralelo.
5. **Descargas:** el contenedor necesita ffmpeg, fuentes y las librerías de node-canvas desde los repositorios de Debian, unos 150 a 250 MB. **Se pide permiso antes.**
6. **Docker:** `docker-compose build` vuelve a clonar los repositorios. El contenedor nuevo se agrega sin reconstruir los que ya existen.

## Fases

Una fase a la vez; el usuario revisa cada una antes de seguir.

| Fase | Qué | Cómo se prueba |
|---|---|---|
| S1 | **Prueba de concepto en el contenedor del frontend:** un script `herramientas/exportar_servidor.mjs` que arma el MP4 de una escena o un capítulo desde la base, con los cuadros por tubería a ffmpeg y la mezcla de audio en Node. Se mide la velocidad y se compara con la exportación del navegador (textos, sonido y duración). | Exportar "Tarra y Bella" completo; abrirlo en el reproductor de Windows; revisar con ffprobe que sea H.264 High + AAC. |
| S2 | **Contenedor `render_container`** con Node, node-canvas, ffmpeg y las fuentes. Se agrega a `docker-compose.yml` sin tocar los otros servicios. Tiene una cola simple de trabajos (uno a la vez), avance y limpieza de archivos viejos. | Crear un trabajo a mano y descargar el MP4. |
| S3 | **Backend:** los endpoints `/api/exportaciones` (crear, avance, archivo y cancelar), con la misma autenticación que el resto. | Pruebas con Postman o curl. |
| S4 | **Editor:** los botones Exportar MP4 de la escena y del capítulo usan el servidor, con barra de avance, cancelar y la exportación del navegador como respaldo. | Exportar desde Opera y desde Chrome: los dos archivos deben ser iguales y abrirse en Windows e Instagram. |
| S5 | **Documentación:** la guía, CONTEXTO.md, las lecciones y el CLAUDE.md del frontend y del compose. | Revisión del usuario. |

## Pendiente de decidir

- **Dónde vive el código del servicio:** se propone el repositorio del frontend (`herramientas/servidor_render/`), junto al motor que usa, con el Dockerfile en el compose.
- **Resolución y calidad por defecto:** se propone 1080×1920 a 30 fps, con CRF 19 en el perfil High.
