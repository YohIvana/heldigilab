// Le bureau : barre d'icônes, raccourcis, plan, barre d'équipement et avis autour de la scène 3D
import { MODES, PROTECTIONS, etat, orb, store } from './etat';
import { boot, drawEquip, go, refresh, zoom } from './moteur';
import { physique } from './physique';
import { souris } from './souris';
import { POSTES, aller, pos } from './visite';
import { $, vers } from '../commun/dom';

const IC: Record<string, string> = {
  bord: 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z',
  visite: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  labo: 'M3 10h18M5 10v9M19 10v9M9 10V5h6v5M9 14h6',
  souris: 'M20 4 9 15M9 15l-3 5-2-2 5-3zM14 10l3 3',
  coeur: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z',
  oreille: 'M7 10a5 5 0 0 1 10 0c0 4-4 4-4 8a2.500 2.500 0 0 1-4.500 1.500M10 10a2 2 0 0 1 4 0',
  digestion: 'M9 3v5c0 3-4 3-4 8a5 5 0 0 0 5 5c6 0 9-3 9-8 0-3-2-4-4-4s-3 2-3 4',
  reactions: 'M10 3v6l-5 9q-1 3 2 3h10q3 0 2-3l-5-9V3M8 3h8M7.500 15h9',
  molecules: 'M12 4l6 3.500v7L12 18l-6-3.500v-7zM12 18v3',
  physique: 'M13 3 5 14h6l-1 7 8-11h-6z',
  microscope: 'M9 4l4 7M7 5l4-2 4 7-4 2zM14 9a6 6 0 0 1 1 10M5 20h14M7 16h6',
  blouse: 'M8 3 4 6v15h16V6l-4-3-4 5zM12 8v13',
  gants: 'M8 21v-6l-3-4 2-1 2 2V4h2v6V3h2v7V4h2v7V6h2v8l-2 3v4z',
  lunettes: 'M3 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M13 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M11 11h2',
  quiz: 'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18v.1',
  lieu: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 8v4',
  ferme: 'M6 6l12 12M18 6 6 18',
  large: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  centre: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 3v3M12 18v3M3 12h3M18 12h3',
  note: 'M5 4h14v17l-3-2-4 2-4-2-3 2zM9 9h6M9 13h4',
};
const ico = (k: string) =>
  `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k] || IC.labo}"/></svg>`;
let bordOn = false,
  planEtat = '';
