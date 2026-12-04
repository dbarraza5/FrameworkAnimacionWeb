// MP4 (H.264) en el navegador, cuadro a cuadro (Fase A7): WebCodecs (el codificador de
// video del propio navegador) + mp4-muxer (empaqueta los cuadros en el archivo .mp4).
//   const v = await Mp4.crear(w, h, fps);  for (...) await v.cuadro(canvas);  const blob = await v.terminar();
// Con sonido: Mp4.crear(w, h, fps, {audio: {canales, muestreo}}) y antes de terminar,
// await v.audio(audioBuffer)  (la mezcla de Clases/Sonido/Mezcla.js).
/* global VideoEncoder, VideoFrame, AudioEncoder, AudioData */
import {Muxer, ArrayBufferTarget} from "mp4-muxer";

// H.264 pide ancho y alto pares
export const par = (n) => Math.max(2, Math.floor(n / 2) * 2);

export const mp4Disponible = () => typeof window !== "undefined" && "VideoEncoder" in window && "VideoFrame" in window;
// por que no se puede exportar MP4 (para mostrarlo junto al boton bloqueado), o "" si se puede. Los navegadores solo
// dan WebCodecs en contextos seguros: https o localhost (abrir la pagina por la IP de la maquina lo desactiva)
export const motivoSinMp4 = () => {
    if (mp4Disponible()) return "";
    if (typeof window !== "undefined" && window.isSecureContext === false)
        return `El navegador solo permite crear video en una dirección segura. Abre la página desde http://localhost:${window.location.port || "3000"} (o con https), no desde ${window.location.hostname}.`;
    return "Este navegador no puede crear MP4 (le falta WebCodecs). Usa Chrome o Edge actualizados.";
};

// Perfiles en orden de preferencia: High, Main y al final Baseline (cada uno con nivel 4.0 y 5.1, para 1080p).
// Antes se probaba primero Baseline 3.1: en algunos navegadores (sin codificador por hardware) salia un H.264
// Baseline con parametros raros que el reproductor de Windows, Instagram y TikTok rechazan.
const CODECS = ["avc1.640028", "avc1.640033", "avc1.4d0028", "avc1.4d0033", "avc1.42e028", "avc1.42001f"];
const PERFIL = {"64": "High", "4d": "Main", "42": "Baseline"};
// El MP4 "estandar" (lo abren Windows, Instagram, TikTok, WhatsApp) es H.264 + AAC. Si el navegador no tiene
// codificador AAC (p. ej. Opera, o Chrome/Edge sin los codecs de Windows) el audio sale en Opus: VLC lo abre, pero
// esas apps no. avisoFormato(video) explica que hacer.
export const avisoFormato = (video) => {
    const f = video && video.formato;
    if (!f || f.compatible) return "";
    return f.audio === "opus"
        ? "Ojo: este navegador no codifica audio AAC y el sonido salió en Opus. VLC lo abre, pero el reproductor de Windows, Instagram y TikTok no. Exporta desde Chrome o Edge actualizados, o convierte el archivo a H.264 + AAC."
        : `Ojo: el video salió en H.264 ${f.perfil}; algunas apps podrían no abrirlo. Prueba exportar desde Chrome o Edge actualizados.`;
};

