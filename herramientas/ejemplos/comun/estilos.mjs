// Estilos visuales que "visten" las partes de un asset (se dibuja UNA vez y se prueba en varios estilos).
// Salieron de Tarra (fase 2) y se usan en cualquier historia:
//   const E = estilos({fondo: /^(co_cielo|co_suelo)$/});   E.papel.partes(partes) -> partes vestidas
//   fondo: nombres de las capas grandes (cielo, suelo, pared) que NO llevan contorno ni mancha.
// Estilos: cartoon (calido, contorno marron), papel (recortado luminoso, sin contorno), acuarela (translucido con
// borde corrido), antiguo (cartoon de los anos 40: sepia, tinta oscura; la escena le suma grano, vineta y parpadeo),
// pizarra (fondo verde pizarra y todo lo demas en tiza pastel con contorno claro), plano (infografia: colores vivos,
// sin contorno, degradado suave en cada forma).
import {T0, pts2, trazo} from "./papel.mjs";

export const rgba = (c) => { let m = /^#([0-9a-f]{6})$/i.exec(c); if (m) { const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255, 1]; }
    m = /^rgba?\(([^)]+)\)$/i.exec(c); if (m) { const v = m[1].split(",").map(parseFloat); return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; } return null; };
export const css = ([r, g, b, a]) => a >= 1 ? "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("") : `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${+a.toFixed(3)})`;
export const mez = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
// aplica f([r,g,b,a]) -> [r,g,b,a] a cada color y degradado (recursivo)
export function recolorear(partes, f) {
    return partes.map((p) => { const q = {...p};
        if (q.color && q.color !== T0) { const v = rgba(q.color); if (v) q.color = css(f(v)); }
        if (q.degradado) q.degradado = {...q.degradado, colores: q.degradado.colores.map(([u, c]) => [u, rgba(c) ? css(f(rgba(c))) : c])};
        if (q.partes) q.partes = recolorear(q.partes, f);
        return q; });
}

