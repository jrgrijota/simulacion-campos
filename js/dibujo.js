// ═══════════════════════════════════════════════════════════════════
//  DIBUJOS DE «CAMPOS: GRAVEDAD Y ELECTRICIDAD»
//  Pasados del boceto aprobado (capturas/escena-campos/boceto.html) con
//  más detalle y volumen. Mundo de 880 × 540, una sola vista: el plano
//  del campo visto de frente.
//   · Campo: verde menta en los dos campos. Fuerza: amarilla.
//   · Equipotenciales: naranjas. Carga +: roja; −: azul, siempre con su signo.
//  Usa forma(), R(), E(), T() y anchoT() de js/dibujo-comun.js.
// ═══════════════════════════════════════════════════════════════════

const CO = {
    ink: '#071a2b', cyan: '#00c8ff', txt: '#eef7ff', mut: '#b5d3ec', cam: '#ffd84a', line: '#2d6996',
    headBg: '#0e2238', headEdge: '#9fb9cc', claro: '#dcebf6',
    POS: '#ff6b5e', NEG: '#4ea8ff', CAMPO: '#5ff0b8', CAMPOp: '#0f8a5f', LIN: '#a8f5d6', EQ: '#ffb36b', F: '#ffd84a', TRAY: '#f7a8ff',
};
const INK = CO.ink;
const SW = 880, SH = 540;
const RAD = Math.PI / 180;
let KT = 1;                                             // factor de letra en el mundo (en el móvil se dibuja reducido)

Object.assign(GR, {
    vacio:   ['r', [0.5, 0.45, 0.8], [[0, '#11283f'], [1, '#06111c']]],
    vineta:  ['r', [0.5, 0.5, 0.75], [[0, 'rgba(2,8,15,0)'], [0.66, 'rgba(2,8,15,0)'], [1, 'rgba(2,8,15,.45)']]],
    pos:     ['r', [0.36, 0.3, 0.78], [[0, '#ffe3de'], [0.32, '#ff7a6c'], [0.78, '#b3261b'], [1, '#5c0f09']]],
    neg:     ['r', [0.36, 0.3, 0.78], [[0, '#e0f1ff'], [0.32, '#5cb2ff'], [0.78, '#1c56a8'], [1, '#0b2a5a']]],
    haloP:   ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,107,94,.34)'], [0.45, 'rgba(255,107,94,.12)'], [1, 'rgba(255,107,94,0)']]],
    haloN:   ['r', [0.5, 0.5, 0.5], [[0, 'rgba(78,168,255,.34)'], [0.45, 'rgba(78,168,255,.12)'], [1, 'rgba(78,168,255,0)']]],
    halo:    ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]],
    oceano:  ['r', [0.36, 0.32, 0.8], [[0, '#a9e4ff'], [0.35, '#3a8fe0'], [0.8, '#174f9c'], [1, '#0a2452']]],
    atm:     ['r', [0.5, 0.5, 0.5], [[0, 'rgba(127,208,255,0)'], [0.7, 'rgba(127,208,255,0)'], [0.78, 'rgba(127,208,255,.42)'], [1, 'rgba(127,208,255,0)']]],
    noche:   ['l', [0.15, 0.1, 0.95, 0.9], [[0, 'rgba(3,8,20,0)'], [0.55, 'rgba(3,8,20,0)'], [1, 'rgba(3,8,20,.62)']]],
    lunaG:   ['r', [0.36, 0.32, 0.8], [[0, '#f6f7f9'], [0.45, '#b4bcc6'], [1, '#4b5662']]],
    marte:   ['r', [0.36, 0.32, 0.8], [[0, '#ffd2a8'], [0.4, '#d9844a'], [0.85, '#8a3d1c'], [1, '#4a1e0c']]],
    acero:   ['l', [0, 0, 0, 1], [[0, '#eef3f7'], [0.45, '#a3b3c2'], [1, '#4d5e70']]],
    aceroV:  ['l', [0, 0, 1, 0], [[0, '#4d5e70'], [0.3, '#eef3f7'], [0.6, '#a3b3c2'], [1, '#43535f']]],
    goma:    ['l', [0, 0, 1, 0], [[0, '#1b2733'], [0.4, '#40566b'], [1, '#141d26']]],
    lente:   ['r', [0.38, 0.35, 0.7], [[0, 'rgba(210,240,255,.34)'], [1, 'rgba(120,180,220,.06)']]],
    placaP:  ['l', [0, 0, 0, 1], [[0, '#ffc2ba'], [0.45, '#e0574a'], [1, '#7d1a12']]],
    placaN:  ['l', [0, 0, 0, 1], [[0, '#c6e4ff'], [0.45, '#4a96e4'], [1, '#103a70']]],
    vidrio:  ['l', [0, 0, 0, 1], [[0, 'rgba(160,205,240,.20)'], [0.25, 'rgba(160,205,240,.05)'], [0.8, 'rgba(160,205,240,.04)'], [1, 'rgba(160,205,240,.16)']]],
    fosforo: ['l', [0, 0, 1, 0], [[0, '#0b2a20'], [0.5, '#1d5a44'], [1, '#0e3326']]],
    brillo:  ['r', [0.5, 0.5, 0.5], [[0, 'rgba(234,255,243,1)'], [0.18, 'rgba(120,255,190,.9)'], [0.5, 'rgba(60,240,154,.35)'], [1, 'rgba(60,240,154,0)']]],
    catodo:  ['r', [0.5, 0.5, 0.5], [[0, 'rgba(255,243,214,1)'], [0.3, 'rgba(255,179,107,.85)'], [1, 'rgba(255,140,60,0)']]],
    zocalo:  ['l', [0, 0, 0, 1], [[0, '#3a4c5e'], [0.5, '#1d2a37'], [1, '#0d151d']]],
    llama:   ['l', [1, 0, 0, 0], [[0, 'rgba(255,240,200,1)'], [0.35, 'rgba(255,179,71,.95)'], [1, 'rgba(255,90,40,0)']]],
    roca:    ['l', [0, 0, 0, 1], [[0, '#5a6c7d'], [1, '#2a3846']]],
    leyenda: ['l', [0, 0, 1, 0], [[0, '#0c0822'], [0.25, '#3a1e68'], [0.5, '#1e4062'], [0.75, '#7a3038'], [1, '#d66048']]],
});

