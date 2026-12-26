// 3D proyectado, Fase 1A (documento/planeacion_mejoras_motor.md): rasterizador por software
// con Z-buffer (profundidad por pixel, 1/rz lineal en pantalla).
//
// Puro JS, sin DOM ni WebGL: funciona identico en navegador, node-canvas (Docker) y MP4.
// Se activa solo con `escena.tres_d.zbuffer: true`; sin eso, el motor usa el pintor de siempre.
//
// Soporta:
//   - triangulos y poligonos (incluso concavos, por recorte de orejas) con 1/z exacto por pixel;
//   - opacos (escriben zbuf) y semitransparentes / mezcla suma / pantalla (leen zbuf);
//   - composicion de capas 2D (cartones, sombras 3D) contra zbuf dentro de su caja ajustada;
//   - particulas circulares 3D probadas pixel a pixel contra zbuf.

import {leerColor} from "../EditorEvento/Claves";

// Triangulacion por recorte de orejas (sirve para convexos y concavos como extruir)
function area2(pts) {
    let a = 0;
    for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        a += p.x * q.y - q.x * p.y;
    }
    return a;
}
function enTri(px, py, a, b, c) {
    const d1 = (px - b.x) * (a.y - b.y) - (a.x - b.x) * (py - b.y);
    const d2 = (px - c.x) * (b.y - c.y) - (b.x - c.x) * (py - c.y);
    const d3 = (px - a.x) * (c.y - a.y) - (c.x - a.x) * (py - a.y);
    const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
}
export function triangular(pts) {
    const n = pts.length;
    if (n < 3) return [];
    if (n === 3) return [[0, 1, 2]];
    if (n === 4) return [[0, 1, 2], [0, 2, 3]];
    const idx = Array.from({length: n}, (_, i) => i);
    const ccw = area2(pts) > 0;
    const tris = [];
    let guardia = n * n + 4;
    while (idx.length > 3 && guardia-- > 0) {
        let corto = false;
        for (let i = 0; i < idx.length; i++) {
            const ia = idx[(i + idx.length - 1) % idx.length], ib = idx[i], ic = idx[(i + 1) % idx.length];
            const a = pts[ia], b = pts[ib], c = pts[ic];
            const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
            if (ccw ? cross <= 1e-6 : cross >= -1e-6) continue;
            let adentro = false;
            for (let j = 0; j < idx.length; j++) {
                const k = idx[j];
                if (k === ia || k === ib || k === ic) continue;
                if (enTri(pts[k].x, pts[k].y, a, b, c)) { adentro = true; break; }
            }
            if (adentro) continue;
            tris.push([ia, ib, ic]);
            idx.splice(i, 1);
            corto = true;
            break;
        }
        if (!corto) break;
    }
    if (idx.length === 3) tris.push([idx[0], idx[1], idx[2]]);
    else if (idx.length > 3) for (let i = 1; i < idx.length - 1; i++) tris.push([idx[0], idx[i], idx[i + 1]]);
    return tris;
}