export function estilos({fondo = /^$/} = {}) {
    const esFondo = (n) => fondo.test(n || "");
    const conBorde = (color) => { const b = (l) => l.map((p) => ({...p, ...(p.color && !esFondo(p.nombre) ? {borde: color} : {borde: T0}), ...(p.partes ? {partes: b(p.partes)} : {})})); return b; };
    return {
        // 1. cartoon calido: colores un poco mas saturados y contorno marron (el borde por defecto, en color calido)
        cartoon: {sufijo: "(cartoon)", partes: (ps) => conBorde("#5a3a28")(recolorear(ps, (v) => { const g = (v[0] + v[1] + v[2]) / 3; return [v[0] + (v[0] - g) * 0.25, v[1] + (v[1] - g) * 0.25, v[2] + (v[2] - g) * 0.25, v[3]]; }))},
        // 2. papel recortado luminoso: sin contorno, un poco mas claro y calido; la sombra de papel va en la escena
        papel: {sufijo: "(papel)", partes: (ps) => {
            const sin = (l) => l.map((p) => ({...p, borde: T0, ...(p.partes ? {partes: sin(p.partes)} : {})}));
            return sin(recolorear(ps, (v) => mez(v, [255, 244, 224, v[3]], 0.12))); }},
        // 3. acuarela suave: sin contorno, colores translucidos y una MANCHA (la misma forma, mas grande y palida) debajo de
        //    cada forma, que hace de borde "corrido" de pintura; mismas claves que la forma (se mueve con ella)
        acuarela: {sufijo: "(acuarela)", partes: (ps) => {
            const tr = recolorear(ps, (v) => { const c = mez(v, [255, 250, 240, 1], 0.18); return [c[0], c[1], c[2], Math.min(v[3], 0.82)]; });
            const mancha = (l) => l.flatMap((p) => {
                const q = {...p, borde: T0, ...(p.partes ? {partes: mancha(p.partes)} : {})};
                if (!p.color || p.color === T0 || p.degradado || esFondo(p.nombre) || !(p.poligono || p.elipse || p.circulo)) return [q];
                const v = rgba(p.color), m = {nombre: `${p.nombre}_mancha`, color: css([v[0] * 0.92, v[1] * 0.92, v[2] * 0.95, 0.28]), borde: T0,
                    ...(p.en ? {en: p.en} : {}), ...(p.pivote ? {pivote: p.pivote} : {}), ...(p.claves ? {claves: p.claves} : {}), ...(p.bucle ? {bucle: p.bucle} : {})};
                if (p.elipse) m.elipse = [p.elipse[0] + 3, p.elipse[1] + 3];
                if (p.circulo) m.circulo = {...p.circulo, r: p.circulo.r + 3};
                if (p.poligono) { const cx = p.poligono.reduce((s, a) => s + a[0], 0) / p.poligono.length, cy = p.poligono.reduce((s, a) => s + a[1], 0) / p.poligono.length;
                    m.poligono = pts2(p.poligono.map(([x, y]) => [cx + (x - cx) * 1.06 + 1.5, cy + (y - cy) * 1.06 + 1])); }
                return [m, q];
            });
            return mancha(tr); }},
        // 4. cartoon antiguo (anos 40): todo en sepia (del marron tinta al papel crema, segun la luminosidad, con mas
        //    contraste) y contorno de tinta. La escena suma grano, vineta y parpadeo de pelicula vieja (pelicula() abajo).
        antiguo: {sufijo: "(antiguo)", partes: (ps) => conBorde("#2a1e14")(recolorear(ps, (v) => {
            const l = (0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]) / 255, u = Math.max(0, Math.min(1, (l - 0.5) * 1.35 + 0.55));
            const c = mez([46, 32, 22, 1], [246, 234, 206, 1], u); return [c[0], c[1], c[2], v[3]]; }))},
        // 6. infografia plana: colores vivos (mas saturados y un poco mas claros), sin contorno, y cada forma con un degradado
        //    suave de arriba (mas claro) a abajo (mas oscuro). Los fondos grandes quedan planos. Circulos y elipses: el
        //    degradado va relativo a su "en"; poligonos: con su caja (las coordenadas de la parte).
        plano: {sufijo: "(plano)", partes: (ps) => {
            const viva = (v) => { const g = (v[0] + v[1] + v[2]) / 3, c = [g + (v[0] - g) * 1.35, g + (v[1] - g) * 1.35, g + (v[2] - g) * 1.35]; return mez([...c, v[3]], [255, 255, 255, v[3]], 0.06); };
            const tono = (v, u) => css(u > 0 ? mez(v, [255, 255, 255, v[3]], u) : mez(v, [0, 0, 0, v[3]], -u));
            const pl = (l) => l.map((p) => {
                const q = {...p, borde: T0};
                if (q.color && q.color !== T0 && !esFondo(p.nombre)) { const v = rgba(q.color);
                    if (v) { const c = viva(v);
                        if (p.circulo || p.elipse) { const ry = p.elipse ? p.elipse[1] : (p.circulo.ry || p.circulo.r);
                            q.degradado = {tipo: "lineal", de: [0, -ry], a: [0, ry], colores: [[0, tono(c, 0.14)], [1, tono(c, -0.1)]]}; delete q.color; }
                        else if (p.poligono && p.poligono.length > 3) { const ys = p.poligono.map((x) => x[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
                            if (y1 - y0 > 6) { q.degradado = {tipo: "lineal", de: [0, y0], a: [0, y1], colores: [[0, tono(c, 0.14)], [1, tono(c, -0.1)]]}; delete q.color; } else q.color = css(c); }
                        else q.color = css(c); } }
                else if (q.color && q.color !== T0) { const v = rgba(q.color); if (v) q.color = css(viva(v)); }
                if (q.degradado && esFondo(p.nombre)) q.degradado = {...q.degradado, colores: q.degradado.colores.map(([u, c]) => [u, rgba(c) ? css(viva(rgba(c))) : c])};
                if (p.partes) q.partes = pl(p.partes);
                return q;
            });
            return pl(ps); }},
        // 5. pizarra: el fondo (las capas "fondo") en verde pizarra oscuro segun su luminosidad; todo lo demas en tiza:
        //    colores pastel (mezclados con blanco y menos saturados) con contorno de tiza. Los rojos siguen rojos (los hilos).
        pizarra: {sufijo: "(pizarra)", partes: (ps) => {
            const tiza = (l) => l.map((p) => {
                const q = {...p};
                if (esFondo(p.nombre)) {
                    const f = (v) => { const u = (0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]) / 255; const c = mez([22, 48, 38, 1], [52, 84, 66, 1], u); return [c[0], c[1], c[2], v[3]]; };
                    if (q.color && q.color !== T0) { const v = rgba(q.color); if (v) q.color = css(f(v)); }
                    if (q.degradado) q.degradado = {...q.degradado, colores: q.degradado.colores.map(([u, c]) => [u, rgba(c) ? css(f(rgba(c))) : c])};
                    q.borde = T0;
                } else {
                    const f = (v) => { const g = (v[0] + v[1] + v[2]) / 3, d = [g + (v[0] - g) * 0.6, g + (v[1] - g) * 0.6, g + (v[2] - g) * 0.6]; const c = mez([...d, 1], [246, 244, 232, 1], 0.35); return [c[0], c[1], c[2], v[3]]; };
                    if (q.color && q.color !== T0) { const v = rgba(q.color); if (v) q.color = css(f(v)); q.borde = "rgba(246,244,232,0.85)"; }
                    if (q.degradado) q.degradado = {...q.degradado, colores: q.degradado.colores.map(([u, c]) => [u, rgba(c) ? css(f(rgba(c))) : c])};
                }
                if (p.partes) q.partes = tiza(p.partes);
                return q;
            });
            return tiza(ps); }},
    };
}