// ═════════ ATAJOS ═════════
const rect_ = (x, y, w, h, r, o) => forma(R(x, y, w, h, r), Object.assign({ bb: [x, y, w, h] }, o));
const circ_ = (cx, cy, r, o) => forma(E(cx, cy, r, r), Object.assign({ bb: [cx - r, cy - r, 2 * r, 2 * r] }, o));
const elip_ = (cx, cy, rx, ry, o) => forma(E(cx, cy, rx, ry), Object.assign({ bb: [cx - rx, cy - ry, 2 * rx, 2 * ry] }, o));
const f1 = (v, d = 1) => (v < -0.5 * Math.pow(10, -d) ? '−' : '') + Math.abs(v).toFixed(d).replace('.', i18n.lang === 'en' ? '.' : ',');
const miles = (v) => { const n = Math.round(v), s = String(Math.abs(n)); return (n < 0 ? '−' : '') + (s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s); };
const ancho = (t, fs, w = 700, sys) => anchoT(t, { fs, w, sys });
const limita = (v, a, b) => Math.max(a, Math.min(b, v));
const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
// Notación científica legible: 8,99·10⁹ (d cifras decimales)
function cien(v, d = 2) {
    if (v === 0) return '0';
    let e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (Math.abs(+m.toFixed(d)) >= 10) { m /= 10; e += 1; }
    const ms = f1(m, d).replace(/,?0+$/, '');
    return e === 0 ? ms : ms + '·10' + String(e).split('').map(c => SUP[c]).join('');
}
// Tres cifras significativas, con separador de miles: 12 900, 9,80, 0,0528
function sig3(v) {
    const a = Math.abs(v);
    if (a >= 1000) return miles(Math.round(v / Math.pow(10, Math.floor(Math.log10(a)) - 2)) * Math.pow(10, Math.floor(Math.log10(a)) - 2));
    if (a >= 100) return miles(v);
    if (a >= 10) return f1(v, 1);
    if (a >= 1) return f1(v, 2);
    if (a === 0) return '0';
    return f1(v, Math.min(6, 2 - Math.floor(Math.log10(a))));
}
function grupo(o, fn) {
    const ctx = cx2(); ctx.save();
    if (o.x || o.y) ctx.translate(o.x || 0, o.y || 0);
    if (o.rot) ctx.rotate(o.rot);
    if (o.s || o.sx || o.sy) ctx.scale(o.sx || o.s || 1, o.sy || o.s || 1);
    if (o.op != null) ctx.globalAlpha *= o.op;
    try { fn(); } finally { ctx.restore(); }
}
function gen(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function disco(x, y, r, fill, op = 1, stroke, sw) {
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, 2 * Math.PI);
    ctx.globalAlpha = a0 * op;
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw || 1; ctx.setLineDash([]); ctx.stroke(); }
    ctx.globalAlpha = a0;
}
// Polilínea con un solo trazo (para líneas de campo, trayectorias, isolíneas)
function polilinea(pts, o) {
    if (!pts || pts.length < 2) return;
    const ctx = cx2(), a0 = ctx.globalAlpha;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.globalAlpha = a0 * (o.op == null ? 1 : o.op);
    ctx.strokeStyle = o.s; ctx.lineWidth = o.sw || 1.5; ctx.lineJoin = 'round'; ctx.lineCap = o.lc || 'round';
    if (o.dash) ctx.setLineDash(o.dash);
    ctx.stroke();
    if (o.dash) ctx.setLineDash([]);
    ctx.globalAlpha = a0;
}
// Capas que no cambian en cada fotograma (rejilla, mapa de potencial), en un lienzo aparte
const CAPAS = new Map();
function capa(id, clave0, w, h, pinta) {
    const pd = Math.max(1, pixelDensity()), clave = [clave0, pd].join('|');
    let c = CAPAS.get(id);
    if (!c || c.clave !== clave) {
        const cv = c ? c.cv : document.createElement('canvas');
        cv.width = Math.ceil(w * pd); cv.height = Math.ceil(h * pd);
        const ctx = cv.getContext('2d');
        ctx.setTransform(pd, 0, 0, pd, 0, 0);
        CTX_FUERA = ctx;
        try { pinta(ctx); } finally { CTX_FUERA = null; }
        c = { clave, cv }; CAPAS.set(id, c);
    }
    drawingContext.drawImage(c.cv, 0, 0, w, h);
}

