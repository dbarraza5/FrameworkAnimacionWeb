// Fase A de planeacion_mejoras_animacion.md: AGARRE (un padre que cambia con el tiempo).
//
// Un objeto (una caja, un regalo, una botella) puede llevar
//   agarre: [{t, de: "<grupo>" | null, en?: [dx, dy]}, ...]   (ordenado por t)
//   agarre_gira?: true     (suma el giro de la mano; por defecto el objeto mantiene el suyo)
//   agarre_mezcla?: ms     (transicion suave al cambiar de mano o al soltar; por defecto 0)
//   - de: el grupo que lo sostiene (una mano: parte de un dibujo o "<instancia>::<parte>");
//     null = lo suelta y vuelve a sus propias claves (donde las tenga: la mesa).
//   - en: desfase desde el origen de la mano. Con agarre_gira, en coordenadas de la mano (gira con
//     ella); sin agarre_gira, en los ejes del dibujo (no gira: la caja no da vueltas cuando se
//     dobla el codo).
// El punto del objeto que queda en la mano es su ancla / pivote (en un objeto de escena,
// el punto `ancla`, que por defecto son sus pies; conviene ponerlo en el asa).
// Antes del primer tramo el objeto usa sus claves.
//
// Se calcula en cada cuadro DESPUES de las claves, la IK y las instancias (las manos ya
// estan en su lugar) y ANTES de la inercia. DETERMINISTA: solo depende del instante t (la
// mezcla compara las dos posiciones del mismo cuadro), asi que ir a cualquier t da lo
// mismo (los procesos en paralelo de exportar.mjs). No contempla espejos dentro de la
// cadena de la mano para el giro (agarre_gira).
import {cadenaTransformaciones, destransformarPunto, mapaGrupos, normalizarTransformacion, transformarPunto} from "../EditorAnimacion/TransformacionInstancia";

const num = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const suave = (u) => u * u * (3 - 2 * u);
const angulo = (a) => { let x = ((a + 180) % 360 + 360) % 360 - 180; return x === -180 ? 180 : x; };

export const tieneAgarre = (grupos) => grupos.some((g) => Array.isArray(g.agarre) && g.agarre.length);

// indice del tramo activo en t (el ultimo con t_k <= t), -1 antes del primero
export function tramoAgarre(lista, t) {
    let k = -1;
    for (let i = 0; i < lista.length; i++) { if (num(lista[i].t) <= t) k = i; else break; }
    return k;
}

const rotacionMundo = (g, mapa) => cadenaTransformaciones(g, mapa).reduce((s, e) => s + num(e.t.rotacion), 0);

// punto (en el dibujo) y giro de una mano; el desfase gira con la mano solo si `gira`
function puntoDe(mapa, nombre, en, gira) {
    const H = mapa.get(nombre);
    if (!H) return null;
    const cad = cadenaTransformaciones(H, mapa);
    const dx = num(en && en[0]), dy = num(en && en[1]);
    const p = gira ? transformarPunto(cad, {x: num(H.cx_solid) + dx, y: num(H.cy_solid) + dy})
        : (({x, y}) => ({x: x + dx, y: y + dy}))(transformarPunto(cad, {x: num(H.cx_solid), y: num(H.cy_solid)}));
    return {x: p.x, y: p.y, rot: cad.reduce((s, e) => s + num(e.t.rotacion), 0)};
}

// Aplica los agarres de `originales` sobre los grupos dinamicos `dinamicos` (lista) en t_ms.
// `procesar()` recalcula cx_solid / cy_solid de todos (GestionAnimacion.procesarPosicionFinalFiguras).
export function aplicarAgarre(originales, dinamicos, t_ms, procesar) {
    const con = originales.filter((o) => Array.isArray(o.agarre) && o.agarre.length);
    if (!con.length) return;
    procesar();
    const mapa = mapaGrupos(dinamicos);
    let cambio = false;
    for (const o of con) {
        const O = mapa.get(o.nombre);
        if (!O) continue;
        const k = tramoAgarre(o.agarre, t_ms);
        if (k < 0) continue;
        const tr = normalizarTransformacion(O.transformacion) || {rotacion: 0, escala_x: 1, escala_y: 1, ancla_x: 0, ancla_y: 0};
        const ax = num(tr.ancla_x), ay = num(tr.ancla_y);
        const padre = O.nodo_padre && O.nodo_padre !== "root" ? mapa.get(O.nodo_padre) : null;
        const cadPadre = padre ? cadenaTransformaciones(padre, mapa) : [];
        const rotPadre = padre ? rotacionMundo(padre, mapa) : 0;
        // donde estaria el objeto por sus propias claves (sin agarre), en el dibujo
        const propio = () => {
            const p = transformarPunto(cadPadre, {x: num(O.cx_solid) + ax, y: num(O.cy_solid) + ay});
            return {x: p.x, y: p.y, rot: rotPadre, propio: true};    // (rot: no le suma giro)
        };
        const destino = (e) => (e && e.de ? puntoDe(mapa, e.de, e.en, !!o.agarre_gira) : propio());
        const e = o.agarre[k];
        let W = destino(e);
        if (!W) continue;
        const mezcla = num(o.agarre_mezcla);
        const dt = t_ms - num(e.t);
        if (mezcla > 0 && dt < mezcla) {
            const A = destino(k > 0 ? o.agarre[k - 1] : null);
            if (A) {
                const u = suave(Math.max(0, Math.min(1, dt / mezcla)));
                W = {x: A.x + (W.x - A.x) * u, y: A.y + (W.y - A.y) * u, rot: A.rot + angulo(W.rot - A.rot) * u, propio: A.propio && W.propio};
            }
        }
        if (W.propio) continue;                       // suelto: quedan sus claves
        // el ancla del objeto cae en W: se lleva W al espacio del padre del objeto
        const P = padre ? destransformarPunto(cadPadre, W) : W;
        const pcx = padre ? num(padre.cx_solid) : 0, pcy = padre ? num(padre.cy_solid) : 0;
        O.cx = P.x - ax - pcx;
        O.cy = P.y - ay - pcy;
        if (o.agarre_gira) O.transformacion = {...tr, rotacion: tr.rotacion + angulo(W.rot - rotPadre)};
        cambio = true;
    }
    if (cambio) procesar();
}
