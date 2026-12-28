// Microscope
import * as T from 'three';
import { type Atelier, type Etiquette, VERT, etat } from './etat';
import { caster, nb, refresh, view } from './moteur';
import { $ } from '../commun/dom';
import { type Ecran, ecran } from '../commun/ecran';
import { type P3, V3, mesh } from '../commun/formes';

let ob = 4,
  fo = 0.15,
  lum = 0.8,
  sp = 'oignon',
  col = false,
  ox = 0,
  oy = 0,
  dg: [number, number, number, number] | null = null,
  tex!: Ecran,
  CT: Record<number, number> = { 4: 0.5, 10: 0.38, 40: 0.62 };
const FD: Record<number, number> = { 4: 4500, 10: 1800, 40: 450 },
  RV = 2.2,
  N = 640,
  rnd = (a: number, b: number) => {
    const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
interface Tissu {
  n: string;
  w: number;
  h: number;
}
const SP: Record<string, Tissu> = {
  oignon: { n: "Peau d'oignon", w: 80, h: 300 },
  elodee: { n: "Feuille d'élodée", w: 45, h: 120 },
};
const wx = (s: Tissu, i: number, y: number) => i * s.w + s.w * 0.1 * Math.sin(y / (s.h * 0.21) + i * 1.9);
const draw = (c: CanvasRenderingContext2D) => {
  const s = SP[sp],
    fd = FD[ob],
    k = N / fd,
    big = document.createElement('canvas');
  big.width = big.height = N;
  const g = big.getContext('2d')!,
    v = lum;
  g.fillStyle = col ? '#f6e3a6' : sp === 'elodee' ? '#eaf5dc' : '#f7f7ee';
  g.fillRect(0, 0, N, N);
  const i0 = Math.floor((ox - fd / 2) / s.w) - 1,
    i1 = Math.ceil((ox + fd / 2) / s.w) + 1,
    j0 = Math.floor((oy - fd / 2) / s.h) - 1,
    j1 = Math.ceil((oy + fd / 2) / s.h) + 1;
  for (let i = i0; i <= i1; i++)
    for (let j = j0; j <= j1; j++) {
      const x = (i * s.w - ox) * k + N / 2,
        y = ((j + (i & 1) * 0.5 + rnd(i, 3) * 0.2) * s.h - oy) * k + N / 2,
        w = s.w * k,
        h = s.h * k;
      g.strokeStyle = col ? '#a8641c' : sp === 'elodee' ? '#5a8a3c' : '#8c9a8e';
      g.lineWidth = Math.max(0.7, 3.5 * k);
      {
        const Y0 = j * s.h + ((i & 1) * 0.5 + rnd(i, 3) * 0.2) * s.h,
          P = (a: number, b: number): [number, number] => [
            (wx(s, a, b) - ox) * k + N / 2,
            (b - oy) * k + N / 2,
          ],
          sl = (rnd(i, j + 9) - 0.5) * s.h * 0.14;
        g.beginPath();
        for (let e = 0; e <= 6; e++) g[e ? 'lineTo' : 'moveTo'](...P(i, Y0 + (s.h * e) / 6));
        g.moveTo(...P(i, Y0 + sl));
        g.quadraticCurveTo(x + w / 2, y + sl * k * 0.2, ...P(i + 1, Y0 - sl));
        g.stroke();
      }
      if (ob === 4 && sp === 'elodee') {
        g.fillStyle = 'rgba(80,150,60,.35)';
        g.fillRect(x, y, w, h);
        continue;
      }
      if (sp === 'elodee') {
        g.fillStyle = '#4f9a35';
        for (let m = 0; m < 18; m++) {
          const a = rnd(i * 31 + m, j),
            e = m % 4;
          g.beginPath();
          g.ellipse(
            x + (e === 0 ? 0.1 : e === 1 ? 0.9 : a * 0.8 + 0.1) * w,
            y + (e === 2 ? 0.05 : e === 3 ? 0.95 : a * 0.9 + 0.05) * h,
            3.2 * k,
            2.4 * k,
            a * 3,
            0,
            7,
          );
          g.fill();
        }
      }
      const nx = x + (0.2 + rnd(i, j) * 0.6) * w,
        ny = y + (0.25 + rnd(j, i) * 0.5) * h;
      g.fillStyle = col ? '#8a3f12' : sp === 'elodee' ? 'rgba(150,175,120,.8)' : 'rgba(140,150,140,.55)';
      g.beginPath();
      g.ellipse(nx, ny, Math.max(1, 9 * k), Math.max(1, 11 * k), 0, 0, 7);
      g.fill();
      if (ob === 40) {
        g.fillStyle = col ? '#5e2608' : 'rgba(100,110,100,.7)';
        g.beginPath();
        g.arc(nx + 2 * k, ny - 2 * k, 2.4 * k, 0, 7);
        g.fill();
      }
    }
  const bl = Math.min(1, Math.abs(fo - CT[ob]) * (ob === 40 ? 7 : ob === 10 ? 4 : 2.4)),
    d = Math.max(8, Math.round(N / (1 + bl * bl * 60))),
    t = document.createElement('canvas');
  t.width = t.height = d;
  const q2 = t.getContext('2d')!;
  q2.imageSmoothingQuality = 'high';
  q2.drawImage(big, 0, 0, d, d);
  c.fillStyle = '#0a0f1c';
  c.fillRect(0, 0, N, N);
  c.save();
  c.beginPath();
  c.arc(N / 2, N / 2, N / 2 - 6, 0, 7);
  c.clip();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(t, 0, 0, N, N);
  c.fillStyle = v < 0.75 ? `rgba(0,0,0,${(0.75 - v) * 1.2})` : `rgba(255,255,255,${(v - 0.75) * 2.4})`;
  c.fillRect(0, 0, N, N);
  c.restore();
  return bl;
};
let bl = 1;
const net = () => bl < 0.12 && ob >= 10,
  toW = (x: number, y: number): P3 => [((x - ox) / FD[ob]) * 2 * RV, (-(y - oy) / FD[ob]) * 2 * RV, 0.05];
const LM: Etiquette[] = [
  {
    n: 'Paroi',
    p: [0, 0, 0],
    o: [-2.6, 1.7, 0],
    i: "Enveloppe rigide faite de cellulose. Les cellules animales n'en ont pas.",
    when: net,
  },
  { n: 'Noyau', p: [0, 0, 0], o: [2.6, 1.7, 0], i: "Contient l'ADN de la cellule.", when: net },
  {
    n: 'Vacuole',
    p: [0, 0, 0],
    o: [2.6, -1.7, 0],
    i: "Grande poche d'eau qui occupe presque toute la cellule.",
    when: net,
  },
];
const maj = () => {
  tex.d();
  const s = SP[sp],
    i = Math.round(ox / s.w - 0.5),
    j = Math.round(oy / s.h - 0.5 - (i & 1) * 0.5 - rnd(i, 3) * 0.2),
    x = i * s.w,
    y = (j + (i & 1) * 0.5 + rnd(i, 3) * 0.2) * s.h;
  LM[0].p = toW(wx(s, i, y + s.h * 0.5), y + s.h * 0.5);
  LM[1].p = toW(x + (0.2 + rnd(i, j) * 0.6) * s.w, y + (0.25 + rnd(j, i) * 0.5) * s.h);
  LM[2].p = toW(x + s.w * 0.5, y + s.h * 0.86);
  LM.forEach((l) => {
    const r = Math.hypot(l.p[0], l.p[1]);
    if (r > RV * 0.95) {
      l.p[0] *= (RV * 0.95) / r;
      l.p[1] *= (RV * 0.95) / r;
    }
  });
  etat.dirty = true;
};
const nettete = () =>
  nb(
    bl < 0.12
      ? ob === 4
        ? "<b>Image nette</b>Passez à l'objectif supérieur pour voir l'intérieur des cellules."
        : "<b>Image nette</b>Touchez une étiquette, ou glissez l'image pour explorer."
      : '<b>Image floue</b>Tournez doucement la vis de mise au point.',
  );
const microscope: Atelier = {
  n: 'Microscope',
  ...VERT,
  ar: 1.25,
  build(r) {
    tex = ecran(N, N, (c) => {
      bl = draw(c);
    });
    mesh(new T.CircleGeometry(RV, 72), tex.m, [0, 0, 0], r);
    mesh(new T.TorusGeometry(RV + 0.07, 0.13, 16, 90), 0x1b2333, [0, 0, 0], r);
    maj();
  },
  labels: () => LM,
  enter() {
    view(0, 0, 8.4, [0, 0, 0]);
  },
  panel() {
    return `<h1>Microscope</h1><div class="row">${Object.entries(SP)
      .map(([k, v]) => `<button data-a="sp" data-v="${k}" aria-pressed="${sp === k}">${v.n}</button>`)
      .join(
        '',
      )}</div><h2>Objectif</h2><div class="row">${[4, 10, 40].map((k) => `<button data-a="ob" data-v="${k}" aria-pressed="${ob === k}">× ${k}</button>`).join('')}</div><label>Mise au point<input type="range" id="rfo" data-i="fo" min="0" max="1" step="0.005" value="${fo}"></label><label>Lumière<input type="range" id="rlu" data-i="lum" min="0.2" max="1" step="0.02" value="${lum}"></label><div class="row"><button data-a="col" aria-pressed="${col}">Ajouter l'eau iodée</button></div><div class="info" id="info">${nettete()}</div><p>Commencez toujours par le plus petit objectif. L'eau iodée colore le noyau. Grossissement total : × ${ob * 10}.</p>`;
  },
  act: {
    sp(k) {
      sp = k;
      col = false;
      ox = oy = 0;
      maj();
      refresh();
    },
    ob(k) {
      ob = +k;
      maj();
      refresh();
    },
    fo(v) {
      fo = +v;
      maj();
      $('info').innerHTML = nettete();
    },
    lum(v) {
      lum = +v;
      maj();
    },
    col() {
      col = !col;
      maj();
      refresh();
    },
  },
  down() {
    const q = caster.ray.intersectPlane(new T.Plane(V3(0, 0, 1), 0), V3());
    if (!q || q.length() > RV) return true;
    dg = [q.x, q.y, ox, oy];
    return true;
  },
  move() {
    const q = caster.ray.intersectPlane(new T.Plane(V3(0, 0, 1), 0), V3());
    if (!q || !dg) return;
    const k = FD[ob] / 2 / RV;
    ox = Math.max(-2e4, Math.min(2e4, dg[2] - (q.x - dg[0]) * k));
    oy = Math.max(-2e4, Math.min(2e4, dg[3] + (q.y - dg[1]) * k));
    maj();
  },
  up() {
    dg = null;
  },
};

export { microscope };