// ═════════ RÓTULOS ═════════
function llamada(x, y, t, col, an = 'start', op = 1) {
    if (op <= 0.01) return 0;
    const fs = 15 * KT, w = ancho(t, fs, 600) + 22 * KT, h = 28 * KT, x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
    grupo({ op }, () => {
        forma(R(x0, y - h / 2, w, h, h / 2), { f: '#06182a', fo: 0.84, s: col, sw: 1.5 });
        T(x0 + w / 2, y + letraLegible(fs) * 0.35, t, { fs, w: 600, a: 'middle', c: col });
    });
    return w;
}
function rotuloEsc(x, y, t, an = 'start', op = 1) {
    const fs = 15 * KT, w = ancho(t, fs, 400, true) + 26 * KT, h = 30 * KT, x0 = an === 'end' ? x - w : an === 'middle' ? x - w / 2 : x;
    grupo({ op }, () => {
        forma(R(x0, y, w, h, h / 2), { f: '#06182a', op: 0.76 });
        T(x0 + 13 * KT, y + h * 0.68, t, { fs, c: CO.claro, sys: true });
    });
    return w;
}
// Chip de valor (cargas, niveles, letras A y B)
function chipC(x, y, t, col, fs = 15.5) {
    fs *= KT;
    const w = ancho(t, fs) + 20 * KT, h = letraLegible(fs) + 10 * KT;
    forma(R(x - w / 2 + 1.5, y - h / 2 + 2.5, w, h, h / 2), { f: INK, op: 0.6 });
    forma(R(x - w / 2, y - h / 2, w, h, h / 2), { f: '#06182a', fo: 0.9, s: col, sw: 1.8 });
    T(x, y + letraLegible(fs) * 0.36, t, { fs, w: 700, a: 'middle', c: col });
    return w;
}
function flecha(x1, y1, x2, y2, col, w = 2.4, hd = 9, borde) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 1) return;
    hd = Math.min(hd, L * 0.6);
    const p = (t) => `${x2 - hd * Math.cos(a + t)} ${y2 - hd * Math.sin(a + t)}`;
    const ex = x2 - hd * 0.7 * Math.cos(a), ey = y2 - hd * 0.7 * Math.sin(a), punta = `M${x2} ${y2}L${p(0.45)}L${p(-0.45)}Z`, palo = `M${x1} ${y1}L${ex} ${ey}`;
    if (borde) { forma(palo, { s: INK, sw: w + 3.5, lc: 'round' }); forma(punta, { f: INK, s: INK, sw: 3.5, lj: 'round' }); }
    forma(palo, { s: col, sw: w, lc: 'round' }); forma(punta, { f: col, s: col, sw: 1, lj: 'round' });
}
// Vector con tope: si es más largo que «tope», se corta y lleva una marca de corte (dos rayitas)
function vector(x, y, dx, dy, col, w, tope, lab, labCol) {
    const L = Math.hypot(dx, dy);
    if (L < 0.5) return { x, y, corte: false };
    let k = 1, corte = false;
    if (L > tope) { k = tope / L; corte = true; }
    const x2 = x + dx * k, y2 = y + dy * k;
    flecha(x, y, x2, y2, col, w, 9 + w * 1.4, true);
    if (corte) {
        const ux = dx / L, uy = dy / L, mx = x + (x2 - x) * 0.55, my = y + (y2 - y) * 0.55, nx = -uy, ny = ux;
        [-4, 4].forEach(o => {
            const cx = mx + ux * o, cy = my + uy * o;
            forma(`M${cx + nx * 8 - ux * 3} ${cy + ny * 8 - uy * 3}L${cx - nx * 8 + ux * 3} ${cy - ny * 8 + uy * 3}`, { s: INK, sw: 5, lc: 'round' });
            forma(`M${cx + nx * 8 - ux * 3} ${cy + ny * 8 - uy * 3}L${cx - nx * 8 + ux * 3} ${cy - ny * 8 + uy * 3}`, { s: '#fff', sw: 2, lc: 'round' });
        });
    }
    if (lab) {
        const ux = dx / L, uy = dy / L;
        Tsub(x2 + ux * 14 + (Math.abs(uy) > 0.7 ? 12 : 0), y2 + uy * 14 + 6, lab, { fs: 17 * KT, w: 700, c: labCol || col, a: 'middle', borde: INK, bw: 4 });
    }
    return { x: x2, y: y2, corte };
}
// Sello de papel del momento clave
function selloPapel(x, y, t, sub, t0) {
    const fsT = 23 * KT, fsS = 15.5 * KT;
    const w = Math.max(250 * KT, ancho(t, fsT) + 50 * KT, ancho(sub, fsS, 600) + 40 * KT), h = 82 * KT;
    grupo({ x: x + w / 2, y: y + h / 2, rot: -5 * RAD, s: salto(t0) }, () => {
        rect_(-w / 2 + 3, -h / 2 + 4, w, h, 10, { f: INK, op: 0.35 });
        rect_(-w / 2, -h / 2, w, h, 10, { f: '#fff6d6', s: '#a5281b', sw: 3.5 });
        rect_(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7, { s: '#a5281b', sw: 1.2 });
        T(0, -h / 2 + 38 * KT, t, { fs: fsT, w: 700, a: 'middle', c: '#a5281b' });
        T(0, -h / 2 + 63 * KT, sub, { fs: fsS, w: 600, a: 'middle', c: '#a5281b' });
    });
    return w;
}
// Cabeza de lectura: valor grande, segunda línea y nota
function cabezaLect(x, y, w, val, sub_, nota, colNota) {
    const h = sub_ ? 68 : 48;
    rect_(x + 3, y + 4, w, h, 13, { f: INK, op: 0.6 });
    rect_(x, y, w, h, 13, { f: CO.headBg, s: CO.headEdge, sw: 2 });
    forma(`M${x + 12} ${y + 2}H${x + w - 12}`, { s: '#ffffff', sw: 1.2, op: 0.18 });
    T(x + w / 2, y + 34, val, { fs: 27 * Math.min(1, KT), w: 700, a: 'middle', c: '#fff' });
    if (sub_) T(x + w / 2, y + 57, sub_, { fs: 16, w: 600, a: 'middle', c: '#cfe3f5', sys: true });
    if (nota) llamada(x + w / 2, y + h + 22, nota, colNota || CO.cam, 'middle');
    return h;
}
function escalaD(x, y, px, lab) {
    forma(`M${x} ${y - 6}V${y + 6}M${x + px} ${y - 6}V${y + 6}M${x} ${y}H${x + px}`, { s: INK, sw: 5, lc: 'round' });
    forma(`M${x} ${y - 6}V${y + 6}M${x + px} ${y - 6}V${y + 6}M${x} ${y}H${x + px}`, { s: CO.claro, sw: 2, lc: 'round' });
    T(x + px / 2, y - 11, lab, { fs: 15 * KT, a: 'middle', c: CO.claro, sys: true, borde: '#06111c', bw: 3 });
}

