# Mezcla el audio de un capitulo exportado (audio.json de herramientas/exportar.mjs) y arma el MP4 con ffmpeg.
# Corre en chatterbox_container (tiene ffmpeg y numpy):
#   python3 exportar_mezcla.py <carpeta>      (carpeta con plan.json, audio.json, cuadros/ y sonidos/<ruta del backend>)
# Mezcla como Mezcla.js del editor: cada tramo suena desde `cuando`, toma `largo` ms del archivo a partir de `desde`,
# con el volumen en rampas lineales y el pan de StereoPannerNode (igual potencia). Sale video.mp4 (H.264 High + AAC).
import json, os, subprocess, sys
import numpy as np

d = sys.argv[1]
plan = json.load(open(os.path.join(d, "plan.json")))
au = json.load(open(os.path.join(d, "audio.json")))
SR = au["muestreo"]
total = int(round(plan["total"] / 1000 * SR))
mezcla = np.zeros((total, 2), dtype=np.float32)

def decodificar(ruta):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", ruta, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2)

archivos = {}
for s in au["sonidos"]:
    archivos[s["id"]] = decodificar(os.path.join(d, "sonidos", s["ruta"].lstrip("/")))

for tr in au["tramos"]:
    x = archivos.get(tr["sonido"])
    if x is None: continue
    a0 = int(round(tr["desde"] / 1000 * SR)); n = int(round(tr["largo"] / 1000 * SR))
    pedazo = x[a0:a0 + n]
    n = len(pedazo)
    o = int(round(tr["cuando"] / 1000 * SR))
    if o < 0: pedazo = pedazo[-o:]; n = len(pedazo); o = 0
    n = min(n, total - o)
    if n <= 0: continue
    pedazo = pedazo[:n].copy()
    pts = tr["volumen"]
    tt = np.arange(n) / SR * 1000
    g = np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]).astype(np.float32)
    pedazo *= g[:, None]
    pan = tr.get("pan") or 0
    if pan:
        L, R = pedazo[:, 0].copy(), pedazo[:, 1].copy()
        if pan <= 0:
            xx = (pan + 1) * np.pi / 2
            pedazo[:, 0] = L + R * np.cos(xx); pedazo[:, 1] = R * np.sin(xx)
        else:
            xx = pan * np.pi / 2
            pedazo[:, 0] = L * np.cos(xx); pedazo[:, 1] = R + L * np.sin(xx)
    mezcla[o:o + n] += pedazo

pico = float(np.abs(mezcla).max()) if total else 0
np.clip(mezcla, -1, 1, out=mezcla)
wav = os.path.join(d, "mezcla.wav")
import wave
with wave.open(wav, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mezcla * 32767).astype("<i2").tobytes())
print(f"audio: {len(au['tramos'])} tramos, {plan['total'] / 1000:.1f} s, pico {pico:.2f}")

fps = plan["fps"]
dur = (plan["cuadros"][1] - plan["cuadros"][0]) / fps
inicio = plan["cuadros"][0] / fps
mp4 = os.path.join(d, "video.mp4")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(fps), "-i", os.path.join(d, "cuadros", "%06d.jpg"),
                "-ss", f"{inicio:.3f}", "-t", f"{dur:.3f}", "-i", wav,
                "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(fps),
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", f"{dur:.3f}", mp4], check=True)
print(f"video: {mp4} ({os.path.getsize(mp4) / 1e6:.1f} MB)")