function mezclarPixel(rgba, o, sr, sg, sb, sa, modo) {
    if (sa <= 0) return;
    if (modo === "lighter") {
        const a = sa / 255;
        rgba[o] = Math.min(255, Math.round(rgba[o] + sr * a));
        rgba[o + 1] = Math.min(255, Math.round(rgba[o + 1] + sg * a));
        rgba[o + 2] = Math.min(255, Math.round(rgba[o + 2] + sb * a));
        rgba[o + 3] = Math.min(255, rgba[o + 3] + sa);
        return;
    }
    if (modo === "screen") {
        const a = sa / 255;
        const scr = (d, s) => 255 - ((255 - d) * (255 - s)) / 255;
        rgba[o] = Math.round(rgba[o] + (scr(rgba[o], sr) - rgba[o]) * a);
        rgba[o + 1] = Math.round(rgba[o + 1] + (scr(rgba[o + 1], sg) - rgba[o + 1]) * a);
        rgba[o + 2] = Math.round(rgba[o + 2] + (scr(rgba[o + 2], sb) - rgba[o + 2]) * a);
        rgba[o + 3] = Math.min(255, rgba[o + 3] + sa);
        return;
    }
    if (modo === "multiply") {
        const a = sa / 255;
        rgba[o] = Math.round(rgba[o] * (1 - a) + (rgba[o] * sr / 255) * a);
        rgba[o + 1] = Math.round(rgba[o + 1] * (1 - a) + (rgba[o + 1] * sg / 255) * a);
        rgba[o + 2] = Math.round(rgba[o + 2] * (1 - a) + (rgba[o + 2] * sb / 255) * a);
        rgba[o + 3] = Math.min(255, rgba[o + 3] + sa);
        return;
    }
    if (modo === "overlay") {
        const a = sa / 255;
        const ov = (d, s) => (d < 128 ? (2 * d * s) / 255 : 255 - (2 * (255 - d) * (255 - s)) / 255);
        rgba[o] = Math.round(rgba[o] + (ov(rgba[o], sr) - rgba[o]) * a);
        rgba[o + 1] = Math.round(rgba[o + 1] + (ov(rgba[o + 1], sg) - rgba[o + 1]) * a);
        rgba[o + 2] = Math.round(rgba[o + 2] + (ov(rgba[o + 2], sb) - rgba[o + 2]) * a);
        rgba[o + 3] = Math.min(255, rgba[o + 3] + sa);
        return;
    }
    if (modo === "lighten") {
        const a = sa / 255;
        rgba[o] = Math.round(rgba[o] + (Math.max(rgba[o], sr) - rgba[o]) * a);
        rgba[o + 1] = Math.round(rgba[o + 1] + (Math.max(rgba[o + 1], sg) - rgba[o + 1]) * a);
        rgba[o + 2] = Math.round(rgba[o + 2] + (Math.max(rgba[o + 2], sb) - rgba[o + 2]) * a);
        rgba[o + 3] = Math.min(255, rgba[o + 3] + sa);
        return;
    }
    if (modo === "darken") {
        const a = sa / 255;
        rgba[o] = Math.round(rgba[o] + (Math.min(rgba[o], sr) - rgba[o]) * a);
        rgba[o + 1] = Math.round(rgba[o + 1] + (Math.min(rgba[o + 1], sg) - rgba[o + 1]) * a);
        rgba[o + 2] = Math.round(rgba[o + 2] + (Math.min(rgba[o + 2], sb) - rgba[o + 2]) * a);
        rgba[o + 3] = Math.min(255, rgba[o + 3] + sa);
        return;
    }
    if (sa >= 255) {
        rgba[o] = sr; rgba[o + 1] = sg; rgba[o + 2] = sb; rgba[o + 3] = 255;
        return;
    }
    const a = sa / 255, ia = 1 - a;
    rgba[o] = Math.round(sr * a + rgba[o] * ia);
    rgba[o + 1] = Math.round(sg * a + rgba[o + 1] * ia);
    rgba[o + 2] = Math.round(sb * a + rgba[o + 2] * ia);
    rgba[o + 3] = Math.min(255, Math.round(sa + rgba[o + 3] * ia));
}

export class Rasterizador3d {
    constructor(ctx, niebla = null) {
        const c = ctx.canvas;
        this.ctx = ctx;
        this.w = c.width;
        this.h = c.height;
        this.niebla = niebla || null;
        const m = ctx.getTransform();
        this.m = {a: m.a, b: m.b, c: m.c, d: m.d, e: m.e, f: m.f};
        const det = m.a * m.d - m.b * m.c || 1;
        this.invM = {
            a: m.d / det, b: -m.b / det, c: -m.c / det, d: m.a / det,
            e: (m.c * m.f - m.d * m.e) / det, f: (m.b * m.e - m.a * m.f) / det,
        };
        this.img = ctx.getImageData(0, 0, this.w, this.h);
        this.rgba = this.img.data;
        this.zbuf = new Float32Array(this.w * this.h);   // 1/rz (0 = infinito, mayor = mas cerca)
    }