// ═════════ FONDO: EL PLANO ═════════
function fondoPlano(rejillaOp = 0.9) {
    capa('fondo', 'f' + rejillaOp, SW, SH, () => {
        rect_(0, 0, SW, SH, 0, { f: 'g:vacio' });
        let d1 = '', d2 = '';
        for (let x = 0; x <= SW; x += 50) { d1 += `M${x} 0V${SH}`; d2 += `M${x + 25} 0V${SH}`; }
        for (let y = 0; y <= SH; y += 50) { d1 += `M0 ${y}H${SW}`; d2 += `M0 ${y + 25}H${SW}`; }
        forma(d2, { s: '#16304a', sw: 0.7, op: rejillaOp });
        forma(d1, { s: '#1d3a55', sw: 1, op: rejillaOp });
        // estrellas tenues: es un plano «del espacio», sin nada material salvo las fuentes
        const k = gen(5);
        for (let i = 0; i < 70; i++) disco(k() * SW, k() * SH, 0.5 + k() * 0.9, '#cfe4f7', 0.12 + k() * 0.25);
    });
}

// ═════════ CARGAS ═════════
const radioCarga = (q) => 12.5 + 2.4 * Math.sqrt(Math.abs(q));
function cargaD(x, y, q, o = {}) {
    const r = o.r || radioCarga(q), pos = q > 0;
    circ_(x, y, r * 2.7, { f: pos ? 'g:haloP' : 'g:haloN' });
    circ_(x + 2, y + 4, r, { f: INK, op: 0.55 });
    circ_(x, y, r, { f: pos ? 'g:pos' : 'g:neg', s: INK, sw: 2.5 });
    // luz reflejada abajo a la derecha y brillo arriba a la izquierda
    forma(`M${x + r * 0.95 * Math.cos(0.15)} ${y + r * 0.95 * Math.sin(0.15)}A${r * 0.95} ${r * 0.95} 0 0 1 ${x + r * 0.95 * Math.cos(1.5)} ${y + r * 0.95 * Math.sin(1.5)}`, { s: '#ffffff', sw: 1.6, op: 0.32, lc: 'round' });
    elip_(x - r * 0.36, y - r * 0.42, r * 0.34, r * 0.22, { f: '#ffffff', op: 0.62 });
    disco(x - r * 0.18, y - r * 0.6, r * 0.07, '#ffffff', 0.9);
    const s = r * 0.42, w = Math.max(2.6, r * 0.17);
    const d = `M${x - s} ${y}H${x + s}` + (pos ? `M${x} ${y - s}V${y + s}` : '');
    forma(d, { s: INK, sw: w + 2.6, lc: 'round', op: 0.55 });
    forma(d, { s: '#ffffff', sw: w, lc: 'round' });
    if (o.sel) forma(E(x, y, r + 7, r + 7), { s: CO.cyan, sw: 2.2, dash: [6, 5] });
    if (o.chip) chipC(x, y + r + 20, o.chip, pos ? CO.POS : CO.NEG);
}

