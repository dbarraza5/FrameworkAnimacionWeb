// 3D proyectado, fase 2 (documento/planeacion_3d.md): un objeto girado en X o Y ya no se
// proyecta con una transformacion afin (la perspectiva lo vuelve un trapecio). Este contexto
// se hace pasar por el CanvasRenderingContext2D que usa el dibujo de siempre
// (ImprimirAnimacion): recibe las mismas llamadas, pasa cada punto por `mapear` y dibuja en
// el contexto real. Arcos, curvas y rectangulos se convierten en poligonos antes de mapear.
//
// mapear(x, y) -> {x, y} | null: de las coordenadas que usa el dibujo (con el paneo) a las del
// contexto real (sin la cadena del objeto: el llamador no la aplica al canvas). `escala`:
// cuanto se agranda el objeto en su ancla (para el grosor de las lineas y los radios).

const PROPIEDADES = ["fillStyle", "strokeStyle", "globalAlpha", "globalCompositeOperation", "shadowColor", "shadowBlur",
    "shadowOffsetX", "shadowOffsetY", "lineJoin", "lineCap", "miterLimit", "font", "textAlign", "textBaseline", "filter",
    "imageSmoothingEnabled", "lineDashOffset"];
const DIRECTOS = ["save", "restore", "fill", "stroke", "clip", "beginPath", "closePath", "setLineDash", "getLineDash",
    "getTransform", "setTransform", "resetTransform", "transform", "translate", "rotate", "scale", "drawImage",
    "getImageData", "putImageData", "measureText", "fillText", "strokeText", "createPattern", "isPointInPath"];

export class ContextoProyectado {
    constructor(ctx, mapear, escala = 1) {
        this.ctx = ctx;
        this.mapear = mapear;
        this.escala = Number.isFinite(escala) && escala > 0 ? escala : 1;
        this._ultimo = null;          // ultimo punto del trazo (sin mapear), para las curvas
        this._inicio = null;
        this._ancho = ctx.lineWidth / this.escala;
    }

    get canvas() { return this.ctx.canvas; }
    get lineWidth() { return this._ancho; }
    set lineWidth(v) { this._ancho = v; if (v > 0) this.ctx.lineWidth = v * this.escala; }

    _p(x, y) { return this.mapear(x, y); }

    moveTo(x, y) {
        const q = this._p(x, y);
        if (q) this.ctx.moveTo(q.x, q.y);
        this._ultimo = this._inicio = {x, y};
    }
    lineTo(x, y) {
        const q = this._p(x, y);
        if (q) this.ctx.lineTo(q.x, q.y);
        this._ultimo = {x, y};
    }
    closePath() { this.ctx.closePath(); this._ultimo = this._inicio; }
    beginPath() { this.ctx.beginPath(); this._ultimo = this._inicio = null; }

    // cantidad de tramos para una curva de largo L (en el dibujo, ya agrandado)
    _tramos(L) { return Math.max(8, Math.min(160, Math.ceil(L * this.escala / 6))); }

    _polilinea(pts, unir) {
        pts.forEach(([x, y], i) => ((i === 0 && !unir) ? this.moveTo(x, y) : this.lineTo(x, y)));
    }

    arc(cx, cy, r, a0, a1, antihorario = false) { this.ellipse(cx, cy, r, r, 0, a0, a1, antihorario); }

    ellipse(cx, cy, rx, ry, giro, a0, a1, antihorario = false) {
        let barrido = a1 - a0;
        if (!antihorario && barrido < 0) barrido = barrido % (2 * Math.PI) + 2 * Math.PI;
        if (antihorario && barrido > 0) barrido = barrido % (2 * Math.PI) - 2 * Math.PI;
        if (Math.abs(a1 - a0) >= 2 * Math.PI) barrido = antihorario ? -2 * Math.PI : 2 * Math.PI;
        const n = this._tramos(Math.abs(barrido) * Math.max(rx, ry));
        const cg = Math.cos(giro || 0), sg = Math.sin(giro || 0), pts = [];
        for (let i = 0; i <= n; i++) {
            const a = a0 + barrido * i / n, ex = rx * Math.cos(a), ey = ry * Math.sin(a);
            pts.push([cx + ex * cg - ey * sg, cy + ex * sg + ey * cg]);
        }
        this._polilinea(pts, this._ultimo !== null);
    }

    quadraticCurveTo(cpx, cpy, x, y) {
        const a = this._ultimo || {x: cpx, y: cpy}, n = this._tramos(Math.hypot(x - a.x, y - a.y) + Math.hypot(cpx - a.x, cpy - a.y)), pts = [];
        for (let i = 1; i <= n; i++) {
            const t = i / n, u = 1 - t;
            pts.push([u * u * a.x + 2 * u * t * cpx + t * t * x, u * u * a.y + 2 * u * t * cpy + t * t * y]);
        }
        this._polilinea(pts, true);
    }

    bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
        const a = this._ultimo || {x: c1x, y: c1y};
        const n = this._tramos(Math.hypot(c1x - a.x, c1y - a.y) + Math.hypot(c2x - c1x, c2y - c1y) + Math.hypot(x - c2x, y - c2y)), pts = [];
        for (let i = 1; i <= n; i++) {
            const t = i / n, u = 1 - t;
            pts.push([u * u * u * a.x + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * x,
                u * u * u * a.y + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y]);
        }
        this._polilinea(pts, true);
    }

    rect(x, y, w, h) {
        this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath();
    }
    fillRect(x, y, w, h) { this.ctx.beginPath(); this.rect(x, y, w, h); this.ctx.fill(); }
    strokeRect(x, y, w, h) { this.ctx.beginPath(); this.rect(x, y, w, h); this.ctx.stroke(); }
    clearRect(x, y, w, h) {
        this.ctx.save(); this.ctx.globalCompositeOperation = "destination-out"; this.fillRect(x, y, w, h); this.ctx.restore();
    }

    // degradados: los extremos se mapean; el radio, con la escala local en el centro
    _radio(cx, cy, r) {
        const a = this._p(cx, cy), b = this._p(cx + r, cy), c = this._p(cx, cy + r);
        if (!a || !b || !c) return r * this.escala;
        return (Math.hypot(b.x - a.x, b.y - a.y) + Math.hypot(c.x - a.x, c.y - a.y)) / 2;
    }
    createLinearGradient(x0, y0, x1, y1) {
        const a = this._p(x0, y0) || {x: x0, y: y0}, b = this._p(x1, y1) || {x: x1, y: y1};
        return this.ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    }
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
        const a = this._p(x0, y0) || {x: x0, y: y0}, b = this._p(x1, y1) || {x: x1, y: y1};
        return this.ctx.createRadialGradient(a.x, a.y, this._radio(x0, y0, r0), b.x, b.y, this._radio(x1, y1, r1));
    }
}

for (const k of PROPIEDADES) {
    Object.defineProperty(ContextoProyectado.prototype, k, {
        get() { return this.ctx[k]; },
        set(v) { this.ctx[k] = v; },
    });
}
for (const k of DIRECTOS) {
    if (!ContextoProyectado.prototype[k]) ContextoProyectado.prototype[k] = function (...a) { return this.ctx[k](...a); };
}