// Capas de "pelicula vieja" para el estilo antiguo, centradas en (x0, y0) del mundo: vineta, grano que salta y
// parpadeo de la luz. Van al final de la lista de objetos (encima de todo; entre objetos sueltos manda el orden).
export function pelicula(x0, y0 = 760, {grano = 70} = {}) {
    const motas = (k) => Array.from({length: grano}, (_, i) => {
        const x = ((i * 397 + k * 131) % 1800) - 900, y = ((i * 619 + k * 277) % 2200) - 1100, r = 1 + ((i + k) % 3);
        return {nombre: `grano${x0}_${k}_${i}`, en: [x, y], circulo: {r, lados: 6}, color: (i + k) % 4 ? "rgba(40,28,18,0.35)" : "rgba(255,248,230,0.4)", borde: T0};
    });
    // tres juegos de motas que se turnan cada 80 ms (el grano "salta"); la raya vertical aparece de vez en cuando
    const juego = (k) => ({nombre: `pelicula_grano${x0}_${k}`, en: [x0, y0], plano: 9, partes: motas(k),
        claves: {opacidad: [[0, k === 0 ? 1 : 0, "mantener"], [80, k === 1 ? 1 : 0, "mantener"], [160, k === 2 ? 1 : 0, "mantener"], [240, k === 0 ? 1 : 0]]}, bucle: "repetir"});
    return [
        {nombre: `pelicula_vineta_${x0}`, en: [x0, y0], plano: 9, rect: [-900, -1100, 900, 1100], borde: T0,
            degradado: {tipo: "radial", centro: [0, 0], radio: 950, colores: [[0, "rgba(30,20,10,0)"], [0.55, "rgba(30,20,10,0.12)"], [1, "rgba(30,20,10,0.75)"]]}},
        juego(0), juego(1), juego(2),
        {nombre: `pelicula_raya_${x0}`, en: [x0, y0], plano: 9, rect: [-2, -1100, 2, 1100], color: "rgba(40,28,18,0.35)", borde: T0,
            claves: {x: [[0, x0 - 120, "mantener"], [700, x0 + 180, "mantener"], [1400, x0 - 40, "mantener"], [2100, x0 - 120]], opacidad: [[0, 0, "mantener"], [500, 1, "mantener"], [620, 0, "mantener"], [1500, 1, "mantener"], [1580, 0, "mantener"], [2100, 0]]}, bucle: "repetir"},
        {nombre: `pelicula_parpadeo_${x0}`, en: [x0, y0], plano: 9, rect: [-900, -1100, 900, 1100], color: "#1a120a", borde: T0,
            claves: {opacidad: [[0, 0.04, "mantener"], [90, 0.1, "mantener"], [180, 0.02, "mantener"], [300, 0.08, "mantener"], [420, 0.04]]}, bucle: "repetir"},
    ];
}

// HILOS (en la escena; "¿Que es el dinero?"): una curva entre dos puntos que aparece de una punta
// a la otra (escala_x desde 0, con el origen en la primera punta) y puede brillar. color: rojo (promesa) o dorado (metal).
export function hilo(n, E, [xa, ya], [xb, yb], t0, {color = "#d83a32", dur = 600, grosor = 3, comba = 18, brillo = null, plano: pl = 3} = {}) {
    const PI = Math.PI, S = Math.sin, dx = xb - xa, dy = yb - ya, L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / PI;
    const curva = Array.from({length: 13}, (_, i) => { const u = i / 12; return [u * L, comba * S(u * PI)]; });
    const partes = E.partes([trazo(`${n}_linea`, curva, grosor, color), ...(brillo ? [{...trazo(`${n}_brillo`, curva, grosor * 3, "rgba(255,220,180,0.55)"), claves: {opacidad: [[0, 0, "mantener"], [brillo, 0, "suave"], [brillo + 300, 1, "suave"], [brillo + 1100, 0]]}}] : [])]);
    return {nombre: n, en: [xa, ya], rotacion: ang, plano: pl, partes, claves: {escala_x: [[0, 0.001, "mantener"], [t0, 0.001, "suave"], [t0 + dur, 1]], opacidad: [[0, 0, "mantener"], [t0, 1]]}};
}