// ═════════ ASTROS ═════════
// Tierra con océanos, continentes, casquete, nubes, atmósfera y lado de noche
const CONTINENTES = [
    'M-0.62 -0.42C-0.5 -0.62 -0.22 -0.66 -0.12 -0.5C-0.02 -0.36 -0.2 -0.26 -0.16 -0.1C-0.12 0.05 -0.3 0.12 -0.36 0.02C-0.44 -0.1 -0.58 -0.08 -0.66 -0.2C-0.72 -0.3 -0.68 -0.36 -0.62 -0.42Z',
    'M-0.28 0.12C-0.16 0.08 -0.06 0.2 -0.1 0.36C-0.14 0.5 -0.22 0.66 -0.3 0.7C-0.36 0.6 -0.34 0.44 -0.4 0.32C-0.44 0.22 -0.36 0.14 -0.28 0.12Z',
    'M0.12 -0.6C0.3 -0.68 0.52 -0.56 0.58 -0.4C0.64 -0.26 0.5 -0.22 0.42 -0.12C0.34 -0.02 0.2 -0.1 0.14 -0.2C0.08 -0.32 0.0 -0.5 0.12 -0.6Z',
    'M0.14 -0.02C0.3 -0.06 0.44 0.04 0.46 0.2C0.48 0.36 0.36 0.52 0.24 0.56C0.14 0.44 0.16 0.3 0.08 0.2C0.02 0.1 0.06 0.02 0.14 -0.02Z',
    'M0.6 0.3C0.7 0.26 0.8 0.34 0.76 0.44C0.72 0.52 0.62 0.5 0.58 0.42C0.56 0.36 0.56 0.32 0.6 0.3Z',
];
function tierraD(x, y, r, o = {}) {
    circ_(x, y, r * 1.42, { f: 'g:atm' });
    circ_(x + 2, y + 4, r, { f: INK, op: 0.6 });
    const cuerpo = E(x, y, r, r);
    forma(cuerpo, { f: 'g:oceano', bb: [x - r, y - r, 2 * r, 2 * r] });
    recortar(cuerpo, () => {
        grupo({ x, y, s: r }, () => {
            CONTINENTES.forEach((d, i) => {
                forma(d, { f: i === 3 ? '#4cae6e' : '#3d9a5f', s: '#2b7a49', sw: 0.025 });
            });
            forma('M0.18 -0.04C0.28 -0.06 0.36 0.02 0.34 0.12C0.3 0.2 0.22 0.16 0.18 0.1C0.14 0.04 0.14 0 0.18 -0.04Z', { f: '#cdb36a', op: 0.85 });
            forma('M-0.6 -0.3C-0.52 -0.34 -0.42 -0.3 -0.44 -0.22C-0.48 -0.16 -0.56 -0.18 -0.6 -0.3Z', { f: '#cdb36a', op: 0.7 });
            forma(E(0, -0.98, 0.62, 0.2), { f: '#f4fbff', op: 0.92 });
            forma(E(0.05, 1.0, 0.5, 0.16), { f: '#f4fbff', op: 0.85 });
            const nubes = 'M-0.8 -0.1Q-0.5 -0.22 -0.2 -0.12M-0.1 -0.32Q0.2 -0.44 0.5 -0.3M-0.5 0.36Q-0.2 0.26 0.1 0.4M0.3 0.62Q0.5 0.54 0.7 0.62M0.52 -0.02Q0.7 -0.1 0.86 0.04';
            forma(nubes, { s: '#ffffff', sw: 0.085, op: 0.55, lc: 'round' });
            forma(nubes, { s: '#ffffff', sw: 0.035, op: 0.7, lc: 'round' });
        });
        forma(cuerpo, { f: 'g:noche', bb: [x - r, y - r, 2 * r, 2 * r] });
    });
    forma(cuerpo, { s: INK, sw: 2 });
    forma(E(x, y, r + 1.6, r + 1.6), { s: '#8fd8ff', sw: 1.6, op: 0.55 });
    forma(`M${x - r * 0.78} ${y - r * 0.5}A${r * 0.92} ${r * 0.92} 0 0 1 ${x - r * 0.1} ${y - r * 0.9}`, { s: '#ffffff', sw: Math.max(1.5, r * 0.07), op: 0.45, lc: 'round' });
    if (o.sel) forma(E(x, y, r + 8, r + 8), { s: CO.cyan, sw: 2.2, dash: [6, 5] });
}
function lunaD(x, y, r, o = {}) {
    circ_(x + 1.5, y + 2.5, r, { f: INK, op: 0.6 });
    const cuerpo = E(x, y, r, r);
    forma(cuerpo, { f: 'g:lunaG', bb: [x - r, y - r, 2 * r, 2 * r] });
    recortar(cuerpo, () => {
        grupo({ x, y, s: r }, () => {
            forma('M-0.5 -0.3C-0.3 -0.5 0 -0.4 0.05 -0.2C0.1 0 -0.15 0.1 -0.3 0.05C-0.5 0 -0.6 -0.15 -0.5 -0.3Z', { f: '#808b97', op: 0.75 });
            forma('M0.1 0.2C0.3 0.1 0.5 0.25 0.45 0.45C0.35 0.6 0.15 0.5 0.1 0.38C0.06 0.3 0.06 0.24 0.1 0.2Z', { f: '#8a95a0', op: 0.7 });
            [[0.35, -0.4, 0.17], [-0.25, 0.42, 0.14], [0.55, 0.05, 0.1], [-0.6, 0.15, 0.09], [0.0, 0.7, 0.08]].forEach(([a, b, c]) => {
                forma(E(a, b, c, c), { f: '#6f7a86', op: 0.75 });
                forma(`M${a - c * 0.8} ${b + c * 0.3}A${c} ${c} 0 0 0 ${a + c * 0.3} ${b + c * 0.85}`, { s: '#eef2f5', sw: 0.04, op: 0.7 });
            });
        });
        forma(cuerpo, { f: 'g:noche', bb: [x - r, y - r, 2 * r, 2 * r] });
    });
    forma(cuerpo, { s: INK, sw: 1.8 });
    elip_(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.14, { f: '#ffffff', op: 0.5 });
    if (o.sel) forma(E(x, y, r + 8, r + 8), { s: CO.cyan, sw: 2.2, dash: [6, 5] });
}
function planetaD(x, y, r, o = {}) {
    circ_(x, y, r * 1.3, { f: 'g:halo', op: 0.5 });
    circ_(x + 2, y + 3, r, { f: INK, op: 0.6 });
    const cuerpo = E(x, y, r, r);
    forma(cuerpo, { f: 'g:marte', bb: [x - r, y - r, 2 * r, 2 * r] });
    recortar(cuerpo, () => {
        grupo({ x, y, s: r }, () => {
            forma('M-0.9 -0.1Q-0.3 -0.25 0.3 -0.05T1 0', { s: '#7a3417', sw: 0.12, op: 0.5 });
            forma('M-0.9 0.3Q-0.2 0.18 0.4 0.36T1 0.32', { s: '#7a3417', sw: 0.08, op: 0.45 });
            [[0.3, -0.4, 0.14], [-0.35, 0.45, 0.12], [0.5, 0.35, 0.09]].forEach(([a, b, c]) => forma(E(a, b, c, c), { f: '#6e2c12', op: 0.6 }));
            forma(E(0, -0.97, 0.45, 0.14), { f: '#fff3ea', op: 0.9 });
        });
        forma(cuerpo, { f: 'g:noche', bb: [x - r, y - r, 2 * r, 2 * r] });
    });
    forma(cuerpo, { s: INK, sw: 2 });
    elip_(x - r * 0.38, y - r * 0.42, r * 0.24, r * 0.15, { f: '#ffffff', op: 0.45 });
    if (o.sel) forma(E(x, y, r + 8, r + 8), { s: CO.cyan, sw: 2.2, dash: [6, 5] });
}

