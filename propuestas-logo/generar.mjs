// Genera las propuestas de logo de Amapola (SVG) y una hoja para compararlas.
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;

// Pétalos orgánicos: cada uno es una mancha en coordenadas polares con el borde ondulado.
function rnd(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
const f = n => n.toFixed(1);

// Curva suave (Catmull-Rom) por una lista de puntos.
function smooth(pts, closed = true) {
  const n = pts.length, P = i => pts[(i + n) % n];
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}

function petal({ deg, w, R, seed, amp = 2.6, waves = 3.5, lean = 0 }) {
  const r = rnd(seed), phase = r() * 6.28, a0 = (deg * Math.PI) / 180, W = (w * Math.PI) / 180;
  const pts = [];
  for (let t = -1; t <= 1.0001; t += 0.08) {
    const fall = 1 - 0.5 * Math.abs(t) ** 2.6;
    const rr = R * fall * (1 + lean * t) + amp * Math.sin(t * Math.PI * waves + phase) * (1 - t * t * .6);
    const th = a0 + t * W;
    pts.push([Math.cos(th) * rr, Math.sin(th) * rr]);
  }
  pts.push([Math.cos(a0 + W * 0.7) * R * .12, Math.sin(a0 + W * 0.7) * R * .12]);
  pts.push([Math.cos(a0 - W * 0.7) * R * .12, Math.sin(a0 - W * 0.7) * R * .12]);
  return smooth(pts);
}

// Cuatro pétalos grandes y desiguales (como la referencia), y una copa interior más oscura.
const OUTER = [
  { deg: -62, w: 60, R: 95, seed: 3, lean: .06 },
  { deg: 22, w: 58, R: 90, seed: 9, lean: -.08 },
  { deg: 112, w: 62, R: 93, seed: 21, lean: .05 },
  { deg: 196, w: 60, R: 91, seed: 33, lean: -.05 },
];
const INNER = [
  { deg: -20, w: 52, R: 54, seed: 5, amp: 1.8 },
  { deg: 68, w: 55, R: 52, seed: 15, amp: 1.8 },
  { deg: 158, w: 52, R: 55, seed: 27, amp: 1.8 },
  { deg: 246, w: 54, R: 51, seed: 39, amp: 1.8 },
];

function fringe(n, r0, r1, tip, color, seed = 7) {
  const r = rnd(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (r() - .5) * .1;
    const len = r1 + (r() - .5) * 7;
    const x2 = Math.cos(a) * len, y2 = Math.sin(a) * len;
    s += `<line x1="${f(Math.cos(a) * r0)}" y1="${f(Math.sin(a) * r0)}" x2="${f(x2)}" y2="${f(y2)}"/><circle cx="${f(x2)}" cy="${f(y2)}" r="${(tip * (0.8 + r() * .5)).toFixed(2)}"/>`;
  }
  return `<g stroke="${color}" stroke-width="2" stroke-linecap="round" fill="${color}">${s}</g>`;
}
const center = (c, n = 34) => `<circle r="22" fill="${c}"/>${fringe(n, 18, 31, 2.1, c)}`;
const ring28 = c => `<circle r="17" fill="${c}"/>${Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2 - Math.PI / 2; return `<circle cx="${f(Math.cos(a) * 27)}" cy="${f(Math.sin(a) * 27)}" r="2.5" fill="${c}"/>`; }).join('')}`;
const layer = (list, fills, extra = '') => list.map((p, i) => `<path d="${petal(p)}" fill="${fills[i % fills.length]}" ${extra}/>`).join('');
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200">${body}</svg>`;

const designs = {
  clasica: {
    name: 'Clásica',
    desc: 'La más cercana a tu referencia: rojo intenso, copa más oscura y centro con estambres.',
    svg: svg(`${layer([OUTER[1], OUTER[3], OUTER[0], OUTER[2]], ['#d0261b'])}${layer(INNER, ['#a11b12'])}${center('#141010')}`),
  },
  pastel: {
    name: 'Pastel',
    desc: 'El mismo dibujo con los rojos suaves de la app.',
    svg: svg(`${layer([OUTER[1], OUTER[3]], ['#e3736d'])}${layer([OUTER[0], OUTER[2]], ['#ef8d87'])}${layer(INNER, ['#c9544e'])}${center('#221b1c')}`),
  },
  ciclo: {
    name: 'Ciclo',
    desc: 'Los estambres son 28 puntitos alrededor del centro, como los días del ciclo.',
    svg: svg(`${layer([OUTER[1], OUTER[3]], ['#e3736d'])}${layer([OUTER[0], OUTER[2]], ['#ef8d87'])}${layer(INNER, ['#c9544e'])}${ring28('#221b1c')}`),
  },
  simple: {
    name: 'Simple',
    desc: 'Un solo rojo, pétalos separados por líneas blancas y centro negro. Se ve bien hasta en tamaño muy pequeño.',
    svg: svg(`${layer([OUTER[1], OUTER[3], OUTER[0], OUTER[2]], ['#e8746d'], 'stroke="#fff" stroke-width="4" stroke-linejoin="round"')}<circle r="25" fill="#221b1c"/>${Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return `<circle cx="${f(Math.cos(a) * 33)}" cy="${f(Math.sin(a) * 33)}" r="3.2" fill="#221b1c"/>`; }).join('')}`),
  },
};

for (const [k, d] of Object.entries(designs)) fs.writeFileSync(`${dir}/${k}.svg`, d.svg + '\n');

const card = (k, d, i) => `<div class="card">
  <div class="tag">${i + 1}. ${d.name}</div>
  <div class="big">${d.svg}</div>
  <div class="uses">
    <div class="home"><div class="icon">${d.svg}</div><span>Amapola</span></div>
    <div class="word">${d.svg}<b>Amapola</b></div>
    <div class="tiny">${d.svg}${d.svg}</div>
  </div>
  <p>${d.desc}</p>
</div>`;
fs.writeFileSync(`${dir}/hoja.html`, `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&family=Fraunces:opsz,wght@9..144,600&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;background:#fff1ef;font:16px/1.45 Figtree,sans-serif;color:#221b1c;width:1000px;padding:36px}
h1{font:600 34px Fraunces,serif;margin:0 0 4px}.sub{margin:0 0 24px;color:#6f6264}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.card{background:#fff;border-radius:24px;padding:22px;box-shadow:0 8px 24px rgb(34 27 28/.06)}
.tag{font:600 24px Fraunces,serif}
.big{width:230px;height:230px;margin:10px auto 14px}.big svg{width:100%;height:100%}
.uses{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px;border-radius:16px;background:#f6efee}
.home{display:grid;justify-items:center;gap:4px;font-size:12px;font-weight:600}
.icon{width:64px;height:64px;border-radius:18px;background:#fff;display:grid;place-items:center;box-shadow:0 2px 8px rgb(0 0 0/.12)}.icon svg{width:50px;height:50px}
.word{display:flex;align-items:center;gap:8px}.word svg{width:34px;height:34px}.word b{font:600 24px Fraunces,serif}
.tiny{display:flex;gap:8px;align-items:center}.tiny svg:first-child{width:24px;height:24px}.tiny svg:last-child{width:16px;height:16px}
.card p{margin:12px 2px 0;color:#6f6264}
</style></head><body><h1>Propuestas de logo para Amapola</h1><p class="sub">Cada una en grande, como ícono en el celular, junto al nombre y en tamaño pequeño.</p>
<div class="grid">${Object.entries(designs).map(([k, d], i) => card(k, d, i)).join('')}</div></body></html>`);
console.log('ok');