const vueMain = (v: string) => {
  const m = document.querySelector('main')!;
  m.dataset.vue = v;
  document
    .querySelectorAll<HTMLElement>('#vues button')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vue === v)));
  $('b-large').title = v === 'large' ? 'Réduire le panneau' : 'Agrandir le panneau';
};
const montrerBord = (on: boolean) => {
  bordOn = on;
  document.body.classList.toggle('bord', on);
  $('b-bord').setAttribute('aria-pressed', String(on));
  if (on) raccourcis();
  $('titre').textContent = on ? 'Raccourcis' : etat.cur?.n || '';
  if (document.querySelector('main')!.dataset.vue === 'scene') vueMain('deux');
};
// --- raccourcis : chaque carte montre ce que l'élève a vraiment fait sur cet appareil
const raccourcis = () => {
  const F = store.get<Record<string, number>>('faits', {}),
    mel = store.get<string[]>('mel', []).length,
    note = store.get<number | null>('note20', null),
    fois = (k: string) => (F[k] ? `Ouvert ${F[k]} fois` : 'Pas encore ouvert'),
    h = new Date().getHours(),
    nb = Object.keys(MODES).filter((k) => F[k]).length,
    tot = Object.keys(MODES).length;
  /** Carte : atelier, nom, texte, image, part faite, boutons. */
  const L: [string, string, string, string, (number | null)?, string[][]?][] = [
    ['souris', 'Dissection', fois('souris'), 'souris'],
    ['reactions', 'Réactions', `${mel} sur 13 trouvée${mel > 1 ? 's' : ''}`, 'reaction', mel / 13],
    [
      'coeur',
      'Corps humain',
      'Cœur, oreille, digestion',
      'coeur',
      null,
      [
        ['coeur', 'Cœur'],
        ['oreille', 'Oreille'],
        ['digestion', 'Digestion'],
      ],
    ],
    [
      'physique',
      'Physique',
      'Pendule, circuit, lentille',
      'circuit',
      null,
      [
        ['physique:pendule', 'Pendule'],
        ['physique:circuit', 'Circuit'],
        ['physique:lentille', 'Lentille'],
      ],
    ],
    ['molecules', 'Molécules', fois('molecules'), 'lactose'],
    ['microscope', 'Microscope', fois('microscope'), 'microscope'],
    ['labo', 'Mon labo', fois('labo'), 'labo'],
  ];
  $('bord').innerHTML =
    `<h1>${h < 18 ? 'Bonjour' : 'Bonsoir'}, que fait-on ?</h1><p>Le laboratoire reste ouvert à côté. ${nb} atelier${nb > 1 ? 's' : ''} visité${nb > 1 ? 's' : ''} sur ${tot}.</p><div id="racc"><div class="ra pl" style="--i:0"><div><span>${ico('note')}</span>Ma dernière note</div>${note == null ? '<p>Aucun examen pour le moment. Dix minutes, noté sur 20.</p>' : `<b class="n">${note.toLocaleString('fr-FR')} / 20</b>`}<div class="row"><button data-r="souris:examen">${note == null ? 'Passer' : 'Repasser'} l'examen</button></div></div>${L.map(([k, n, t, i, j, s], q) => `<div class="ra" style="--i:${q + 1}"><div><span>${ico(k)}</span>${n}</div><p>${t}</p>${j != null ? `<div class="jauge"><i style="width:${j * 100}%"></i></div>` : ''}<button class="vig" data-r="${k}" aria-label="Ouvrir ${n}"><img src="../img/${i}.webp" alt=""></button>${s ? `<div class="row">${s.map((x) => `<button data-r="${x[0]}">${x[1]}</button>`).join('')}</div>` : ''}</div>`).join('')}</div>`.replace(
      / ([?])/g,
      '\u00a0$1',
    );
};
const ouvrir = (r: string) => {
  const [k, s] = r.split(':');
  montrerBord(false);
  if (k === 'physique' && s) physique.sub = s;
  go(k);
  if (s === 'examen') souris.act!.how('examen', $('panel'));
};
// --- appelés par le moteur
const apresGo = (k: string) => {
  const f = store.get<Record<string, number>>('faits', {});
  f[k] = (f[k] || 0) + 1;
  if (k !== 'visite' || !bordOn) store.set('faits', f);
  document.body.classList.toggle('enVisite', k === 'visite');
  if (!bordOn) $('titre').textContent = etat.cur.n;
  $('carte').hidden = k !== 'visite';
  $('loupe').hidden = k === 'visite' || k === 'microscope';
  const b = $('view');
  if (b.clientWidth)
    etat.cam.setViewOffset(
      b.clientWidth,
      b.clientHeight,
      0,
      k === 'visite' ? 0 : 24,
      b.clientWidth,
      b.clientHeight,
    );
  planEtat = '';
  lieu();
  majOutils();
};
const apresEquip = () => {
  if (PROTECTIONS.every((k) => etat.equip[k])) $('avis').hidden = true;
};
const majOutils = () => {
  const q = $('quiz'),
    b = $('b-quiz');
  b.hidden = !q || bordOn;
  if (q) b.innerHTML = ico('quiz') + `<span>${q.textContent}</span>`;
};
const lieu = () => {
  let t = etat.cur.n;
  if (etat.mode === 'visite') {
    const x = pos.x;
    t = x < -5.4 ? 'Salle de chimie' : x < 5.6 ? 'Salle de SVT' : 'Salle de physique';
  }
  const s = ico('lieu') + t;
  if ($('ou').dataset.t !== t) {
    $('ou').dataset.t = t;
    $('ou').innerHTML = s;
  }
};
// --- plan du laboratoire : le point avance avec l'élève
const plan = () => {
  if (etat.mode !== 'visite') return;
  const p = pos,
    s = `${p.x.toFixed(2)},${p.z.toFixed(2)},${orb.yaw.toFixed(2)}`;
  if (s === planEtat) return;
  if (!planEtat || !$('moi')) {
    $('carte').innerHTML =
      `<svg viewBox="-12.6 -4.300 25.200 8.200" role="group" aria-label="Plan du laboratoire"><rect x="-12.4" y="-4.100" width="24.800" height="7.800" rx=".5" fill="#F1F7F5" stroke="#A9BDB6" stroke-width=".12"/><path d="M-5.400-4.100v3.700M5.600-4.100v3.700" stroke="#A9BDB6" stroke-width=".12"/>${POSTES.map((x, i) => `<g data-p="${i}"><title>${x.n}</title><rect x="${x.x - 0.95}" y="-3.600" width="1.900" height="2.300" fill="#F1F7F5" fill-opacity="0"/><rect x="${x.x - 0.9}" y="-3.400" width="1.800" height="1.150" rx=".25" fill="#9FD0C3"/></g>`).join('')}<g id="moi"><path d="M0 0-1.500-2.500a3 3 0 0 1 3 0z" fill="#00806A" fill-opacity=".25"/><circle r=".62" fill="#00806A" stroke="#fff" stroke-width=".2"/></g></svg>`;
  }
  planEtat = s;
  $('moi').setAttribute('transform', `translate(${p.x} ${p.z}) rotate(${(orb.yaw * 180) / Math.PI})`);
  lieu();
};
// --- démarrage
function demarrer() {
  const direct = location.hash.length > 1;
  $('b-bord').innerHTML = ico('bord') + '<span>Accueil</span>';
  $('b-large').innerHTML = ico('large');
  $('b-ferme').innerHTML = ico('ferme');
  document.querySelector('[data-z=r]')!.innerHTML = ico('centre');
  vueMain('deux');
  bordOn = !direct;
  document.body.classList.toggle('bord', bordOn);
  boot();
  if (!etat.cur) return;
  montrerBord(!direct);
  majOutils();
  if (!PROTECTIONS.every((k) => etat.equip[k])) {
    $('avis').hidden = false;
    $('avis').innerHTML =
      '<p><b>Prêt à manipuler ?</b><span> Mettez la blouse, les gants et les lunettes : sans eux, le labo refuse certains gestes.</span></p><div class="row"><button class="big" data-av="1">Tout enfiler</button><button data-av="0">Plus tard</button></div>';
  }
  $('b-bord').onclick = () => {
    montrerBord(!bordOn);
    majOutils();
  };
  $('bord').onclick = (e) => {
    const b = vers(e, '[data-r]');
    if (b) ouvrir(b.dataset.r!);
  };
  $('avis').onclick = (e) => {
    const b = vers(e, '[data-av]');
    if (!b) return;
    $('avis').hidden = true;
    if (b.dataset.av === '1') {
      etat.equip = { blouse: 1, gants: 1, lunettes: 1 };
      drawEquip();
      refresh();
    }
  };
  $('b-quiz').onclick = () => {
    $('quiz')?.click();
    majOutils();
  };
  $('vues').onclick = (e) => {
    const b = vers(e, 'button');
    if (b) vueMain(b.dataset.vue!);
  };
  $('b-ferme').onclick = () => (bordOn ? montrerBord(false) : vueMain('scene'));
  $('b-large').onclick = () =>
    vueMain(document.querySelector('main')!.dataset.vue === 'large' ? 'deux' : 'large');
  $('loupe').onclick = (e) => {
    const b = vers(e, 'button');
    if (!b) return;
    if (b.dataset.z === 'r') {
      etat.cur.enter?.();
      etat.dirty = true;
    } else zoom(+b.dataset.z!);
  };
  $('carte').onclick = (e) => {
    const g = vers(e, '[data-p]');
    if (g) aller(POSTES[+g.dataset.p!]);
  };
  $('barre').addEventListener('pointerdown', (e) => e.stopPropagation());
}

export { apresEquip, apresGo, demarrer, ico, majOutils, montrerBord, plan };
