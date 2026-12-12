// ═══════════════════════════════════════════════════════════════════
//  CÁLCULO DEL CAMPO SOBRE EL PLANO: líneas de campo, equipotenciales,
//  mapa de color del potencial y rejilla de vectores. Todo se calcula de
//  verdad a partir de js/fisica.js y se guarda mientras no cambian las fuentes.
// ═══════════════════════════════════════════════════════════════════

// ── Cómo ve cada plano el campo: una función (x, y) → [ex, ey, V] en píxeles del mundo
//   E: plano eléctrico (50 px = 1 cm). G1: gravitatorio del modo 1 (10 px = 1000 km).
//   G2: Tierra y Luna del modo 2 (1,56 px = 1000 km), con la Tierra y la Luna ×3.
function planoE(F) { return { tipo: 'e', F, f: (x, y) => campoE(F, x, y) }; }
function planoG1(F) { return { tipo: 'g', F, f: (x, y) => campoG(F, x, y, PXMM) }; }

// Modo 2 gravitatorio: cerca de la Tierra el plano se estira para que quepan
// la superficie (dibujada ×3) y la EEI; desde 46 000 km, todo a escala.
const ESTIRA = 40;                     // miles de km en los que se reparte el estirón
function dMapa(r) {                    // distancia real (Mm) → distancia dibujada (Mm)
    const Rt = DATOS.Rt;
    if (r < Rt) return 3 * r;
    if (r < Rt + ESTIRA) return r + 2 * Rt * (1 - (r - Rt) / ESTIRA);
    return r;
}
function rMapa(d) {                    // distancia dibujada → real
    const Rt = DATOS.Rt, k = 1 - 2 * Rt / ESTIRA;
    if (d < 3 * Rt) return d / 3;
    if (d < Rt + ESTIRA) return (d - 2 * Rt - 2 * Rt * Rt / ESTIRA) / k;
    return d;
}
// Física (X, Y en Mm desde el centro de la Tierra) ↔ pantalla
function aPantalla(X, Y) {
    const r = Math.hypot(X, Y);
    if (r < 1e-9) return [TL.xT, TL.y];
    const d = dMapa(r);
    return [TL.xT + X / r * d * TL.px, TL.y + Y / r * d * TL.px];
}
function aFisica(x, y) {
    const dx = (x - TL.xT) / TL.px, dy = (y - TL.y) / TL.px, d = Math.hypot(dx, dy);
    if (d < 1e-9) return [0, 0];
    const r = rMapa(d);
    return [dx / d * r, dy / d * r];
}
const TIERRA_LUNA = [{ M: 1, X: 0, Y: 0 }, { M: DATOS.Ml, X: DATOS.D, Y: 0 }];
function campoTL(X, Y) {               // g (N/kg) y V (MJ/kg) en un punto real
    let gx = 0, gy = 0, v = 0;
    for (const s of TIERRA_LUNA) {
        const dx = X - s.X, dy = Y - s.Y, R = s.M === 1 ? DATOS.Rt : DATOS.Rl, r = Math.max(Math.hypot(dx, dy), 1e-3), GM = DATOS.GMt * s.M;
        const g = r >= R ? gDe(GM, r) : gDe(GM, R) * r / R;
        gx -= g * dx / r; gy -= g * dy / r;
        v += r >= R ? VgDe(GM, r) : -GM * (3 * R * R - r * r) / (2 * R * R * R);
    }
    return [gx, gy, v];
}
function planoG2() { return { tipo: 'g2', f: (x, y) => { const [X, Y] = aFisica(x, y); return campoTL(X, Y); } }; }

// ── Fuentes en píxeles con su radio dibujado
function fuentesPx(Pl) {
    if (Pl.tipo === 'e') return Pl.F.map(s => ({ x: s.x, y: s.y, r: radioCarga(s.q), v: s.q }));
    if (Pl.tipo === 'g') return Pl.F.map(s => ({ x: s.x, y: s.y, r: radioCuerpo(s) * PXMM, v: s.M }));
    return [{ x: TL.xT, y: TL.y, r: 3 * DATOS.Rt * TL.px, v: 1 }, { x: TL.xL, y: TL.y, r: 3 * DATOS.Rl * TL.px, v: DATOS.Ml }];
}