    aPixel(x, y) {
        const m = this.m;
        return {x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f};
    }

    aMundo(px, py) {
        const im = this.invM;
        return {x: im.a * px + im.c * py + im.e, y: im.b * px + im.d * py + im.f};
    }

    // Dibuja un poligono 3D (pts en el plano z = 0, invZs = 1/rz de cada vertice).
    dibujarPoligono(pts, invZs, colorCss, alfa = 1, modo = null, escribirZ = true, ox = 0, oy = 0, sinNiebla = false) {
        if (pts.length < 3 || alfa <= 0.001) return;
        const c = leerColor(colorCss);
        if (!c) return;
        const sa = Math.max(0, Math.min(255, Math.round(c[3] * alfa * 255)));
        if (sa <= 0) return;
        const sr = c[0], sg = c[1], sb = c[2];
        const opaco = sa >= 255 && !modo;
        const ps = pts.map((p) => this.aPixel(p.x + ox, p.y + oy));
        const W = this.w, H = this.h;
        // frustum culling rapido de todo el poligono
        let minX = W, minY = H, maxX = -1, maxY = -1;
        for (const p of ps) {
            if (p.x < minX) minX = p.x;
            if (p.x > maxX) maxX = p.x;
            if (p.y < minY) minY = p.y;
            if (p.y > maxY) maxY = p.y;
        }
        if (maxX < 0 || minX >= W || maxY < 0 || minY >= H) return;

        const rgba = this.rgba, zbuf = this.zbuf;
        const niebla = (!sinNiebla && modo !== "lighter" && modo !== "screen") ? this.niebla : null;
        for (const [i0, i1, i2] of triangular(ps)) {
            let a = ps[i0], b = ps[i1], d = ps[i2];
            let za = invZs[i0], zb = invZs[i1], zd = invZs[i2];
            let area = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
            if (Math.abs(area) < 1e-4) continue;
            if (area < 0) { const t = b; b = d; d = t; const zt = zb; zb = zd; zd = zt; area = -area; }
            const invArea = 1 / area;
            const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x, d.x)));
            const x1 = Math.min(W - 1, Math.ceil(Math.max(a.x, b.x, d.x)) - 1);
            const y0 = Math.max(0, Math.floor(Math.min(a.y, b.y, d.y)));
            const y1 = Math.min(H - 1, Math.ceil(Math.max(a.y, b.y, d.y)) - 1);
            if (x0 > x1 || y0 > y1) continue;

            // derivadas de las funciones de arista y de 1/z
            const e0dx = b.y - d.y, e0dy = d.x - b.x;
            const e1dx = d.y - a.y, e1dy = a.x - d.x;
            const e2dx = a.y - b.y, e2dy = b.x - a.x;

            const px0 = x0 + 0.5, py0 = y0 + 0.5;
            let row0 = (px0 - d.x) * (b.y - d.y) - (py0 - d.y) * (b.x - d.x);
            let row1 = (px0 - a.x) * (d.y - a.y) - (py0 - a.y) * (d.x - a.x);
            let row2 = (px0 - b.x) * (a.y - b.y) - (py0 - b.y) * (a.x - b.x);
            const cx = (a.x + b.x + d.x) / 3, cy = (a.y + b.y + d.y) / 3;
            const sgn = ((cx - d.x) * (b.y - d.y) - (cy - d.y) * (b.x - d.x)) >= 0 ? 1 : -1;
            const d0x = e0dx * sgn, d0y = e0dy * sgn;
            const d1x = e1dx * sgn, d1y = e1dy * sgn;
            const d2x = e2dx * sgn, d2y = e2dy * sgn;
            row0 *= sgn; row1 *= sgn; row2 *= sgn;
            // regla top-left (triangulo horario en pantalla: izquierda sube dx > 0, superior va a la derecha dx === 0 && dy > 0)
            // para opacos, minima holgura evita rendijas entre caras; para transparentes, top-left estricto evita doble mezcla
            const b0 = opaco ? -1e-5 : ((d0x > 0 || (d0x === 0 && d0y > 0)) ? 0 : 1e-9);
            const b1 = opaco ? -1e-5 : ((d1x > 0 || (d1x === 0 && d1y > 0)) ? 0 : 1e-9);
            const b2 = opaco ? -1e-5 : ((d2x > 0 || (d2x === 0 && d2y > 0)) ? 0 : 1e-9);

            for (let y = y0; y <= y1; y++) {
                let w0 = row0, w1 = row1, w2 = row2;
                let idx = y * W + x0;
                for (let x = x0; x <= x1; x++, idx++) {
                    if (w0 >= b0 && w1 >= b1 && w2 >= b2) {
                        const invZ = (w0 * za + w1 * zb + w2 * zd) * invArea;
                        if (invZ > 0 && invZ >= zbuf[idx] - 1e-9) {
                            let rr = sr, gg = sg, bb = sb;
                            if (niebla) {
                                const rz = 1 / invZ;
                                if (rz > niebla.desde) {
                                    const f = Math.min(1, (rz - niebla.desde) * niebla.invSpan) * niebla.densidad;
                                    rr = Math.round(rr + (niebla.r - rr) * f);
                                    gg = Math.round(gg + (niebla.g - gg) * f);
                                    bb = Math.round(bb + (niebla.b - bb) * f);
                                }
                            }
                            const o = idx * 4;
                            if (opaco) {
                                rgba[o] = rr; rgba[o + 1] = gg; rgba[o + 2] = bb; rgba[o + 3] = 255;
                                if (escribirZ) zbuf[idx] = invZ;
                            } else {
                                mezclarPixel(rgba, o, rr, gg, bb, sa, modo);
                                if (escribirZ && sa >= 250 && !modo) zbuf[idx] = invZ;
                            }
                        }
                    }
                    w0 += d0x; w1 += d1x; w2 += d2x;
                }
                row0 += d0y; row1 += d1y; row2 += d2y;
            }
        }
    }

    // Fase 1B: dibuja una arista de contorno cel 3D probada pixel a pixel contra zbuf (con ligero sesgo hacia la camara).
    dibujarLinea(p0, p1, invZ0, invZ1, colorCss, grosor = 1.5, alfa = 1, ox = 0, oy = 0, sinNiebla = false) {
        if (alfa <= 0.001 || invZ0 <= 0 || invZ1 <= 0) return;
        const c = leerColor(colorCss);
        if (!c) return;
        const sa = Math.max(0, Math.min(255, Math.round(c[3] * alfa * 255)));
        if (sa <= 0) return;
        const a = this.aPixel(p0.x + ox, p0.y + oy), b = this.aPixel(p1.x + ox, p1.y + oy);
        const W = this.w, H = this.h;
        const esc = Math.sqrt(Math.abs(this.m.a * this.m.d - this.m.b * this.m.c)) || 1;
        const rad = Math.max(0.5, grosor * 0.5 * esc);
        const rCeil = Math.ceil(rad), r2 = rad * rad;
        if (Math.max(a.x, b.x) + rCeil < 0 || Math.min(a.x, b.x) - rCeil >= W || Math.max(a.y, b.y) + rCeil < 0 || Math.min(a.y, b.y) - rCeil >= H) return;
        const dx = b.x - a.x, dy = b.y - a.y;
        const pasos = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
        const rgba = this.rgba, zbuf = this.zbuf;
        const niebla = !sinNiebla ? this.niebla : null;
        const sesgo = 1 + 2.5e-3;
        for (let s = 0; s <= pasos; s++) {
            const u = s / pasos;
            const cx = a.x + dx * u, cy = a.y + dy * u;
            const invZ = (invZ0 + (invZ1 - invZ0) * u) * sesgo;
            if (invZ <= 0) continue;
            let rr = c[0], gg = c[1], bb = c[2];
            if (niebla) {
                const rz = 1 / (invZ / sesgo);
                if (rz > niebla.desde) {
                    const f = Math.min(1, (rz - niebla.desde) * niebla.invSpan) * niebla.densidad;
                    rr = Math.round(rr + (niebla.r - rr) * f);
                    gg = Math.round(gg + (niebla.g - gg) * f);
                    bb = Math.round(bb + (niebla.b - bb) * f);
                }
            }
            const x0 = Math.max(0, Math.floor(cx - rad)), x1 = Math.min(W - 1, Math.ceil(cx + rad));
            const y0 = Math.max(0, Math.floor(cy - rad)), y1 = Math.min(H - 1, Math.ceil(cy + rad));
            for (let py = y0; py <= y1; py++) {
                const ddy = py + 0.5 - cy, ddy2 = ddy * ddy;
                let idx = py * W + x0;
                for (let px = x0; px <= x1; px++, idx++) {
                    const ddx = px + 0.5 - cx;
                    if (ddx * ddx + ddy2 > r2) continue;
                    if (invZ < zbuf[idx] - 1e-9) continue;
                    if (sa >= 255) {
                        const o = idx * 4;
                        rgba[o] = rr; rgba[o + 1] = gg; rgba[o + 2] = bb; rgba[o + 3] = 255;
                    } else {
                        mezclarPixel(rgba, idx * 4, rr, gg, bb, sa, null);
                    }
                }
            }
        }
    }

    // Dibuja un disco 3D (particula) probado pixel a pixel contra zbuf.
    dibujarCirculo(x, y, r, invZ, colorCss, alfa = 1, suave = false, modo = null, ox = 0, oy = 0, sinNiebla = false) {
        if (alfa <= 0.001 || invZ <= 0) return;
        const c = leerColor(colorCss);
        if (!c) return;
        let rr = c[0], gg = c[1], bb = c[2];
        const niebla = (!sinNiebla && modo !== "lighter" && modo !== "screen") ? this.niebla : null;
        if (niebla) {
            const rz = 1 / invZ;
            if (rz > niebla.desde) {
                const f = Math.min(1, (rz - niebla.desde) * niebla.invSpan) * niebla.densidad;
                rr = Math.round(rr + (niebla.r - rr) * f);
                gg = Math.round(gg + (niebla.g - gg) * f);
                bb = Math.round(bb + (niebla.b - bb) * f);
            }
        }
        const p = this.aPixel(x + ox, y + oy);
        const esc = Math.sqrt(Math.abs(this.m.a * this.m.d - this.m.b * this.m.c)) || 1;
        const rp = Math.max(0.5, r * esc);
        const W = this.w, H = this.h;
        const x0 = Math.max(0, Math.floor(p.x - rp)), x1 = Math.min(W - 1, Math.ceil(p.x + rp));
        const y0 = Math.max(0, Math.floor(p.y - rp)), y1 = Math.min(H - 1, Math.ceil(p.y + rp));
        if (x0 > x1 || y0 > y1) return;
        const r2 = rp * rp, rgba = this.rgba, zbuf = this.zbuf;
        const baseA = c[3] * alfa;
        for (let py = y0; py <= y1; py++) {
            const dy = py + 0.5 - p.y, dy2 = dy * dy;
            let idx = py * W + x0;
            for (let px = x0; px <= x1; px++, idx++) {
                const dx = px + 0.5 - p.x, d2 = dx * dx + dy2;
                if (d2 > r2) continue;
                if (invZ < zbuf[idx] - 1e-9) continue;
                const fa = suave ? baseA * Math.max(0, 1 - Math.sqrt(d2) / rp) : baseA;
                const sa = Math.max(0, Math.min(255, Math.round(fa * 255)));
                if (sa > 0) mezclarPixel(rgba, idx * 4, rr, gg, bb, sa, modo);
            }
        }
    }

    // Compone una capa 2D (ImageData completo o sub-rectangulo en (x0, y0)) contra el zbuf.
    // `invZEn(px, py)` devuelve 1/rz en ese pixel del lienzo destino.
    componerCapa(imgData, invZEn, {x0 = 0, y0 = 0, alfa = 1, modo = null, escribirZ = true, sinNiebla = false} = {}) {
        if (!imgData || alfa <= 0.001) return;
        const W = this.w, H = this.h;
        const sw = imgData.width, sh = imgData.height, srcRgba = imgData.data;
        const dx0 = Math.max(0, x0), dx1 = Math.min(W - 1, x0 + sw - 1);
        const dy0 = Math.max(0, y0), dy1 = Math.min(H - 1, y0 + sh - 1);
        if (dx0 > dx1 || dy0 > dy1) return;
        const rgba = this.rgba, zbuf = this.zbuf;
        const niebla = (!sinNiebla && modo !== "lighter" && modo !== "screen") ? this.niebla : null;
        for (let y = dy0; y <= dy1; y++) {
            const sy = y - y0;
            let dstIdx = y * W + dx0;
            let srcIdx = sy * sw + (dx0 - x0);
            for (let x = dx0; x <= dx1; x++, dstIdx++, srcIdx++) {
                const so = srcIdx * 4;
                const rawA = srcRgba[so + 3];
                if (rawA === 0) continue;
                const invZ = invZEn(x + 0.5, y + 0.5);
                if (invZ <= 0 || invZ < zbuf[dstIdx] - 1e-9) continue;
                const sa = alfa >= 0.999 ? rawA : Math.round(rawA * alfa);
                if (sa <= 0) continue;
                let rr = srcRgba[so], gg = srcRgba[so + 1], bb = srcRgba[so + 2];
                if (niebla) {
                    const rz = 1 / invZ;
                    if (rz > niebla.desde) {
                        const f = Math.min(1, (rz - niebla.desde) * niebla.invSpan) * niebla.densidad;
                        rr = Math.round(rr + (niebla.r - rr) * f);
                        gg = Math.round(gg + (niebla.g - gg) * f);
                        bb = Math.round(bb + (niebla.b - bb) * f);
                    }
                }
                mezclarPixel(rgba, dstIdx * 4, rr, gg, bb, sa, modo);
                if (escribirZ && sa >= 250 && !modo) zbuf[dstIdx] = invZ;
            }
        }
    }

    // Crea la funcion lineal invZ(px, py) para un plano en espacio de camara:
    // nCam · pCam = d, donde pCam = rz * ((x_z0 - cx)/D0, (y_z0 - cy)/D0, 1).
    // sesgoRel: sesgo relativo (p. ej. 1e-3 acerca un 0.1% las sombras para evitar z-fighting con el piso).
    planoInvZ(cam, nCam, d, sesgoRel = 0, ox = 0, oy = 0) {
        if (Math.abs(d) < 1e-6) return () => 0;
        const k = 1 + sesgoRel;
        const nx = (nCam[0] / (cam.D0 * d)) * k, ny = (nCam[1] / (cam.D0 * d)) * k, nz = (nCam[2] / d) * k;
        const im = this.invM;
        const A = nx * im.a + ny * im.b;
        const B = nx * im.c + ny * im.d;
        const C = nx * (im.e - ox - cam.cx) + ny * (im.f - oy - cam.cy) + nz;
        return (px, py) => A * px + B * py + C;
    }

    volcar() {
        this.ctx.putImageData(this.img, 0, 0);
    }
}
