// Réactions chimiques
import * as T from 'three';
import { type Atelier, JAUNE, store } from './etat';
import { narrow, pret, refresh, view } from './moteur';
import { $, calm } from '../commun/dom';
import { boxG, cyl, mat, mesh, sph, verre } from '../commun/formes';

/** Réactif : nom, formule, couleur, solide. */
const RE: Record<string, [string, string, number, number?]> = {
  hcl: ['Acide chlorhydrique', 'HCl dilué', 0xe8f3fa],
  naoh: ['Soude', 'NaOH dilué', 0xe8f3fa],
  cu: ['Sulfate de cuivre', 'CuSO₄', 0x3f9bea],
  fe: ['Chlorure de fer III', 'FeCl₃', 0xe0952b],
  ag: ["Nitrate d'argent", 'AgNO₃', 0xeef4f7],
  sel: ['Eau salée', 'NaCl', 0xeef6fa],
  craie: ['Craie', 'CaCO₃', 0xffffff, 1],
  zn: ['Zinc', 'Zn', 0x8b98a5, 1],
  bic: ['Bicarbonate', 'NaHCO₃', 0xffffff, 1],
  amidon: ["Empois d'amidon", 'amidon', 0xf3f1e6],
  iode: ['Eau iodée', 'I₂', 0xc9781f],
  glu: ['Glucose', 'C₆H₁₂O₆', 0xeef6fa],
  lac: ['Lactose', 'C₁₂H₂₂O₁₁', 0xeef6fa],
  sac: ['Saccharose', 'C₁₂H₂₂O₁₁', 0xeef6fa],
  feh: ['Liqueur de Fehling', 'Cu²⁺ basique', 0x1c4fc4],
};
// c couleur finale, p précipité, g gaz, d dépôt, h échauffement, ch chauffage nécessaire
interface Resultat {
  t: string;
  e: string;
  i: string;
  c: number;
  p?: number;
  g?: number;
  h?: number;
  ch?: number;
  /** mélange inconnu */
  n?: number;
}
interface Flacon {
  g: T.Group;
  liq: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
}
const RX: Record<string, Resultat> = {
  'hcl+naoh': {
    t: 'Neutralisation',
    e: 'HCl + NaOH → NaCl + H₂O',
    i: "L'acide et la base donnent de l'eau salée. Le bécher s'échauffe.",
    c: 0xe8f3fa,
    h: 1,
  },
  'hcl+craie': {
    t: 'La craie mousse',
    e: 'CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂',
    i: "Le gaz est du dioxyde de carbone : il trouble l'eau de chaux.",
    c: 0xeaf3f7,
    g: 1,
  },
  'hcl+bic': {
    t: 'Effervescence',
    e: 'NaHCO₃ + HCl → NaCl + H₂O + CO₂',
    i: 'Dégagement rapide de dioxyde de carbone.',
    c: 0xe8f3fa,
    g: 1,
  },
  'hcl+zn': {
    t: 'Un gaz se dégage',
    e: 'Zn + 2 HCl → ZnCl₂ + H₂',
    i: "C'est du dihydrogène, un gaz inflammable. En vrai, jamais de flamme à proximité.",
    c: 0xe8f0f4,
    g: 1,
  },
  'cu+naoh': {
    t: 'Précipité bleu',
    e: 'Cu²⁺ + 2 HO⁻ → Cu(OH)₂',
    i: "Ce solide bleu gélatineux prouve la présence d'ions cuivre II.",
    c: 0xa9d2f2,
    p: 0x3f8fe0,
  },
  'fe+naoh': {
    t: 'Précipité rouille',
    e: 'Fe³⁺ + 3 HO⁻ → Fe(OH)₃',
    i: "Ce solide rouille prouve la présence d'ions fer III.",
    c: 0xecc79a,
    p: 0xa8481c,
  },
  'ag+sel': {
    t: 'Précipité blanc',
    e: 'Ag⁺ + Cl⁻ → AgCl',
    i: "Prouve la présence d'ions chlorure. Il noircit à la lumière.",
    c: 0xeef2f4,
    p: 0xffffff,
  },
  'ag+hcl': {
    t: 'Précipité blanc',
    e: 'Ag⁺ + Cl⁻ → AgCl',
    i: "L'acide chlorhydrique contient aussi des ions chlorure.",
    c: 0xeef2f4,
    p: 0xffffff,
  },
  'cu+zn': {
    t: 'Du cuivre apparaît',
    e: 'Cu²⁺ + Zn → Cu + Zn²⁺',
    i: 'Le bleu pâlit et un dépôt rouge de cuivre couvre le zinc.',
    c: 0xcfe6f5,
    p: 0xa84a2a,
  },
  'amidon+iode': {
    t: 'Bleu nuit',
    e: 'amidon + I₂ → complexe bleu-noir',
    i: "Test de l'amidon, très utilisé en SVT pour suivre la digestion.",
    c: 0x141a4a,
  },
  'glu+feh': {
    t: 'Précipité rouge brique',
    e: 'glucose + 2 Cu²⁺ → Cu₂O (à chaud)',
    i: 'Le glucose est un sucre réducteur.',
    c: 0xc9603a,
    p: 0xa8321c,
    ch: 1,
  },
  'lac+feh': {
    t: 'Précipité rouge brique',
    e: 'lactose + 2 Cu²⁺ → Cu₂O (à chaud)',
    i: 'Le lactose, sucre du lait, est lui aussi réducteur.',
    c: 0xc9603a,
    p: 0xa8321c,
    ch: 1,
  },
  'sac+feh': {
    t: 'Rien ne se passe',
    e: 'saccharose + Fehling : test négatif',
    i: "Le saccharose, sucre de table, n'est pas réducteur. Un test négatif est aussi un résultat.",
    c: 0x1c4fc4,
    ch: 1,
  },
};
const find = (a: string, b: string): Resultat | undefined => RX[a + '+' + b] || RX[b + '+' + a];
let a: string | null = null,
  b: string | null = null,
  phase = 0,
  t = 0,
  res: Resultat | null = null,
  L!: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
  Pg!: T.Group,
  bub: T.Mesh[] = [],
  flk: Flacon[] = [],
  hot!: T.Mesh,
  note: string | null = null;
