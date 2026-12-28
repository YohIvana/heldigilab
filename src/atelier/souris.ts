// Dissection de la souris : seul, en groupe ou en examen
import * as T from 'three';
import { type Atelier, type Etiquette, VERT, etat, store } from './etat';
import {
  EQ,
  drawEquip,
  go,
  handAt,
  info,
  narrow,
  onPlane,
  pret,
  quizHTML,
  refresh,
  view,
  visHit,
} from './moteur';
import { HEART } from '../commun/coeur-contours';
import { $, calm } from '../commun/dom';
import { type P3, V3, boxG, curve, cyl, ell, inflate, mat, mesh, sph, verre, vtube } from '../commun/formes';

let step = 0,
  anim: { s: number; t: number } | null = null,
  heart!: T.Group,
  flapL!: T.Group,
  flapR!: T.Group,
  ribs!: T.Group,
  pins!: T.Group,
  hd: { auto?: number; drag?: number } | null = null,
  lungs;
const DISH = V3(2.35, 0.2, 0.55),
  HPOS = V3(0.02, 0.62, -0.62);
const ST = [
  'Mettre blouse et gants',
  'Épingler les pattes',
  "Inciser la peau de l'abdomen",
  'Écarter la cage thoracique',
  'Prélever le cœur : glissez-le vers la coupelle',
];
const LS: Etiquette[] = [
  {
    n: 'Poumons',
    p: [-0.27, 0.62, -0.62],
    o: [-1.75, 1.1, -0.9],
    i: "Échangent l'oxygène et le dioxyde de carbone avec le sang.",
    when: () => step >= 4,
  },
  {
    n: 'Cœur',
    p: [0.02, 0.66, -0.6],
    o: [1.55, 1.2, -1.05],
    i: 'Pompe le sang. Chez la souris au repos, il bat environ 500 à 600 fois par minute.',
    when: () => step === 4,
  },
  {
    n: 'Foie',
    p: [-0.3, 0.62, -0.1],
    o: [-1.85, 1, -0.1],
    i: 'Produit la bile et stocke le glucose sous forme de glycogène.',
    when: () => step >= 3,
  },
  {
    n: 'Estomac',
    p: [0.36, 0.6, 0.08],
    o: [1.55, 1, 0.0],
    i: 'Brasse les aliments et commence la digestion des protéines.',
    when: () => step >= 3,
  },
  {
    n: 'Intestin grêle',
    p: [0.1, 0.66, 0.55],
    o: [-1.8, 1, 0.75],
    i: 'Termine la digestion et absorbe les nutriments.',
    when: () => step >= 3,
  },
  {
    n: 'Cæcum',
    p: [0.33, 0.62, 0.82],
    o: [1.45, 1, 1.15],
    i: 'Très développé chez la souris : des bactéries y dégradent les fibres végétales.',
    when: () => step >= 3,
  },
];
// --- façons de travailler : seul, groupe (rôles tournants), examen (noté sur 20)
/** Travail en groupe : n élèves, t étape, wait réponse à écrire. */
interface Groupe {
  n: number;
  noms: string[];
  go: boolean;
  t: number;
  wait: boolean;
  notes: string[];
}
/** Examen sur 20 : ph phase, points par partie, k question en cours. */
interface Examen {
  ph: string;
  end: number;
  secu: number;
  proto: number;
  prel: number;
  id: number;
  fn: number;
  log: string[];
  k: number;
  ordre: [string, number][];
  pris: boolean;
  rate?: number;
  q: { i: number; o: string[] }[];
  f: { t: string; r: string; o: string[] }[];
}
let how = 'seul',
  grp: Groupe | null = null,
  ex: Examen | null = null,
  clock: number = 0;
const esc = (x: string) => String(x).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
  mel = <V>(l: V[]): V[] =>
    l
      .map((x): [number, V] => [Math.random(), x])
      .sort((p, q) => p[0] - q[0])
      .map((x) => x[1]),
  f1 = (x: number) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