// ═════════ LA SONDA: un punto de medida con mango, no una carga ═════════
function sondaD(x, y, o = {}) {
    const a = 0.78, ux = Math.cos(a), uy = Math.sin(a);
    // varilla y mango, abajo a la derecha
    const x1 = x + ux * 17, y1 = y + uy * 17, x2 = x + ux * 40, y2 = y + uy * 40;
    forma(`M${x1} ${y1}L${x2} ${y2}`, { s: INK, sw: 7.5, lc: 'round' });
    forma(`M${x1} ${y1}L${x2} ${y2}`, { s: '#c9d6e2', sw: 3.6, lc: 'round' });
    grupo({ x: x2, y: y2, rot: a }, () => {
        rect_(-2, -9.5, 56, 19, 8, { f: INK });
        rect_(0, -8, 52, 16, 7, { f: 'g:goma', s: INK, sw: 1.8 });
        let d = ''; for (let i = 14; i < 46; i += 5) d += `M${i} -6.5V6.5`;
        forma(d, { s: '#0c141c', sw: 1.6, op: 0.8 });
        rect_(0, -8, 9, 16, 4, { f: 'g:acero', s: INK, sw: 1.4 });
        disco(48, 0, 2.6, CO.cyan, 1, INK, 1);
        disco(48, 0, 5, CO.cyan, 0.25);
        forma(`M4 -6H48`, { s: '#ffffff', sw: 1.2, op: 0.18 });
    });
    // cabeza: aro metálico con cristal y cruz de medida
    circ_(x + 1.5, y + 3, 16.5, { f: INK, op: 0.5 });
    circ_(x, y, 13.5, { f: 'g:lente' });
    forma(E(x, y, 15, 15), { s: INK, sw: 7 });
    forma(E(x, y, 15, 15), { s: '#dfe9f2', sw: 3.6 });
    forma(`M${x - 13} ${y - 5}A14 14 0 0 1 ${x - 4} ${y - 13.5}`, { s: '#ffffff', sw: 1.6, op: 0.8, lc: 'round' });
    forma(`M${x - 8} ${y}H${x - 2.5}M${x + 2.5} ${y}H${x + 8}M${x} ${y - 8}V${y - 2.5}M${x} ${y + 2.5}V${y + 8}`, { s: '#ffffff', sw: 1.6, lc: 'round' });
    disco(x, y, 1.6, CO.cyan);
    if (o.sel) forma(E(x, y, 22, 22), { s: CO.cyan, sw: 2.2, dash: [6, 5] });
}

// ═════════ LA NAVE (modo Potencial, gravitatorio) ═════════
function naveD(x, y, ang = 0, llama = 0, o = {}) {
    grupo({ x, y, rot: ang }, () => {
        if (llama > 0.02) {
            const L = 14 + 10 * llama;
            forma(`M-15 -4.5Q${-15 - L * 0.6} -6 ${-15 - L} 0Q${-15 - L * 0.6} 6 -15 4.5Z`, { f: 'g:llama', bb: [-15 - L, -6, L, 12] });
        }
        forma('M-16 -7L-22 -14Q-20 -7 -19 -2Z', { f: '#d9493d', s: INK, sw: 1.6, lj: 'round' });
        forma('M-16 7L-22 14Q-20 7 -19 2Z', { f: '#b5372d', s: INK, sw: 1.6, lj: 'round' });
        rect_(-19, -4.5, 5, 9, 1.5, { f: '#56677a', s: INK, sw: 1.4 });
        forma('M-15 -7.5H6Q18 -6 22 0Q18 6 6 7.5H-15Z', { f: 'g:acero', s: INK, sw: 2, bb: [-15, -7.5, 37, 15], lj: 'round' });
        forma('M8 -6.6Q17 -5 21 0Q17 5 8 6.6Z', { f: '#d9493d', s: INK, sw: 1.5, lj: 'round' });
        forma('M-8 -7.5V7.5M-2 -7.5V7.5', { s: '#4d5e70', sw: 1, op: 0.7 });
        circ_(2, 0, 3.4, { f: '#7fd0ff', s: INK, sw: 1.3 });
        disco(1, -1, 1.1, '#ffffff', 0.8);
        forma('M-14 -5.5H5', { s: '#ffffff', sw: 1.2, op: 0.5 });
    });
    if (o.sel) forma(E(x, y, 26, 26), { s: CO.cyan, sw: 2, dash: [5, 5] });
}
// Masa de prueba (piedra pequeña) y carga de prueba
function masaPruebaD(x, y) {
    circ_(x + 1, y + 2, 7, { f: INK, op: 0.55 });
    forma(`M${x - 7} ${y + 1}Q${x - 6} ${y - 7} ${x + 1} ${y - 7}Q${x + 8} ${y - 5} ${x + 7} ${y + 2}Q${x + 5} ${y + 7} ${x - 1} ${y + 7}Q${x - 7} ${y + 6} ${x - 7} ${y + 1}Z`, { f: 'g:roca', s: INK, sw: 1.8, bb: [x - 7, y - 7, 14, 14] });
    disco(x - 2.5, y - 3, 1.6, '#ffffff', 0.45);
}
function cargaPruebaD(x, y) {
    circ_(x, y, 15, { f: 'g:haloP', op: 0.9 });
    circ_(x + 1, y + 2, 7.5, { f: INK, op: 0.55 });
    circ_(x, y, 7.5, { f: 'g:pos', s: INK, sw: 1.8 });
    forma(`M${x - 3.6} ${y}H${x + 3.6}M${x} ${y - 3.6}V${y + 3.6}`, { s: '#fff', sw: 1.9, lc: 'round' });
}

// ═════════ BANDEJA DE FUENTES ═════════
function bandejaD(x, y, items, m) {
    const w = 22 + items.length * 58;
    rect_(x + 3, y + 4, w, 62, 16, { f: INK, op: 0.5 });
    rect_(x, y, w, 62, 16, { f: '#0e2b45', fo: 0.94, s: '#2d6996', sw: 1.5 });
    items.forEach((it, i) => it(x + 40 + i * 58, y + 31));
    if (!m) T(x + w / 2, y + 84, i18n.t('arrastra al plano'), { fs: 15, a: 'middle', c: CO.mut, sys: true, borde: '#06111c', bw: 3 });
    return w;
}