const flask = (g: T.Group): Flacon => {
  const p = [
    [0, 0],
    [0.42, 0],
    [0.45, 0.06],
    [0.15, 0.72],
    [0.15, 1],
    [0.19, 1.02],
  ].map(([x, y]) => new T.Vector2(x, y));
  mesh(new T.LatheGeometry(p, 36), verre(), [0, 0, 0], g).renderOrder = 5;
  const m = mesh(
    new T.LatheGeometry(
      [
        [0, 0.02],
        [0.39, 0.02],
        [0.42, 0.07],
        [0.28, 0.38],
        [0, 0.38],
      ].map(([x, y]) => new T.Vector2(x, y)),
      36,
    ),
    mat(0xffffff, { transparent: true, opacity: 0.93 }),
    [0, 0, 0],
    g,
  );
  return { g, liq: m };
};
const reset = () => {
  a = b = res = note = null;
  phase = 0;
  L.visible = Pg.visible = hot.visible = false;
  bub.forEach((x) => (x.visible = false));
  flk.forEach((f, i) => {
    f.g.visible = false;
    f.g.position.set(i ? 1.75 : -1.75, 0, 0.2);
    f.g.rotation.z = 0;
  });
};
const show = (i: number, k: string) => {
  flk[i].g.visible = true;
  flk[i].liq.material.color.set(RE[k][2]);
};
/** Premier grain du dépôt : tous partagent sa matière. */
const grains = () => Pg.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
const reactions: Atelier = {
  n: 'Réactions',
  ...JAUNE,
  pmin: 0.02,
  ar: 1.2,
  build(r) {
    mesh(boxG(7, 0.2, 3.4), mat(0xffffff, { roughness: 0.2 }), [0, -0.1, 0], r);
    mesh(boxG(1.5, 0.3, 1.5), 0x12463c, [0, 0.15, 0], r);
    mesh(cyl(0.6, 0.6, 0.05, 40), 0x1b2333, [0, 0.32, 0], r);
    hot = mesh(cyl(0.61, 0.61, 0.052, 40), new T.MeshBasicMaterial({ color: 0xff5a1f }), [0, 0.321, 0], r);
    const y = 0.35;
    mesh(cyl(0.6, 0.6, 1.4, 48, true), verre(), [0, y + 0.7, 0], r).renderOrder = 6;
    const rm = mesh(new T.TorusGeometry(0.6, 0.022, 8, 48), verre(), [0, y + 1.4, 0], r);
    rm.rotation.x = Math.PI / 2;
    const lg = cyl(0.565, 0.565, 1, 48);
    lg.translate(0, 0.5, 0);
    L = mesh(lg, mat(0xffffff, { transparent: true, opacity: 0.8, roughness: 0.1 }), [0, y + 0.02, 0], r);
    Pg = new T.Group();
    for (let i = 0; i < 260; i++) {
      const q = Math.sqrt(Math.random()) * 0.52,
        w = Math.random() * 6.28,
        m = mesh(
          new T.IcosahedronGeometry(0.035 + Math.random() * 0.03, 0),
          mat(0xffffff, { roughness: 0.9 }),
          [Math.cos(w) * q, 0, Math.sin(w) * q],
          Pg,
        );
      m.castShadow = false;
      m.userData = { y1: y + 0.05 + Math.random() * 0.2 * (1.2 - q), y0: y + 0.3 + Math.random() * 0.45 };
      if (i) m.material = grains().material;
    }
    r.add(Pg);
    for (let i = 0; i < 60; i++) {
      const m = mesh(
        sph(0.02 + Math.random() * 0.028, 10),
        new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
        [0, 0, 0],
        r,
      );
      m.renderOrder = 4;
      m.userData = {
        q: Math.random() * 0.5,
        w: Math.random() * 6.28,
        u: Math.random(),
        v: 0.5 + Math.random(),
      };
      bub.push(m);
    }
    for (let i = 0; i < 2; i++) {
      const g = new T.Group();
      r.add(g);
      flk.push(flask(g));
    }
    reset();
  },
  enter() {
    view(0.0, 0.2, 6.6, [0, 0.95, 0]);
    if (a) show(0, a);
    if (b) show(1, b);
  },
  panel() {
    return `<h1>Créer une réaction</h1><p>Choisissez deux réactifs. Après le premier, un contour vert montre ceux qui sont prévus avec lui.</p><div class="rea">${Object.entries(
      RE,
    )
      .map(
        ([k, v]) =>
          `<button data-a="take" data-v="${k}" class="${a && !b && find(a, k) ? 'ok' : ''}" aria-pressed="${k === a || k === b}">${v[0]}<br><small>${v[1]}</small></button>`,
      )
      .join(
        '',
      )}</div><div class="row"><button class="big" data-a="mix" ${a && b && !phase ? '' : 'disabled'}>Mélanger</button><button data-a="clean">Laver le bécher</button></div><div class="info" id="info">${note || '<b>Bécher vide</b>Gants, lunettes et blouse sont obligatoires.'}</div>`;
  },
  act: {
    take(k) {
      if (phase) reset();
      if (k === a) {
        a = b;
        b = null;
      } else if (k === b) b = null;
      else if (!a) a = k;
      else b = k;
      flk.forEach((f) => (f.g.visible = false));
      if (a) show(0, a);
      if (b) show(1, b);
      note =
        a && b
          ? `<b>${RE[a][0]} et ${RE[b][0].toLowerCase()}</b>Que va-t-il se passer ? Faites une hypothèse, puis mélangez.`
          : null;
      refresh();
    },
    clean() {
      reset();
      refresh();
    },
    mix() {
      if (!a || !b) return;
      if (!pret('gants', 'lunettes', 'blouse')) return;
      res = find(a, b) || {
        n: 1,
        t: 'Mélange pas encore prévu',
        e: RE[a][1] + ' + ' + RE[b][1],
        i: "Le prototype ne connaît pas ce résultat, il ne l'invente donc pas. À ajouter avec un professeur.",
        c: new T.Color(RE[a][2]).lerp(new T.Color(RE[b][2]), 0.5).getHex(),
      };
      if (!res.n) {
        const m = store.get<string[]>('mel', []);
        if (!m.includes(res.t)) store.set('mel', [...m, res.t]);
      }
      phase = 1;
      t = 0;
      L.visible = true;
      L.scale.y = 0.01;
      note = `<b>Observez</b>${res.ch ? 'La plaque chauffe le mélange.' : 'Le mélange est versé.'}`;
      refresh();
      if (narrow()) $('info').scrollIntoView({ block: 'nearest' });
    },
  },
  tick(dt) {
    if (!phase || !res || !a || !b) return false;
    t += dt;
    const s = (x: number) => {
      x = Math.max(0, Math.min(1, x));
      return x * x * (3 - 2 * x);
    };
    if (phase === 1) {
      flk.forEach((f, i) => {
        const u = s((t - i * 1.3) / 0.6),
          k = s((t - i * 1.3 - 1.05) / 0.4),
          d = i ? 1 : -1,
          w = u * (1 - k);
        f.g.position.set(d * (1.75 - 0.62 * w), 1.62 * w, 0.2 * (1 - w));
        f.g.rotation.z = d * 1.75 * w;
      });
      const l = (s((t - 0.55) / 0.6) + s((t - 1.85) / 0.6)) * 0.36;
      L.scale.y = Math.max(0.01, l);
      const c0 = new T.Color(RE[a][2]),
        m = c0.clone().lerp(new T.Color(RE[b][2]), s((t - 1.85) / 0.6) * 0.5);
      const q = s((t - 2.2 - (res.ch ? 1.6 : 0)) / 1.4);
      L.material.color.copy(m).lerp(new T.Color(res.c), q);
      hot.visible = !!res.ch && t > 1.9;
      if (res.p) {
        Pg.visible = t > 2.2 + (res.ch ? 1.6 : 0);
        grains().material.color.set(res.p);
        const z = s((t - 3 - (res.ch ? 1.6 : 0)) / 2.6);
        Pg.children.forEach((p) => (p.position.y = p.userData.y0 + (p.userData.y1 - p.userData.y0) * z));
      }
      if (t > 5.2 + (res.ch ? 1.6 : 0)) {
        phase = 2;
        note = `<b>${res.t}</b><span class="eq">${res.e}</span><br>${res.i}`;
        refresh();
        if (narrow()) $('info').scrollIntoView({ block: 'nearest' });
      }
    }
    const gz = !!(res.g || res.h) && t > 2.1 && t < 16;
    bub.forEach((m, i) => {
      m.visible = gz && (!!res?.g || i < 8);
      const d = m.userData;
      d.u = (d.u + dt * d.v * (calm ? 0.3 : 1)) % 1;
      m.position.set(Math.cos(d.w) * d.q, 0.4 + d.u * L.scale.y * 0.96, Math.sin(d.w) * d.q);
    });
    if (!gz) bub.forEach((m) => (m.visible = false));
    return phase === 1 || gz;
  },
};

export { reactions };
