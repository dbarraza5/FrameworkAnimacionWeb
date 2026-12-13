// GIF con UNA paleta para todos los cuadros (la usan render.mjs y pruebas/render_memoria.mjs).
// Antes cada cuadro tenia su propia paleta de 256 colores: los degradados y las caras sombreadas
// cambiaban de tono de un cuadro a otro y se veian franjas que "parpadeaban". Ahora la paleta sale
// de una muestra de cuadros repartidos en todo el video y se aplica igual a todos.
//   escribirGif({n, w, h, fps, ctx, dibujar: async (i) => ...}) -> bytes del GIF
// dibujar(i) dibuja el cuadro i en ctx (se llama dos veces por cuadro muestreado: el motor es
// determinista con tiempo forzado).
import gifenc from "gifenc";

export async function escribirGif({n, w, h, fps, ctx, dibujar, muestras = 32}) {
    const {GIFEncoder, quantize, applyPalette} = gifenc;
    const paso = Math.max(1, Math.floor(n / muestras));
    const partes = [];
    let total = 0;
    for (let i = 0; i < n; i += paso) {
        await dibujar(i);
        const d = ctx.getImageData(0, 0, w, h).data;
        // 1 de cada 4 pixeles alcanza para elegir los colores
        const s = new Uint8ClampedArray(Math.ceil(d.length / 16) * 4);
        for (let p = 0, q = 0; p < d.length; p += 16, q += 4) { s[q] = d[p]; s[q + 1] = d[p + 1]; s[q + 2] = d[p + 2]; s[q + 3] = d[p + 3]; }
        partes.push(s);
        total += s.length;
    }
    const muestra = new Uint8ClampedArray(total);
    let o = 0;
    for (const s of partes) { muestra.set(s, o); o += s.length; }
    const paleta = quantize(muestra, 256);
    const gif = GIFEncoder();
    for (let i = 0; i < n; i++) {
        await dibujar(i);
        const d = ctx.getImageData(0, 0, w, h).data;
        // la paleta va en el primer cuadro como tabla global; los demas la usan
        gif.writeFrame(applyPalette(d, paleta), w, h, {...(i === 0 ? {palette: paleta} : {}), delay: Math.round(1000 / fps)});
    }
    gif.finish();
    return gif.bytes();
}