// ═════════ LEYENDA DEL MAPA DE POTENCIAL ═════════
function leyendaPot(x, y, w, grav) {
    rect_(x - 12, y - 30, w + 24, 74, 14, { f: '#06182a', fo: 0.82, s: '#2d6996', sw: 1.2 });
    T(x, y - 10, i18n.t('Potencial'), { fs: 15, w: 700, c: CO.claro });
    rect_(x, y, w, 12, 6, { f: 'g:leyenda', s: INK, sw: 1.5 });
    const x0 = x + w / 2;
    forma(`M${x0} ${y - 3}V${y + 15}`, { s: '#ffffff', sw: 2 });
    T(x, y + 31, i18n.t('más bajo'), { fs: 15, c: CO.claro, sys: true });
    T(x0, y + 31, '0', { fs: 15, w: 700, a: 'middle', c: '#fff', sys: true });
    T(x + w, y + 31, grav ? '' : i18n.t('más alto'), { fs: 15, a: 'end', c: CO.claro, sys: true });
}

// ═════════ EL TUBO DE RAYOS CATÓDICOS (modo Lanzar) ═════════
// Placas de 10 cm separadas 4 cm (30 px por cm); pantalla 10 cm después de las placas
const TB = { x0: 190, x1: 490, yc: 262, pxc: 30, xs: 790 };
TB.yS = TB.yc - 60; TB.yI = TB.yc + 60;
const TUBO_VIDRIO = `M42 ${TB.yc - 34}Q42 ${TB.yc - 70} 78 ${TB.yc - 70}H590Q668 ${TB.yc - 70} 736 ${TB.yc - 160}Q748 ${TB.yc - 174} 778 ${TB.yc - 174}H826Q842 ${TB.yc - 174} 842 ${TB.yc - 158}V${TB.yc + 158}Q842 ${TB.yc + 174} 826 ${TB.yc + 174}H778Q748 ${TB.yc + 174} 736 ${TB.yc + 160}Q668 ${TB.yc + 70} 590 ${TB.yc + 70}H78Q42 ${TB.yc + 70} 42 ${TB.yc + 34}Z`;
function tuboFondo(tension, lineas) {
    const { x0, x1, yS, yI, yc, xs } = TB;
    fondoPlano(0.5);
    // ampolla de vidrio: cuerpo, grosor y reflejos
    forma(TUBO_VIDRIO, { f: '#0c1d2e', fo: 0.55 });
    forma(TUBO_VIDRIO, { f: 'g:vidrio', bb: [42, yc - 174, 800, 348] });
    forma(TUBO_VIDRIO, { s: INK, sw: 6 });
    forma(TUBO_VIDRIO, { s: '#6d93b3', sw: 2.2 });
    forma(TUBO_VIDRIO, { s: '#cfe4f7', sw: 0.8, op: 0.35 });
    forma(`M64 ${yc - 56}H588Q666 ${yc - 56} 734 ${yc - 146}`, { s: '#e9f4ff', sw: 3, op: 0.22, lc: 'round' });
    forma(`M120 ${yc - 60}H260`, { s: '#ffffff', sw: 2, op: 0.35, lc: 'round' });
    forma(`M80 ${yc + 58}H520`, { s: '#cfe4f7', sw: 1.4, op: 0.14, lc: 'round' });
    // zócalo con patillas a la izquierda
    rect_(14, yc - 30, 30, 60, 6, { f: 'g:zocalo', s: INK, sw: 2 });
    for (let i = 0; i < 4; i++) rect_(4, yc - 22 + i * 14, 12, 4, 2, { f: '#c9a24a', s: INK, sw: 1 });
    // cañón de electrones: filamento, rejilla y ánodos
    rect_(52, yc - 18, 28, 36, 5, { f: 'g:zocalo', s: INK, sw: 1.8 });
    circ_(80, yc, 16, { f: 'g:catodo', op: 0.85 });
    disco(80, yc, 3.6, '#fff3d6');
    rect_(86, yc - 15, 26, 30, 4, { f: 'g:acero', s: INK, sw: 1.8, bb: [86, yc - 15, 26, 30] });
    rect_(118, yc - 13, 22, 26, 4, { f: 'g:acero', s: INK, sw: 1.8, bb: [118, yc - 13, 22, 26] });
    rect_(146, yc - 11, 22, 22, 4, { f: 'g:acero', s: INK, sw: 1.8, bb: [146, yc - 11, 22, 22] });
    [[99, 15], [129, 13], [157, 11]].forEach(([cx, h]) => { forma(`M${cx} ${yc - h + 2}V${yc + h - 2}`, { s: '#ffffff', sw: 1.4, op: 0.3 }); });
    disco(168, yc, 2.6, '#0b1620', 1, INK, 1);
    forma(`M118 ${yc - 13}V${yc - 70}M146 ${yc - 11}V${yc - 70}`, { s: '#8aa0b4', sw: 1.6, op: 0.7 });
    // líneas de campo entre las placas: paralelas, de + a −
    if (lineas && tension > 0) {
        let d = '';
        for (let x = x0 + 18; x < x1; x += 30) d += `M${x} ${yS + 8}V${yI - 8}`;
        forma(d, { s: CO.LIN, sw: 1.6, op: 0.55 });
        for (let x = x0 + 18; x < x1; x += 30) [yc - 22, yc + 30].forEach(yy => forma(`M${x} ${yy + 6}L${x - 5} ${yy - 3}L${x + 5} ${yy - 3}Z`, { f: CO.LIN, op: 0.7 }));
    }
    // placas: cara de arriba, frente y canto, con sus signos; varillas hasta los bornes
    const placa = (y, g, signo, borne) => {
        forma(`M${x0} ${y}L${x0 + 8} ${y - 6}H${x1 + 8}L${x1} ${y}Z`, { f: signo > 0 ? '#ffb3aa' : '#a9d3ff', s: INK, sw: 1.6, lj: 'round' });
        forma(`M${x1} ${y}L${x1 + 8} ${y - 6}V${y + 8}L${x1} ${y + 14}Z`, { f: signo > 0 ? '#7d1a12' : '#103a70', s: INK, sw: 1.6, lj: 'round' });
        rect_(x0 + 2, y + 4, x1 - x0, 14, 3, { f: INK, op: 0.45 });
        rect_(x0, y, x1 - x0, 14, 2.5, { f: 'g:' + g, s: INK, sw: 2 });
        forma(`M${x0 + 4} ${y + 3}H${x1 - 4}`, { s: '#ffffff', sw: 1.2, op: 0.45 });
        let s = '';
        for (let i = 0; i < 9; i++) { const cx = x0 + 22 + i * 32; s += `M${cx - 4} ${y + 7}H${cx + 4}` + (signo > 0 ? `M${cx} ${y + 3}V${y + 11}` : ''); }
        forma(s, { s: '#ffffff', sw: 2, lc: 'round' });
        const xv = x0 + 30, yb = borne;
        forma(`M${xv} ${y + (signo > 0 ? 0 : 14)}V${yb}`, { s: INK, sw: 5 });
        forma(`M${xv} ${y + (signo > 0 ? 0 : 14)}V${yb}`, { s: '#c9d6e2', sw: 2.4 });
        circ_(xv, yb, 7, { f: 'g:acero', s: INK, sw: 1.8, bb: [xv - 7, yb - 7, 14, 14] });
        disco(xv, yb, 2.4, signo > 0 ? CO.POS : CO.NEG, 1, INK, 1);
    };
    placa(yS - 14, 'placaP', 1, yc - 88);
    placa(yI, 'placaN', -1, yc + 88);
    T(x0 + 44, yc - 82, '+' + miles(tension) + ' V', { fs: 16, w: 700, c: CO.POS, borde: '#06111c', bw: 3.5 });
    T(x0 + 44, yc + 94, '0 V', { fs: 16, w: 700, c: CO.NEG, borde: '#06111c', bw: 3.5 });
    // pantalla fluorescente con cuadrícula en cm
    rect_(xs + 3, yc - 146, 18, 296, 5, { f: INK, op: 0.5 });
    rect_(xs, yc - 148, 18, 296, 5, { f: 'g:fosforo', s: INK, sw: 2, bb: [xs, yc - 148, 18, 296] });
    let g = '';
    for (let k = -4; k <= 4; k++) g += `M${xs + 2} ${yc + k * TB.pxc}H${xs + (k === 0 ? 18 : 10)}`;
    forma(g, { s: '#7df0bf', sw: 1.2, op: 0.55 });
    forma(`M${xs + 4} ${yc - 144}V${yc + 144}`, { s: '#ffffff', sw: 1.2, op: 0.18 });
}

