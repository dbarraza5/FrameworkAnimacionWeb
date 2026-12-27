// Fase D de mejoras v2: forma de onda del audio de la escena en la linea de tiempo del editor.
//
//   picosDe(buffer)       -> {paso_ms, picos: Float32Array}  pico (0..1) de cada tramo de 10 ms (todos los canales)
//   columnasOnda(clips, picosDe, t0_ms, ms_por_px, ancho)
//                         -> Float32Array(ancho)  amplitud de cada columna de pixeles (el clip mas fuerte)
//   marcadoresAudio(clips) -> [{t, sonido, fin}]  donde empieza cada clip (para su etiqueta)
//
// Los clips son los de GestionEvento.clipsAudio() ({sonido, t, fin, volumen, recorte, bucle, fundido});
// el recorte, el bucle y el fin se resuelven con tramos() de MotorAudio (lo mismo que suena).
import {tramos} from "./MotorAudio";

export const PASO_ONDA_MS = 10;
const cache = new WeakMap();

// buffer: AudioBuffer (o {sampleRate, numberOfChannels, getChannelData(i)})
export function picosDe(buffer, paso_ms = PASO_ONDA_MS) {
    if (!buffer) return null;
    const previo = cache.get(buffer);
    if (previo && previo.paso_ms === paso_ms) return previo;
    const n = Math.max(1, Math.round(buffer.sampleRate * paso_ms / 1000));
    const canales = [];
    for (let c = 0; c < buffer.numberOfChannels; c++) canales.push(buffer.getChannelData(c));
    const largo = canales.length ? canales[0].length : 0;
    const picos = new Float32Array(Math.ceil(largo / n));
    for (let i = 0; i < picos.length; i++) {
        let m = 0;
        const a = i * n, b = Math.min(largo, a + n);
        for (const d of canales) for (let j = a; j < b; j++) { const v = d[j] < 0 ? -d[j] : d[j]; if (v > m) m = v; }
        picos[i] = m > 1 ? 1 : m;
    }
    const r = {paso_ms, picos, dur_ms: largo / buffer.sampleRate * 1000};
    cache.set(buffer, r);
    return r;
}

// picosDe(id) -> {paso_ms, picos, dur_ms} | null (si el sonido aun no cargo, su clip no se dibuja)
export function columnasOnda(clips, picosDeSonido, t0_ms, ms_por_px, ancho) {
    const col = new Float32Array(Math.max(0, Math.floor(ancho)));
    const t1_ms = t0_ms + col.length * ms_por_px;
    for (const c of clips || []) {
        const p = picosDeSonido(c.sonido);
        if (!p || !p.picos.length) continue;
        const vol = c.volumen != null ? Math.max(0, c.volumen) : 1;
        for (const tr of tramos(c, p.dur_ms, t0_ms)) {
            if (tr.inicio >= t1_ms) continue;
            const px0 = Math.max(0, Math.floor((tr.inicio - t0_ms) / ms_por_px));
            const px1 = Math.min(col.length, Math.ceil((tr.inicio + tr.largo - t0_ms) / ms_por_px));
            for (let px = px0; px < px1; px++) {
                // tramo del archivo que cae en esta columna
                const a = tr.desde + (t0_ms + px * ms_por_px - tr.inicio);
                const b = a + ms_por_px;
                let m = 0;
                const i0 = Math.max(0, Math.floor(a / p.paso_ms)), i1 = Math.min(p.picos.length, Math.ceil(b / p.paso_ms));
                for (let i = i0; i < i1; i++) if (p.picos[i] > m) m = p.picos[i];
                const v = Math.min(1, m * vol);
                if (v > col[px]) col[px] = v;
            }
        }
    }
    return col;
}

export function marcadoresAudio(clips) {
    return (clips || []).map((c) => ({t: c.t, sonido: c.sonido, fin: c.fin})).sort((a, b) => a.t - b.t);
}