// ── Una línea de campo por Runge-Kutta de 2.º orden, con paso adaptado a la distancia a las fuentes
function trazarLinea(Pl, fp, x, y, dir, fin, max = 1100) {
    const pts = [[x, y]];
    for (let i = 0; i < max; i++) {
        let dmin = 1e9; for (const s of fp) dmin = Math.min(dmin, Math.hypot(x - s.x, y - s.y));
        const h = limita(dmin * 0.1, 1.4, 9);
        let [ex, ey] = Pl.f(x, y); let m = Math.hypot(ex, ey);
        if (!(m > 0)) break;
        const mx = x + dir * h * ex / m / 2, my = y + dir * h * ey / m / 2;
        [ex, ey] = Pl.f(mx, my); m = Math.hypot(ex, ey);
        if (!(m > 0)) break;
        x += dir * h * ex / m; y += dir * h * ey / m;
        pts.push([x, y]);
        const f = fin(x, y);
        if (f) { if (f !== true) pts.push(f); break; }
        // atascada en un punto donde el campo se anula
        if (i > 40 && Math.hypot(x - pts[i - 40][0], y - pts[i - 40][1]) < 3) break;
    }
    return pts;
}
const fueraPlano = (x, y, m = 160) => x < -m || x > SW + m || y < -m || y > SH + m;
// Líneas que nacen o mueren en cada fuente, en número proporcional a su carga o masa
//   eléctrico: 4 líneas por nC; gravitatorio: 20 por masa terrestre (al menos 2)
function lineasCampo(Pl) {
    const fp = fuentesPx(Pl), out = [];
    if (Pl.tipo === 'e') {
        const sumP = Pl.F.filter(s => s.q > 0).reduce((a, s) => a + s.q, 0), sumN = -Pl.F.filter(s => s.q < 0).reduce((a, s) => a + s.q, 0);
        const desdePos = sumP >= sumN, dir = desdePos ? 1 : -1;
        Pl.F.forEach((s, i) => {
            if ((s.q > 0) !== desdePos) return;
            const n = Math.round(4 * Math.abs(s.q)), r0 = fp[i].r + 2;
            const fin = (x, y) => {
                if (fueraPlano(x, y)) return true;
                for (let j = 0; j < fp.length; j++) if (j !== i && (Pl.F[j].q > 0) !== desdePos && Math.hypot(x - fp[j].x, y - fp[j].y) < fp[j].r) return [fp[j].x, fp[j].y];
                return false;
            };
            for (let k = 0; k < n; k++) {
                const a = (k + 0.5) * 2 * Math.PI / n;
                const pts = trazarLinea(Pl, fp, s.x + r0 * Math.cos(a), s.y + r0 * Math.sin(a), dir, fin);
                out.push(desdePos ? pts : pts.reverse());
            }
        });
    } else {
        // gravitatorio: se trazan hacia fuera desde cada masa (contra el campo) y se dibujan hacia dentro
        fp.forEach((s, i) => {
            const n = Pl.tipo === 'g2' ? (i === 0 ? 24 : 2) : Math.max(2, Math.round(20 * s.v));
            const fin = (x, y) => {
                if (fueraPlano(x, y, 40)) return true;
                for (let j = 0; j < fp.length; j++) if (j !== i && Math.hypot(x - fp[j].x, y - fp[j].y) < fp[j].r) return true;
                return false;
            };
            for (let k = 0; k < n; k++) {
                const a = (k + 0.5) * 2 * Math.PI / n;
                const pts = trazarLinea(Pl, fp, s.x + (s.r + 1) * Math.cos(a), s.y + (s.r + 1) * Math.sin(a), -1, fin, 700);
                out.push(pts.reverse());
            }
        });
    }
    return out;
}
// La línea que pasa por un punto (en los dos sentidos)
function lineaPorPunto(Pl, x, y) {
    const fp = fuentesPx(Pl);
    const fin = (xx, yy) => fueraPlano(xx, yy) || fp.some(s => Math.hypot(xx - s.x, yy - s.y) < s.r);
    const a = trazarLinea(Pl, fp, x, y, -1, fin), b = trazarLinea(Pl, fp, x, y, 1, fin);
    return a.reverse().concat(b.slice(1));
}