const ROLE = [
  ['Manipule', 'fait le geste à la souris'],
  ['Observe', "décrit ce qui change à l'écran"],
  ['Note', 'écrit la réponse du groupe'],
  ['Vérifie', 'contrôle la sécurité et le temps'],
];
const TOUR = [
  'Pourquoi porte-t-on une blouse et des gants avant une dissection ?',
  'La souris est-elle posée sur le dos ou sur le ventre ? Pourquoi épingler les pattes ?',
  "Quels organes voyez-vous sous la peau de l'abdomen ?",
  'Combien de poumons voyez-vous ? Où se trouve le cœur ?',
  'Comparez la taille du cœur à celle du foie.',
];
const newGrp = (): Groupe => ({
  n: store.get('gn', 3),
  noms: store.get('noms', ['', '', '', '']),
  go: false,
  t: 0,
  wait: false,
  notes: ['', '', '', '', ''],
});
const nom = (i: number) => grp!.noms[i].trim() || 'Élève ' + (i + 1);
/** Rôles du tour : nom, tâche, détail, rang. */
const roles = (): [string, string, string, number][] =>
  Array.from({ length: grp!.n }, (_, i): [string, string, string, number] => {
    const r = (((i - grp!.t) % grp!.n) + grp!.n) % grp!.n,
      x = ROLE[r];
    return [
      nom(i),
      grp!.n === 3 && r === 2 ? 'Note et vérifie' : x[0],
      grp!.n === 3 && r === 2 ? 'écrit la réponse et contrôle la sécurité' : x[1],
      r,
    ];
  }).sort((x, y) => x[3] - y[3]);
const GESTE: [string, number][] = [
  ['Épingler les pattes', 1],
  ["Inciser la peau de l'abdomen", 2],
  ['Écarter la cage thoracique', 3],
  ['Prélever le cœur', 4],
];
const QF = [
  ['Quel organe produit la bile ?', 'Le foie', "L'estomac", 'Le rein', 'Le poumon'],
  [
    'Où les nutriments passent-ils surtout dans le sang ?',
    "Dans l'intestin grêle",
    "Dans l'estomac",
    'Dans le cæcum',
    "Dans l'œsophage",
  ],
  [
    'Quel est le rôle des poumons ?',
    'Échanger oxygène et dioxyde de carbone',
    'Pomper le sang',
    'Filtrer le sang',
    'Digérer les graisses',
  ],
  [
    'Que dégradent les bactéries du cæcum de la souris ?',
    'Les fibres végétales',
    "L'oxygène",
    'La bile',
    'Le sang',
  ],
  [
    'Quelle cavité du cœur a la paroi la plus épaisse ?',
    'Le ventricule gauche',
    'Le ventricule droit',
    "L'oreillette gauche",
    "L'oreillette droite",
  ],
];
const newEx = (): Examen => ({
  ph: 'geste',
  end: Date.now() + 6e5,
  secu: 4,
  proto: 6,
  prel: 0,
  id: 0,
  fn: 0,
  log: [],
  k: 0,
  ordre: mel(GESTE),
  pris: false,
  q: mel([0, 2, 3, 4, 5]).map((i) => ({
    i,
    o: mel([LS[i].n, ...mel(LS.filter((l, j) => j !== i).map((l) => l.n)).slice(0, 3)]),
  })),
  f: mel(QF)
    .slice(0, 3)
    .map((q) => ({ t: q[0], r: q[1], o: mel(q.slice(1)) })),
});
const reste = () => {
  const x = Math.max(0, Math.ceil((ex!.end - Date.now()) / 1000));
  return Math.floor(x / 60) + ' min ' + String(x % 60).padStart(2, '0') + ' s';
};
const stopClock = () => {
  clearInterval(clock);
  clock = 0;
};
const fin = (late = false) => {
  stopClock();
  if (late) {
    if (ex!.ph === 'geste') {
      const faits = step - 1 + (ex!.pris ? 1 : 0);
      ex!.proto = Math.max(0, ex!.proto - 1.5 * (4 - faits));
      if (!faits) ex!.secu = 0;
    }
    ex!.log.push("Temps écoulé : ce qui n'a pas été fait vaut 0.");
  }
  ex!.ph = 'fin';
  hd = null;
  store.set('note20', total());
  refresh();
  $('panel').scrollTop = 0;
};
const total = () => ex!.secu + ex!.proto + ex!.prel + ex!.id + ex!.fn;
const startEx = () => {
  ex = newEx();
  step = 1;
  anim = hd = null;
  etat.quiz = null;
  etat.sel = null;
  etat.equip = { blouse: 0, gants: 0, lunettes: 0 };
  drawEquip();
  applyS();
  stopClock();
  clock = setInterval(() => {
    if (!ex) return stopClock();
    if (Date.now() >= ex.end) return fin(true);
    const e = $('clock');
    if (e) e.textContent = reste();
  }, 500);
  refresh();
};
const geste = (k: number) => {
  if (anim || hd) return;
  const m = (['blouse', 'gants'] as const).filter((x) => !etat.equip[x]);
  if (m.length) {
    if (ex!.secu > 0) {
      ex!.secu -= 2;
      ex!.log.push(
        'Geste tenté sans ' + m.map((x) => EQ[x].toLowerCase()).join(' ni ') + ' : 2 points perdus.',
      );
    }
    info('Geste refusé', 'Relisez vos règles de sécurité.', true);
    return;
  }
  if (k !== step) {
    if (ex!.proto > 0) {
      ex!.proto -= 1.5;
      ex!.log.push(
        `« ${GESTE[k - 1][0]} » choisi trop tôt ou deux fois. Il fallait : « ${GESTE[step - 1][0]} ». 1,5 point perdu.`,
      );
    }
    info('Geste refusé', "Ce n'est pas la bonne étape.", true);
    return;
  }
  if (k === 4) {
    ex!.pris = true;
    refresh();
    return;
  }
  anim = { s: step, t: 0 };
  step++;
  refresh();
};
const cinq = () => {
  step = 5;
  applyS();
  if (ex) {
    ex.prel = Math.max(0, 2 - (ex.rate || 0));
    if (ex.rate) ex.log.push('Cœur lâché hors de la coupelle : 1 point perdu.');
    ex.ph = 'id';
  }
  if (grp) grp.wait = true;
  refresh();
};
const doStep = () => {
  if (!pret('blouse', 'gants')) return;
  if (step === 0) {
    step = 1;
    if (grp) grp.wait = true;
    refresh();
    return;
  }
  if (step === 4) {
    hd = { auto: 0 };
    return;
  }
  anim = { s: step, t: 0 };
  step++;
  if (grp) grp.wait = true;
  refresh();
};
LS.forEach((l, i) => {
  const w = l.when;
  l.when = () => (ex ? ex.ph === 'id' && ex.q[ex.k]?.i === i : w!());
  l.hide = () => !!ex;
});
const copie = (t: string, b: HTMLElement) =>
  navigator.clipboard
    .writeText(t)
    .then(() => {
      b.textContent = 'Copié';
    })
    .catch(() => {
      b.textContent = 'Copie refusée';
    });
