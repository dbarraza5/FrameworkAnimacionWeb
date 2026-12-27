// Fase D de mejoras v2: guias de encuadre en el lienzo del editor (solo se ven en el editor;
// nunca se exportan ni se guardan en la escena).
//
//   - marco del video: lo que ve la camara (el "documento" del lienzo);
//   - si la escena es horizontal, un recorte 9:16 centrado (como quedaria en Shorts / TikTok / Reels);
//   - zona segura del cuadro vertical: escena.zona_segura o la de Formatos.js (6 % a los lados,
//     12 % arriba y 20 % abajo, donde las apps ponen botones, titulo y descripcion); afuera se tine;
//   - regla de tercios del marco.
import {zonaSeguraDefecto} from "../Autoria/Formatos";

// Geometria de las guias (coordenadas del mundo). doc: {x, y, ancho, alto}; zona: {arriba, abajo,
// izquierda, derecha} en fraccion del cuadro vertical, o null para la de por defecto.
export function guiasEncuadre(doc, zona = null) {
    if (!doc || !(doc.ancho > 0) || !(doc.alto > 0)) return null;
    const vertical = doc.alto > doc.ancho;
    // cuadro vertical: el marco mismo, o un recorte 9:16 a lo alto, centrado
    let v;
    if (vertical) v = {x: doc.x, y: doc.y, ancho: doc.ancho, alto: doc.alto};
    else {
        const ancho = Math.min(doc.ancho, doc.alto * 9 / 16);
        v = {x: doc.x + (doc.ancho - ancho) / 2, y: doc.y, ancho, alto: doc.alto};
    }
    const z = {...zonaSeguraDefecto([9, 16]), ...(vertical && zona ? zona : {})};
    const segura = {
        x: v.x + v.ancho * z.izquierda, y: v.y + v.alto * z.arriba,
        ancho: v.ancho * (1 - z.izquierda - z.derecha), alto: v.alto * (1 - z.arriba - z.abajo),
    };
    const tercios = [];
    for (const f of [1 / 3, 2 / 3]) {
        tercios.push([doc.x + doc.ancho * f, doc.y, doc.x + doc.ancho * f, doc.y + doc.alto]);
        tercios.push([doc.x, doc.y + doc.alto * f, doc.x + doc.ancho, doc.y + doc.alto * f]);
    }
    return {marco: {...doc}, recorte: vertical ? null : v, vertical: v, segura, zona: z, tercios};
}

// Dibuja las guias. dx, dy: desplazamiento del lienzo (como dibujarMascaraCamara); k: 1 / escala
// de la vista (para que lineas y letras tengan el mismo grosor en pantalla con cualquier zoom).
export function dibujarGuias(ctx, doc, dx = 0, dy = 0, k = 1, zona = null) {
    const g = guiasEncuadre(doc, zona);
    if (!g) return null;
    const R = (r) => [r.x + dx, r.y + dy, r.ancho, r.alto];
    ctx.save();
    // tercios
    ctx.lineWidth = k;
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.setLineDash([6 * k, 6 * k]);
    ctx.beginPath();
    for (const [x0, y0, x1, y1] of g.tercios) { ctx.moveTo(x0 + dx, y0 + dy); ctx.lineTo(x1 + dx, y1 + dy); }
    ctx.stroke();
    // franjas de la interfaz de las apps (dentro del cuadro vertical, fuera de la zona segura)
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.rect(...R(g.vertical));
    ctx.rect(...R(g.segura));
    ctx.fillStyle = "rgba(255,80,80,0.14)";
    ctx.fill("evenodd");
    // recorte 9:16 (escena horizontal)
    if (g.recorte) {
        ctx.lineWidth = 2 * k;
        ctx.strokeStyle = "rgba(79,163,255,0.9)";
        ctx.setLineDash([10 * k, 6 * k]);
        ctx.strokeRect(...R(g.recorte));
    }
    // zona segura
    ctx.lineWidth = 1.5 * k;
    ctx.strokeStyle = "rgba(255,120,120,0.9)";
    ctx.setLineDash([4 * k, 4 * k]);
    ctx.strokeRect(...R(g.segura));
    ctx.setLineDash([]);
    // etiquetas
    ctx.font = `${Math.round(12 * k * 10) / 10}px sans-serif`;
    ctx.textBaseline = "top";
    ctx.fillStyle = "rgba(255,170,170,0.95)";
    const m = 4 * k;
    ctx.fillText("zona segura", g.segura.x + dx + m, g.segura.y + dy + m);
    if (g.recorte) {
        ctx.fillStyle = "rgba(140,190,255,0.95)";
        ctx.fillText("9:16", g.recorte.x + dx + m, g.recorte.y + dy + m);
    }
    ctx.restore();
    return g;
}