// ── Equipotenciales por cuadrados que marchan sobre una rejilla
function isolineas(V, nivel, paso, rej) {
    const nx = Math.ceil(SW / paso) + 1, ny = Math.ceil(SH / paso) + 1, g = rej;
    const segs = [], L = (a, b) => (nivel - a) / (b - a);
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const a = g[j * nx + i], b = g[j * nx + i + 1], c = g[(j + 1) * nx + i + 1], e = g[(j + 1) * nx + i];
        if (!isFinite(a + b + c + e)) continue;
        const x = i * paso, y = j * paso, p = [];
        if ((a > nivel) !== (b > nivel)) p.push([x + paso * L(a, b), y]);
        if ((b > nivel) !== (c > nivel)) p.push([x + paso, y + paso * L(b, c)]);
        if ((e > nivel) !== (c > nivel)) p.push([x + paso * L(e, c), y + paso]);
        if ((a > nivel) !== (e > nivel)) p.push([x, y + paso * L(a, e)]);
        if (p.length >= 2) { segs.push([p[0], p[1]]); if (p.length === 4) segs.push([p[2], p[3]]); }
    }
    return segs;
}
function rejillaV(Pl, paso) {
    const nx = Math.ceil(SW / paso) + 1, ny = Math.ceil(SH / paso) + 1, g = new Float64Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = Pl.f(i * paso, j * paso)[2];
    return g;
}
// Niveles de cada plano
const NIVELES = {
    e: [-3200, -1600, -800, -400, -200, -100, 100, 200, 400, 800, 1600, 3200],
    g: [-50, -40, -30, -20, -15, -10, -8],
    g2: [-20, -10, -5, -3, -2, -1.7, -1.4, -1.2],
};
function equipotenciales(Pl) {
    const paso = Pl.tipo === 'g2' ? 5 : 7, rej = rejillaV(Pl, paso), out = [];
    NIVELES[Pl.tipo].forEach(n => out.push({ n, segs: isolineas(null, n, paso, rej) }));
    if (Pl.tipo === 'e' && Pl.F.some(s => s.q > 0) && Pl.F.some(s => s.q < 0)) out.push({ n: 0, cero: true, segs: isolineas(null, 0, paso, rej) });
    if (Pl.tipo === 'g2') out.push({ n: -1.28, neutro: true, segs: isolineas(null, -1.28, 4, rejillaV(Pl, 4)) });
    // sitios posibles para el rótulo de cada nivel (de arriba abajo); se elige al dibujar, sin que se pisen
    out.forEach(o => {
        const c = [];
        o.segs.forEach(([p, q], i) => { if (i % 3) return; const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; if (x < 40 || x > SW - 40 || y < 30 || y > SH - 40) return; c.push([x, y]); });
        c.sort((a, b) => a[1] - b[1]);
        o.cands = c;
    });
    return out;
}
// ── Color del potencial: la misma escala en los dos campos (más oscuro = más bajo)
const ESCALA_COLOR = [[-1, [12, 8, 34]], [-0.5, [58, 30, 104]], [0, [30, 64, 98]], [0.5, [122, 48, 56]], [1, [214, 96, 72]]];
function colorV(s) {
    s = limita(s, -1, 1);
    for (let i = 1; i < ESCALA_COLOR.length; i++) {
        const [a, ca] = ESCALA_COLOR[i - 1], [b, cb] = ESCALA_COLOR[i];
        if (s <= b) { const t = (s - a) / (b - a); return ca.map((u, k) => Math.round(u + (cb[k] - u) * t)); }
    }
    return ESCALA_COLOR[4][1];
}
// V → [−1, 1] en escala logarítmica; V0 marca dónde empieza a notarse
function normaV(v, tipo) {
    const V0 = tipo === 'e' ? 40 : 0.6, Vmax = tipo === 'e' ? 6000 : 70;
    return Math.sign(v) * Math.log(1 + Math.abs(v) / V0) / Math.log(1 + Vmax / V0);
}
function mapaPotencial(Pl) {
    const cv = document.createElement('canvas'); cv.width = SW / 2; cv.height = SH / 2;
    const cx = cv.getContext('2d'), im = cx.createImageData(cv.width, cv.height);
    for (let j = 0; j < cv.height; j++) for (let i = 0; i < cv.width; i++) {
        const [r, g, b] = colorV(normaV(Pl.f(i * 2 + 1, j * 2 + 1)[2], Pl.tipo === 'e' ? 'e' : 'g'));
        const k = (j * cv.width + i) * 4; im.data[k] = r; im.data[k + 1] = g; im.data[k + 2] = b; im.data[k + 3] = 255;
    }
    cx.putImageData(im, 0, 0);
    return cv;
}