const choix = () =>
  `<div class="row" role="group" aria-label="Façon de travailler">${[
    ['seul', 'Seul'],
    ['groupe', 'En groupe'],
    ['examen', 'Examen'],
  ]
    .map(([k, n]) => `<button data-a="how" data-v="${k}" aria-pressed="${how === k}">${n}</button>`)
    .join('')}</div>`;
const listeSteps = () =>
  `<ol class="steps">${ST.map((s, i) => `<li class="${i < step ? 'done' : i === step ? 'now' : ''}">${s}</li>`).join('')}</ol>`;
const boutonNext = () =>
  `<button class="big" data-a="next">${["M'équiper", 'Épingler', 'Inciser', 'Écarter les côtes', 'Prélever à ma place'][step]}</button>`;
const pGroupe = () => {
  if (!grp!.go)
    return `<p>Trois ou quatre élèves par ordinateur. À chaque étape, les rôles tournent : tout le monde manipule.</p><div class="row">${[3, 4].map((n) => `<button data-a="gn" data-v="${n}" aria-pressed="${grp!.n === n}">${n} élèves</button>`).join('')}</div>${Array.from({ length: grp!.n }, (_, i) => `<label>Prénom ${i + 1}<input id="nom${i}" data-i="nom" data-v="${i}" maxlength="24" value="${esc(grp!.noms[i])}" autocomplete="off"></label>`).join('')}<div class="row"><button class="big" data-a="gogo">Commencer le TP</button></div>`;
  if (grp!.t > 4)
    return `<h2>Compte rendu du groupe</h2><p>${Array.from({ length: grp!.n }, (_, i) => esc(nom(i))).join(', ')}</p>${TOUR.map((q, i) => `<div><b>${q}</b><p>${esc(grp!.notes[i].trim() || 'Pas de réponse.')}</p></div>`).join('')}<div class="row"><button class="big" data-a="copyg">Copier le compte rendu</button><button data-a="again">Recommencer</button></div><p>Le professeur relit les réponses : elles ne sont pas corrigées automatiquement.</p>`;
  return `<h2>Étape ${grp!.t + 1} sur 5 : ${ST[grp!.t].split(' :')[0].toLowerCase()}</h2><ul class="roles">${roles()
    .map((r) => `<li class="${r[3] ? '' : 'main'}"><b>${esc(r[0])}</b><span>${r[1]} : ${r[2]}</span></li>`)
    .join(
      '',
    )}</ul>${grp!.wait ? `<label><b>${TOUR[grp!.t]}</b><textarea id="note" data-i="note" rows="3" maxlength="400">${esc(grp!.notes[grp!.t])}</textarea></label><div class="row"><button class="big" data-a="tour">${grp!.t < 4 ? 'Changer les rôles' : 'Voir le compte rendu'}</button></div>` : `<div class="row">${boutonNext()}<button data-a="again">Recommencer</button></div>${step === 4 ? '<p>Glissez le cœur vers la coupelle.</p>' : ''}`}<div class="info" id="info"><b>${grp!.wait ? "Discutez avant d'écrire" : 'À ' + esc(roles()[0][0]) + ' de jouer'}</b>${grp!.wait ? 'Touchez les étiquettes pour vous aider.' : 'Les autres guident, sans toucher la souris.'}</div>`;
};
const pExam = () => {
  if (!ex)
    return `<p>Dix minutes, sans aide, une note sur 20.</p><ol class="steps"><li>Se protéger et choisir les gestes dans le bon ordre : 12 points</li><li>Reconnaître cinq organes : 5 points</li><li>Répondre à trois questions : 3 points</li></ol><p>Les corrections apparaissent à la fin. Quitter cet atelier annule l'examen.</p><div class="row"><button class="big" data-a="exgo">Commencer l'examen</button></div>`;
  const top = `<p class="clock">Temps restant : <b id="clock" role="timer" aria-live="off">${reste()}</b></p>`;
  if (ex.ph === 'geste')
    return (
      top +
      (ex.pris
        ? `<h2>Déposez le cœur dans la coupelle</h2><p>Glissez-le avec la main, ou utilisez le bouton.</p><div class="row"><button data-a="auto">Déposer sans glisser</button></div>`
        : `<h2>Quel est le prochain geste ?</h2><div class="opts">${ex.ordre.map((g) => `<button data-a="geste" data-v="${g[1]}">${g[0]}</button>`).join('')}</div>`) +
      '<div class="info" id="info"><b>Avant tout geste</b>L\'équipement se choisit en haut de l\'écran.</div>'
    );
  if (ex.ph === 'id') {
    const q = ex.q[ex.k];
    return (
      top +
      `<h2>Quel est cet organe ? (${ex.k + 1} sur 5)</h2><p>Regardez le point d'interrogation dans la scène.</p><div class="opts">${q.o.map((o) => `<button data-a="rep" data-v="${esc(o)}">${o}</button>`).join('')}</div>`
    );
  }
  if (ex.ph === 'fn') {
    const q = ex.f[ex.k];
    return (
      top +
      `<h2>${q.t}</h2><p>Question ${ex.k + 1} sur 3</p><div class="opts">${q.o.map((o) => `<button data-a="rep" data-v="${esc(o)}">${o}</button>`).join('')}</div>`
    );
  }
  const L: [string, number, number][] = [
    ['Sécurité', ex.secu, 4],
    ['Ordre des gestes', ex.proto, 6],
    ['Prélèvement', ex.prel, 2],
    ['Organes reconnus', ex.id, 5],
    ['Fonctions', ex.fn, 3],
  ];
  return `<div class="note">${f1(total())}<small> sur 20</small></div><ul class="bar20">${L.map((l) => `<li><span>${l[0]}</span><i><u style="width:${(l[1] / l[2]) * 100}%"></u></i><b>${f1(l[1])} / ${l[2]}</b></li>`).join('')}</ul><h2>À revoir</h2>${ex.log.length ? `<ul class="steps">${ex.log.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p>Aucune erreur.</p>'}<div class="row"><button class="big" data-a="exgo">Repasser l'examen</button><button data-a="copye">Copier le résultat</button></div><p>Barème d'exemple, à remplacer par celui de votre professeur.</p>`;
};
const applyS = () => {
  pins.visible = step >= 2;
  const a = step >= 3 ? 1 : 0;
  flapL.rotation.z = a * 2.1;
  flapR.rotation.z = -a * 2.1;
  ribs.visible = step < 4;
  ribs.position.y = 0;
  heart.position.copy(step >= 5 ? DISH : HPOS);
  heart.scale.setScalar(step >= 5 ? 0.17 : 0.115);
};
const souris: Atelier & { peut(): boolean } = {
  n: 'Souris',
  ...VERT,
  pmin: 0.15,
  ar: 1.35,
  build(r) {
    mesh(boxG(6.4, 0.2, 4.4), mat(0xffffff, { roughness: 0.25 }), [0.5, -0.32, 0], r);
    mesh(boxG(3.1, 0.16, 4), mat(0xb9c4cc, { metalness: 0.6, roughness: 0.3 }), [0, -0.14, 0], r);
    mesh(boxG(2.86, 0.06, 3.76), 0x12463c, [0, -0.05, 0], r);
    const fur = mat(0xd9d2c8, { roughness: 0.9 }),
      rose = mat(0xe8a79c, { roughness: 0.6 }),
      sx = 0.72,
      sy = 0.62,
      sz = 1.22,
      th = 0.95;
    const B = mesh(
      new T.SphereGeometry(1, 48, 32, 0, Math.PI * 2, th, Math.PI - th),
      mat(0xd9d2c8, { roughness: 0.9, side: 2 }),
      [0, 0.22, 0.05],
      r,
    );
    B.scale.set(sx, sy, sz);
    const inn = mesh(
      new T.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 1.0, 1.3),
      mat(0xb5575a, { side: 2 }),
      [0, 0.24, 0.05],
      r,
    );
    inn.scale.set(sx * 0.95, sy * 0.95, sz * 0.95);
    ell(r, 0xa54b50, [0, 0.12, 0.05], [0.58, 0.3, 1.02]);
    const flap = (d: number) => {
      const g = new T.Group(),
        hx = d * Math.sin(th) * sx,
        hy = 0.22 + Math.cos(th) * sy;
      g.position.set(hx, hy, 0.05);
      const m = mesh(
        new T.SphereGeometry(1, 32, 12, d < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI, 0, th),
        mat(0xd9d2c8, { roughness: 0.9, side: 2 }),
        [-hx, 0.22 - hy, 0],
        g,
      );
      m.scale.set(sx, sy, sz);
      r.add(g);
      return g;
    };
    flapL = flap(-1);
    flapR = flap(1);
    ell(r, fur, [0, 0.3, -1.38], [0.42, 0.36, 0.46]);
    mesh(
      vtube(
        [
          [0, 0.3, -1.55],
          [0, 0.32, -1.85],
          [0, 0.33, -2.06],
        ],
        [0.32, 0.18, 0.05, 0.001],
      ),
      fur,
      [0, 0, 0],
      r,
    );
    ell(r, rose, [0, 0.34, -2.06], [0.06, 0.05, 0.05]);
    [-1, 1].forEach((d) => {
      const e = ell(r, rose, [d * 0.38, 0.22, -1.22], [0.25, 0.06, 0.24], [0, 0, d * 0.3]);
      e.rotation.x = -0.4;
      ell(r, 0x1b2333, [d * 0.24, 0.47, -1.72], [0.045, 0.045, 0.045]);
      for (let i = 0; i < 3; i++)
        mesh(
          vtube(
            [
              [d * 0.06, 0.33, -1.98],
              [d * 0.3, 0.34, -1.98 + i * 0.07],
              [d * 0.52, 0.28, -2.02 + i * 0.13],
            ],
            [0.006, 0.004, 0.001],
            10,
            5,
          ),
          0x57606b,
          [0, 0, 0],
          r,
        );
      mesh(
        vtube(
          [
            [d * 0.4, 0.25, -0.8],
            [d * 0.78, 0.2, -0.98],
            [d * 1.08, 0.08, -1.16],
          ],
          [0.17, 0.1, 0.06],
        ),
        fur,
        [0, 0, 0],
        r,
      );
      mesh(
        vtube(
          [
            [d * 0.42, 0.22, 0.95],
            [d * 0.85, 0.2, 1.08],
            [d * 1.1, 0.08, 1.42],
          ],
          [0.26, 0.14, 0.07],
        ),
        fur,
        [0, 0, 0],
        r,
      );
      [
        [1.1, -1.18],
        [1.12, 1.46],
      ].forEach(([x, z]) => {
        for (let i = -1; i < 2; i++)
          mesh(
            vtube(
              [
                [d * x * 0.97, 0.08, z],
                [d * (x + 0.1), 0.07, z + i * 0.08],
                [d * (x + 0.19), 0.04, z + i * 0.12],
              ],
              [0.05, 0.028, 0.005],
              10,
              8,
            ),
            rose,
            [0, 0, 0],
            r,
          );
      });
    });
    mesh(
      vtube(
        [
          [0, 0.12, 1.15],
          [0.12, 0.06, 1.5],
          [-0.2, 0.05, 1.72],
          [-0.75, 0.05, 1.68],
        ],
        [0.09, 0.06, 0.04, 0.01],
      ),
      rose,
      [0, 0, 0],
      r,
    );
    // organes
    lungs = mat(0xf0a3a6);
    ell(r, lungs, [-0.27, 0.45, -0.62], [0.18, 0.18, 0.34]);
    ell(r, lungs, [0.29, 0.45, -0.62], [0.17, 0.18, 0.34]);
    ell(r, mat(0xc9686a), [0, 0.36, -0.27], [0.5, 0.26, 0.05]);
    const fo = mat(0x7d2e2b, { roughness: 0.3 });
    ell(r, fo, [-0.28, 0.5, -0.08], [0.29, 0.15, 0.2]);
    ell(r, fo, [0.1, 0.5, -0.12], [0.24, 0.13, 0.15]);
    mesh(
      vtube(
        [
          [0.1, 0.5, 0],
          [0.32, 0.54, -0.02],
          [0.45, 0.5, 0.14],
          [0.3, 0.48, 0.24],
          [0.14, 0.48, 0.2],
        ],
        [0.04, 0.14, 0.15, 0.08, 0.04],
      ),
      0xe9c1a6,
      [0, 0, 0],
      r,
    );
    const it: P3[] = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      it.push([
        -0.02 + Math.sin(u * Math.PI * 9) * 0.3 * (1 - 0.25 * u),
        0.52 + 0.05 * Math.cos(u * Math.PI * 18),
        0.24 + u * 0.58,
      ]);
    }
    mesh(new T.TubeGeometry(curve(it), 240, 0.052, 10), 0xe6a08f, [0, 0, 0], r);
    mesh(
      vtube(
        [
          [0.4, 0.45, 0.62],
          [0.42, 0.52, 0.8],
          [0.22, 0.53, 0.98],
          [0.02, 0.45, 0.98],
        ],
        [0.06, 0.13, 0.11, 0.03],
      ),
      0xa98a5e,
      [0, 0, 0],
      r,
    );
    [-1, 1].forEach((d) => ell(r, 0x8e3a38, [d * 0.45, 0.36, 0.34], [0.08, 0.09, 0.15]));
    heart = new T.Group();
    mesh(inflate(HEART.out, 0.95), mat(0xb8262d, { roughness: 0.3 }), [0, 0, 0], heart);
    mesh(
      vtube(
        [
          [0.1, 1.1, 0],
          [0.05, 1.8, 0],
          [0.5, 2.1, 0],
          [0.8, 1.6, -0.1],
        ],
        [0.26, 0.24, 0.18],
      ),
      0xd9777a,
      [0, 0, 0],
      heart,
    );
    heart.rotation.x = -Math.PI / 2;
    r.add(heart);
    ribs = new T.Group();
    const os = mat(0xf5efe2);
    mesh(boxG(0.07, 0.04, 0.72), os, [0, 0.79, -0.6], ribs);
    for (let i = 0; i < 6; i++) {
      const z = -0.9 + i * 0.115;
      [-1, 1].forEach((d) =>
        mesh(
          vtube(
            [
              [0, 0.79, z],
              [d * 0.26, 0.76, z + 0.02],
              [d * 0.47, 0.55, z + 0.05],
              [d * 0.5, 0.4, z + 0.07],
            ],
            [0.022, 0.02, 0.016],
            16,
            8,
          ),
          os,
          [0, 0, 0],
          ribs,
        ),
      );
    }
    r.add(ribs);
    pins = new T.Group();
    [
      [1.1, -1.18],
      [-1.1, -1.18],
      [1.12, 1.46],
      [-1.12, 1.46],
    ].forEach(([x, z]) => {
      mesh(cyl(0.012, 0.012, 0.45, 8), 0xc9d3da, [x, 0.2, z], pins);
      mesh(sph(0.055, 16), 0x22b394, [x, 0.44, z], pins);
    });
    r.add(pins);
    const d = verre();
    mesh(cyl(0.5, 0.46, 0.16, 40, true), d, [DISH.x, -0.12, DISH.z], r).renderOrder = 5;
    mesh(cyl(0.46, 0.46, 0.02, 40), mat(0xdfeefa), [DISH.x, -0.2, DISH.z], r);
    mesh(
      vtube(
        [
          [2, -0.17, -1.3],
          [2.25, -0.17, -0.95],
          [2.5, -0.17, -0.4],
        ],
        [0.025, 0.045, 0.03],
      ),
      mat(0xb9c4cc, { metalness: 0.8, roughness: 0.25 }),
      [0, 0, 0],
      r,
    );
    applyS();
  },
  labels: () => LS,
  enter() {
    view(0.12, 0.95, 6.6, [0.5, 0.15, -0.1]);
    if (step === 0 && !grp && etat.equip.blouse && etat.equip.gants) {
      step = 1;
      refresh();
    }
  },
  leave() {
    if (ex) {
      ex = null;
      stopClock();
      step = etat.equip.blouse && etat.equip.gants ? 1 : 0;
      anim = hd = null;
      applyS();
    }
  },
  panel() {
    const t = ex && ex.ph !== 'fin' ? '' : choix();
    if (how !== 'seul')
      return `<h1>${how === 'groupe' ? 'Dissection en groupe' : ex?.ph === 'fin' ? "Résultat de l'examen" : 'Examen pratique'}</h1>${t}${how === 'groupe' ? pGroupe() : pExam()}`;
    return `<h1>Dissection de la souris</h1>${t}<p>Aucun animal n'est utilisé. L'élève répète les gestes autant de fois qu'il veut.</p>${listeSteps()}<div class="row">${step < 5 ? boutonNext() : '<button class="big" data-a="open">Ouvrir le cœur</button>'}<button data-a="again">Recommencer</button>${step >= 3 ? quizHTML : ''}</div><div class="info" id="info"><b>${step >= 5 ? 'Cœur prélevé' : step >= 3 ? 'Organes visibles' : 'À vous'}</b>${step >= 5 ? 'Il est dans la coupelle. Ouvrez-le pour voir ses quatre cavités.' : step >= 3 ? "Touchez une étiquette pour lire le rôle de l'organe." : "Suivez l'étape en gras."}</div>${step >= 3 ? '<ul class="parts">' + LS.map((l, i) => (l.when!() ? `<li><button data-l="${i}">${narrow() ? i + 1 + '. ' : ''}${l.n}</button></li>` : '')).join('') + '</ul>' : ''}`;
  },
  act: {
    next() {
      if (anim || hd) return;
      if (step === 0 && !(etat.equip.blouse && etat.equip.gants)) {
        etat.equip.blouse = etat.equip.gants = 1;
        drawEquip();
      }
      doStep();
    },
    again() {
      if (grp) {
        const g = newGrp();
        g.go = true;
        grp = g;
        step = 0;
      } else step = etat.equip.blouse && etat.equip.gants ? 1 : 0;
      anim = hd = null;
      etat.quiz = null;
      etat.sel = null;
      applyS();
      refresh();
    },
    open() {
      go('coeur');
    },
    how(v) {
      if (v === how && !ex) return;
      how = v;
      ex = null;
      stopClock();
      grp = v === 'groupe' ? newGrp() : null;
      step = v === 'seul' && etat.equip.blouse && etat.equip.gants ? 1 : 0;
      anim = hd = null;
      etat.quiz = null;
      etat.sel = null;
      applyS();
      refresh();
      $('panel').scrollTop = 0;
    },
    gn(v) {
      grp!.n = +v;
      store.set('gn', grp!.n);
      refresh();
    },
    nom(v, e) {
      grp!.noms[+e.dataset.v!] = v;
      store.set('noms', grp!.noms);
    },
    gogo() {
      grp!.go = true;
      refresh();
      $('panel').scrollTop = 0;
    },
    note(v) {
      grp!.notes[grp!.t] = v;
    },
    tour() {
      grp!.t++;
      grp!.wait = false;
      etat.sel = null;
      refresh();
      $('panel').scrollTop = 0;
    },
    copyg(v, b) {
      copie(
        'Dissection de la souris\nGroupe : ' +
          Array.from({ length: grp!.n }, (_, i) => nom(i)).join(', ') +
          '\n\n' +
          TOUR.map((q, i) => q + '\n' + (grp!.notes[i].trim() || 'Pas de réponse.')).join('\n\n'),
        b,
      );
    },
    exgo: startEx,
    geste(v) {
      geste(+v);
    },
    auto() {
      if (!hd) hd = { auto: 0 };
    },
    rep(v) {
      if (!ex) return;
      const id = ex.ph === 'id',
        f = ex.f[ex.k],
        r = id ? LS[ex.q[ex.k].i].n : f.r;
      if (v === r) id ? ex!.id++ : ex!.fn++;
      else
        ex!.log.push(
          id
            ? `Organe : c'était « ${r} », vous avez répondu « ${v} ».`
            : `${f.t} Réponse : ${r}. Vous avez répondu : ${v}.`,
        );
      ex!.k++;
      if (id && ex!.k === 5) {
        ex!.ph = 'fn';
        ex!.k = 0;
      } else if (!id && ex!.k === 3) return fin();
      refresh();
    },
    copye(v, b) {
      copie(
        `Examen pratique, dissection de la souris : ${f1(total())} sur 20\nSécurité ${f1(ex!.secu)}/4, ordre ${f1(ex!.proto)}/6, prélèvement ${ex!.prel}/2, organes ${ex!.id}/5, fonctions ${ex!.fn}/3\n\n` +
          ex!.log.join('\n'),
        b,
      );
    },
  },
  lock: () => !!ex,
  peut() {
    return step === 4 && !hd && !anim && (!ex || (ex.ph === 'geste' && ex.pris)) && !grp?.wait;
  },
  down() {
    if (!souris.peut() || !visHit([heart]).length || (!ex && !pret('blouse', 'gants'))) return false;
    hd = { drag: 1 };
    handAt(heart.position, 0.9, true);
    return true;
  },
  move() {
    const p = onPlane(0.75);
    if (!p || !hd) return;
    heart.position.set(Math.max(-1.3, Math.min(3, p.x)), 0.85, Math.max(-1.8, Math.min(1.8, p.z)));
    handAt(heart.position, 0.9, true);
  },
  up() {
    if (!hd) return;
    const d = Math.hypot(heart.position.x - DISH.x, heart.position.z - DISH.z);
    hd = null;
    handAt(null);
    if (d < 0.75) cinq();
    else {
      applyS();
      if (ex) ex.rate = 1;
      info('Presque', 'Lâchez le cœur au-dessus de la coupelle, à droite.');
    }
  },
  hover() {
    const h = souris.peut() && visHit([heart])[0];
    $('view').style.cursor = h ? 'grab' : '';
    const p = onPlane(0.75);
    handAt(p && Math.abs(p.x) < 3 ? p : null, 0.9);
  },
  tick(dt) {
    if (hd?.auto !== undefined) {
      hd.auto = Math.min(1, hd.auto + dt / 1.6);
      const u = hd.auto,
        e = u * u * (3 - 2 * u);
      heart.position.lerpVectors(HPOS, DISH, e);
      heart.position.y += Math.sin(e * Math.PI) * 1;
      heart.scale.setScalar(0.115 + 0.055 * e);
      if (u >= 1) {
        hd = null;
        cinq();
      }
      return true;
    }
    if (!anim) return false;
    anim.t = Math.min(1, anim.t + dt / (calm ? 0.01 : 1.1));
    const e = anim.t * anim.t * (3 - 2 * anim.t);
    if (anim.s === 1) {
      pins.visible = true;
      pins.position.y = (1 - e) * 1.2;
    }
    if (anim.s === 2) {
      flapL.rotation.z = 2.1 * e;
      flapR.rotation.z = -2.1 * e;
    }
    if (anim.s === 3) {
      ribs.visible = true;
      ribs.position.y = e * 2.2;
      ribs.scale.setScalar(1 - e * 0.6);
    }
    if (anim.t >= 1) {
      anim = null;
      ribs.scale.setScalar(1);
      applyS();
    }
    return true;
  },
};

export { souris };