// ═════════ «LO MISMO CON g»: piedra lanzada en horizontal ═════════
function recuadroG(x, y, t01) {
    const w = 300, h = 86;
    rect_(x + 3, y + 4, w, h, 14, { f: INK, op: 0.5 });
    rect_(x, y, w, h, 14, { f: '#06182a', fo: 0.9, s: '#2d6996', sw: 1.5 });
    recortar(R(x, y, w, h, 14), () => {
        forma(`M${x} ${y + 30}H${x + 54}V${y + h}H${x}Z`, { f: 'g:roca', bb: [x, y + 30, 54, h - 30] });
        forma(`M${x} ${y + 30}H${x + 54}`, { s: '#8aa0b4', sw: 2 });
        forma(`M${x + 8} ${y + 44}l10 6M${x + 26} ${y + 58}l12 -4M${x + 12} ${y + 72}l8 5`, { s: '#26333f', sw: 1.4 });
        forma(`M${x + 54} ${y + h}H${x + 160}`, { s: '#2b4a33', sw: 4 });
    });
    rect_(x, y, w, h, 14, { s: '#2d6996', sw: 1.5 });
    const P = (u) => [x + 54 + 92 * u, y + 24 + 56 * u * u];
    let d = ''; for (let i = 0; i <= 20; i++) { const [a, b] = P(i / 20); d += (i ? 'L' : 'M') + a + ' ' + b; }
    forma(d, { s: CO.CAMPO, sw: 2.2, dash: [4, 4], op: 0.9 });
    for (let i = 0; i < 3; i++) flecha(x + 86 + i * 24, y + 10, x + 86 + i * 24, y + 30, CO.CAMPO, 1.8, 6);
    T(x + 70, y + 20, 'g', { fs: 15, w: 700, c: CO.CAMPO, fija: true });
    const [px, py] = P(limita(t01, 0, 1));
    circ_(px, py, 5.5, { f: '#c9d3dc', s: INK, sw: 1.5 });
    T(x + 166, y + 30, i18n.t('Lo mismo con g'), { fs: 15, w: 700, c: CO.txt });
    T(x + 166, y + 52, i18n.t('piedra lanzada'), { fs: 15, c: CO.mut, sys: true });
    T(x + 166, y + 72, i18n.t('en horizontal'), { fs: 15, c: CO.mut, sys: true });
}

// Piensa y comprueba: número en su círculo
function numeroPiensa(x, y, n) {
    disco(x, y, 10, THEME.piensaTit, 1, THEME.fun ? INK : null, 2);
    T(x, y + 4.6, String(n), { fs: 13, w: 700, a: 'middle', c: THEME.piensaNum, fija: true });
}