export class Mp4 {
    static async crear(w, h, fps, {bitrate, audio} = {}) {
        if (!mp4Disponible()) throw new Error("este navegador no puede codificar video (falta WebCodecs); usa Chrome o Edge");
        if (w % 2 || h % 2) throw new Error("ancho y alto deben ser pares");
        const tasa = bitrate || Math.round(w * h * fps * 0.15);     // ~2,5 Mbit/s a 640x360x30
        // primero con el codificador de la tarjeta de video (sale un H.264 mas estandar); si no hay, el que tenga el navegador
        let config = null;
        for (const hardwareAcceleration of ["prefer-hardware", "no-preference"]) {
            for (const codec of CODECS) {
                const c = {codec, width: w, height: h, bitrate: tasa, framerate: fps, hardwareAcceleration, avc: {format: "avc"}};
                const s = await VideoEncoder.isConfigSupported(c).catch(() => null);
                if (s && s.supported) { config = c; break; }
            }
            if (config) break;
        }
        if (!config) throw new Error(`el navegador no codifica H.264 a ${w}×${h}`);
        let config_audio = null;
        if (audio && "AudioEncoder" in window) {
            for (const [codec, contenedor] of [["mp4a.40.2", "aac"], ["opus", "opus"]]) {
                const c = {codec, sampleRate: audio.muestreo, numberOfChannels: audio.canales, bitrate: 128000};
                const s = await AudioEncoder.isConfigSupported(c).catch(() => null);
                if (s && s.supported) { config_audio = {...c, contenedor}; break; }
            }
            if (!config_audio) throw new Error("el navegador no codifica audio (AAC ni Opus); exporta sin sonido");
        }
        const video = new Mp4(w, h, fps, config, config_audio);
        const perfil = PERFIL[config.codec.slice(5, 7)] || config.codec;
        video.formato = {video: config.codec, perfil, hardware: config.hardwareAcceleration === "prefer-hardware", audio: config_audio ? config_audio.contenedor : null,
            compatible: perfil !== "Baseline" && (!config_audio || config_audio.contenedor === "aac")};
        return video;
    }

    constructor(w, h, fps, config, config_audio = null) {
        this.fps = fps;
        this.n = 0;
        this.error = null;
        this.config_audio = config_audio;
        this.muxer = new Muxer({target: new ArrayBufferTarget(), video: {codec: "avc", width: w, height: h, frameRate: fps},
            ...(config_audio ? {audio: {codec: config_audio.contenedor, numberOfChannels: config_audio.numberOfChannels, sampleRate: config_audio.sampleRate}} : {}),
            fastStart: "in-memory"});
        this.enc = new VideoEncoder({
            output: (chunk, meta) => this.muxer.addVideoChunk(chunk, meta),
            error: (e) => { this.error = e; },
        });
        this.enc.configure(config);
    }

    // agrega el contenido actual del canvas como el siguiente cuadro
    async cuadro(canvas) {
        if (this.error) throw this.error;
        const dur = 1e6 / this.fps;
        const frame = new VideoFrame(canvas, {timestamp: Math.round(this.n * dur), duration: Math.round(dur)});
        this.enc.encode(frame, {keyFrame: this.n % (this.fps * 2) === 0});       // un cuadro clave cada 2 s
        frame.close();
        this.n++;
        // no acumular demasiados cuadros sin codificar (memoria)
        while (this.enc.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 5));
    }

    // Pista de audio completa (AudioBuffer con la mezcla desde el primer cuadro)
    async audio(buf) {
        if (!this.config_audio) throw new Error("el video se creo sin audio");
        const {sampleRate, numberOfChannels, codec, bitrate} = this.config_audio;
        const enc = new AudioEncoder({output: (chunk, meta) => this.muxer.addAudioChunk(chunk, meta), error: (e) => { this.error = e; }});
        enc.configure({codec, sampleRate, numberOfChannels, bitrate});
        const N = 4096, canales = [...Array(numberOfChannels)].map((_, k) => buf.getChannelData(Math.min(k, buf.numberOfChannels - 1)));
        for (let i = 0; i < buf.length; i += N) {
            const n = Math.min(N, buf.length - i);
            const data = new Float32Array(n * numberOfChannels);
            canales.forEach((c, k) => data.set(c.subarray(i, i + n), k * n));
            const ad = new AudioData({format: "f32-planar", sampleRate, numberOfFrames: n, numberOfChannels,
                timestamp: Math.round(i / sampleRate * 1e6), data});
            enc.encode(ad);
            ad.close();
            while (enc.encodeQueueSize > 16) await new Promise((r) => setTimeout(r, 5));
        }
        await enc.flush();
        enc.close();
        if (this.error) throw this.error;
    }

    async terminar() {
        await this.enc.flush();
        if (this.error) throw this.error;
        this.enc.close();
        this.muxer.finalize();
        return new Blob([this.muxer.target.buffer], {type: "video/mp4"});
    }

    cancelar() {
        try { this.enc.close(); } catch (e) { /* ya cerrado */ }
    }
}
