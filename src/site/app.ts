// Les espaces connectés : élève (e), professeur (p), direction (d), parent (f), équipe HelpDigiLab (a)
import { $, champ, vers } from '../commun/dom';
import { type Donnees, type Rendu, type Seance, GRAINE, PLANS, TPS } from './donnees';
import { sansModele } from './secours';

const h = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
  fr = (x: number | string | null, d = 0) =>
    Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: 0 }),
  AT = 'atelier/index.html';
let D: Donnees;
const lire = () => {
    try {
      const x = JSON.parse(localStorage.getItem('hdl-app') ?? 'null');
      if (x?.v === 1) return x;
    } catch {}
    return GRAINE();
  },
  garde = () => {
    try {
      localStorage.setItem('hdl-app', JSON.stringify(D));
    } catch {}
  };
D = lire();
/** Compte ouvert par défaut dans chaque espace de démonstration. */
const COMPTE: Record<string, string> = { e: 'td1', f: 'td1', p: 'p1' };
interface Moi {
  r: string;
  id: string;
}
/** La personne connectée : r profil, id élève ou professeur. */
let moi = null as unknown as Moi;
try {
  moi = JSON.parse(sessionStorage.getItem('hdl-moi') ?? 'null');
} catch {}
const session = (m: Moi | null) => {
  moi = m as Moi;
  try {
    m ? sessionStorage.setItem('hdl-moi', JSON.stringify(m)) : sessionStorage.removeItem('hdl-moi');
  } catch {}
};
const I: Record<string, string> = {
    accueil: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
    tp: 'M10 3v6l-5 9q-1 3 2 3h10q3 0 2-3l-5-9V3M8 3h8M7.500 15h9',
    note: 'M5 4h14v17l-3-2-4 2-4-2-3 2zM9 9h6M9 13h4',
    cahier: 'M6 3h13v18H6zM6 3v18M10 8h5M10 12h5',
    profil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6',
    classes: 'M3 5h18v11H3zM8 20h8M12 16v4',
    plus: 'M12 5v14M5 12h14',
    corriger: 'M4 20l4-1L19 8l-3-3L5 16zM13 20h7',
    rapport: 'M4 20h16M7 16v-5M12 16V6M17 16v-8',
    carte: 'M3 6h18v12H3zM3 10h18M7 15h4',
    ecole: 'M3 10l9-6 9 6M5 10v10h14V10M10 20v-5h4v5',
    message: 'M4 5h16v11H9l-5 4z',
    reglage: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M6 15v4',
    cloche: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',
    sortie: 'M14 4h6v16h-6M4 12h11M11 8l4 4-4 4',
    gens: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M17 14c3 0 4 2 4 6',
  },
  ic = (k: string) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
/** Profils : nom, personne, puis menu [page, titre, icône]. */
const ROLES: Record<string, [string, string, [string, string, string][]]> = {
  e: [
    'Élève',
    'Awa N.',
    [
      ['accueil', 'Accueil', 'accueil'],
      ['tp', 'Mes TP', 'tp'],
      ['resultats', 'Résultats', 'note'],
      ['cahier', 'Cahier', 'cahier'],
      ['profil', 'Profil', 'profil'],
    ],
  ],
  p: [
    'Professeur',
    'M. Mbarga',
    [
      ['accueil', 'Accueil', 'accueil'],
      ['classes', 'Mes classes', 'classes'],
      ['preparer', 'Préparer', 'plus'],
      ['corriger', 'Corriger', 'corriger'],
      ['tp', 'Les TP', 'tp'],
      ['profil', 'Profil', 'profil'],
    ],
  ],
  d: [
    'Direction',
    'Mme Etoundi',
    [
      ['accueil', 'Accueil', 'accueil'],
      ['classes', 'Classes', 'classes'],
      ['profs', 'Professeurs', 'gens'],
      ['rapports', 'Rapports', 'rapport'],
      ['offre', 'Abonnement', 'carte'],
      ['ecole', 'Mon école', 'ecole'],
    ],
  ],
  f: [
    'Parent',
    "Parent d'Awa",
    [
      ['accueil', 'Accueil', 'accueil'],
      ['resultats', 'Résultats', 'note'],
      ['messages', 'Messages', 'message'],
      ['reglages', 'Réglages', 'reglage'],
    ],
  ],
  a: [
    'Équipe HelpDigiLab',
    'Super admin',
    [
      ['accueil', 'Accueil', 'accueil'],
      ['ecoles', 'Écoles', 'ecole'],
      ['catalogue', 'Catalogue', 'tp'],
      ['paiements', 'Paiements', 'carte'],
      ['equipe', 'Équipe', 'gens'],
    ],
  ],
};
// --- lecture des données
const cl = (i: string) => D.classes.find((c) => c.id === i) || { n: 'Classe', id: i },
  el = (i: string) => D.eleves.find((e) => e.id === i)!,
  se = (i: string) => D.seances.find((s) => s.id === i)!,
  ec = (i: string) => D.ecoles.find((e) => e.id === i)!,
  leProf = (i: string) => D.profs.find((p) => p.id === i)!,
  de = (c: string) => D.eleves.filter((e) => e.c === c),
  rd = (s: string, e: string) => D.rendus.find((r) => r.s === s && r.e === e),
  auto = (r: Rendu) => (r.secu ? 2 : 0) + r.rep.filter((x) => x === 0).length * 4,
  note = (r: Rendu | undefined) => (r && r.prof != null ? auto(r) + r.prof : null),
  moy = (l: Rendu[]) => {
    const n = l.map(note).filter((x) => x != null);
    return n.length ? n.reduce((a, b) => a + b) / n.length : null;
  },
  sur = (n: number | null) => (n == null ? 'Pas encore' : fr(n, 1) + ' / 20'),
  mesS = () => D.seances.filter((s) => s.p === moi.id),
  aCor = () => D.rendus.filter((r) => r.prof == null && (moi?.r !== 'p' || se(r.s)?.p === moi.id));
const etat = (s: string, e: string) => {
    const r = rd(s, e);
    return !r ? 'À faire' : r.prof == null ? 'Rendu' : 'Corrigé';
  },
  ST: Record<string, string> = {
    Actif: '',
    Active: '',
    Publié: '',
    Payé: '',
    Corrigé: '',
    Pilote: '',
    'À faire': 'r',
    'En retard': 'r',
    'À renouveler': 'r',
    Signalé: 'r',
  },
  st = (x: string) => `<span class="st ${ST[x] ?? 'g'}">${h(x)}</span>`;
// --- morceaux d'écran
const ent = (t: string, p: string, a = '') =>
    `<div class="ent"><div><h1>${t}</h1>${p ? `<p>${p}</p>` : ''}</div>${a ? `<div class="rang">${a}</div>` : ''}</div>`,
  kp = (l: [string, string | number, string][]) =>
    `<div class="kp">${l.map(([n, v, s]) => `<div>${n}<b>${v}</b><small>${s || ''}</small></div>`).join('')}</div>`,
  av = (v: number) =>
    `<div class="av" role="img" aria-label="${Math.round(v)} %"><i style="width:${v}%"></i></div>`,
  lien = (u: string, t: string, c = '') => `<a class="b ${c}" href="#${u}">${t}</a>`,
  act = (k: string, t: string, c = '', v: string | number = '') =>
    `<button type="button" class="b ${c}" data-act="${k}" data-v="${h(v)}">${t}</button>`;
const tab = (id: string, th: string[], rows: (string | number)[][], vide = 'Rien ici pour le moment.') =>
  rows.length
    ? `<div class="tabl"><table id="${id}"><thead><tr>${th.map((t) => `<th scope="col" class="${t[0] === '>' ? 'd' : ''}">${t.replace('>', '')}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td data-l="${h((th[i] || '').replace('>', ''))}" class="${(th[i] || '')[0] === '>' ? 'd' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
    : `<p class="vide">${vide}</p>`;
const cherche = (id: string, t: string) =>
  `<label class="champ" style="max-width:420px">${t}<input type="search" id="q-${id}" data-filtre="${id}"></label>`;
const barres = (l: [string, number][]) => {
  const m = Math.max(...l.map((x) => x[1]), 1);
  return `<div class="barres">${l.map(([n, v]) => `<div class="${v === m ? 'max' : ''}"><span>${fr(v, 1)}</span><i style="height:${Math.max(2, (v / m) * 78)}%"></i>${h(n)}</div>`).join('')}</div>`;
};
const figure = (k: string, c = '') =>
  TPS[k].mod
    ? `<canvas data-modele="${TPS[k].mod}" class="${c}" aria-label="${h(TPS[k].n)} en 3D, à faire tourner"></canvas>`
    : `<img src="img/${TPS[k].i}.webp" alt="${h(TPS[k].n)}">`;
const carteTP = (k: string, b: string, x = '') => {
  const t = TPS[k];
  return `<div class="carte-tp pench"><figure><img src="img/${t.i}.webp" alt=""></figure><h3>${t.n}</h3><span class="pt2">${t.m}, ${t.d} minutes</span>${x}<div class="rang">${b}</div></div>`;
};
// ===== élève
/** Une vue par page, « profil-page ». Rend null si ce qu'on demande n'existe pas. */
const V: Record<string, (i: string, e: string) => string | null> = {};
const mesSe = () => D.seances.filter((s) => s.c === el(moi.id).c),
  btnE = (s: Seance) => {
    const x = etat(s.id, moi.id);
    return x === 'À faire'
      ? lien('e-seance-' + s.id, 'Commencer', 'pt')
      : x === 'Rendu'
        ? lien('e-seance-' + s.id, 'Revoir', 'pt s')
        : lien('e-correction-' + s.id, 'Voir la correction', 'pt doux');
  };
V['e-accueil'] = () => {
  const l = mesSe(),
    f = l.filter((s) => etat(s.id, moi.id) === 'À faire'),
    s = f[0],
    r = D.rendus.filter((r) => r.e === moi.id),
    m = moy(r);
  return (
    ent(`Bonjour ${h(el(moi.id).n.split(' ')[0])}.`, `${cl(el(moi.id).c).n}, ${h(D.ecole.n)}`) +
    (s
      ? `<div class="c pl vedette"><div><span class="st">À rendre pour le ${s.j}</span><h2>${TPS[s.tp].n}</h2><p>${TPS[s.tp].r}</p>${lien('e-seance-' + s.id, 'Commencer le TP', 'inv')}</div>${figure(s.tp)}</div>`
      : `<div class="c pl"><h2>Tu as tout rendu.</h2><p style="margin-top:8px">Profite du labo libre pour t'entraîner.</p></div>`) +
    kp([
      ['TP à faire', f.length, ''],
      ['TP rendus', r.length, ''],
      ['Ta moyenne', m == null ? '…' : fr(m, 1), 'sur 20'],
    ]) +
    `<div class="ent"><h2>Tes prochains TP</h2>${lien('e-tp', 'Tout voir', 'lien')}</div><div class="gr">${f
      .slice(1)
      .concat(l.filter((s) => etat(s.id, moi.id) !== 'À faire'))
      .slice(0, 3)
      .map((s) => carteTP(s.tp, `${st(etat(s.id, moi.id))}${btnE(s)}`))
      .join('')}</div>`
  );
};
V['e-tp'] = () =>
  ent(
    'Mes TP',
    'Ceux que ton professeur a préparés, et le labo libre.',
    `<a class="b s" href="${AT}">Labo libre</a>`,
  ) +
  `<div class="gr">${mesSe()
    .slice()
    .reverse()
    .map((s) =>
      carteTP(
        s.tp,
        `${st(etat(s.id, moi.id))}${btnE(s)}`,
        `<span class="pt2">${s.mode}, pour le ${s.j}</span>`,
      ),
    )
    .join('')}</div>`;
V['e-seance'] = (i) => {
  const s = se(i);
  if (!s || s.c !== el(moi.id).c) return null;
  const t = TPS[s.tp],
    x = etat(i, moi.id);
  return (
    ent(t.n, `${t.m}, ${t.d} minutes. ${s.mode}. À rendre pour le ${s.j}.`, st(x)) +
    `<div class="duo"><div class="pile"><div class="c vedette" style="grid-template-columns:minmax(0,1fr)">${figure(s.tp)}</div><div class="c"><h2>Les étapes</h2><ol style="padding-left:1.300em;display:grid;gap:9px;margin:14px 0 0">${t.e.map((e) => `<li>${e}</li>`).join('')}</ol></div></div><div class="pile"><div class="c pa" style="background:var(--teinte)"><h3>Ton objectif</h3><p style="margin:8px 0 18px">${t.r}</p><a class="b" href="${AT}#${t.a}">Ouvrir l'atelier 3D</a></div><div class="c"><h3>Il te faut</h3><ul class="li" style="margin-top:6px">${t.mat.map((m) => `<li>${m}</li>`).join('')}</ul></div><div class="c"><h3>Après la manipulation</h3><p style="margin:8px 0 16px">${x === 'À faire' ? 'Réponds à trois questions et écris ce que tu as observé.' : x === 'Rendu' ? 'Ton compte rendu est chez ton professeur.' : 'Ta note est arrivée.'}</p>${x === 'À faire' ? lien('e-rendre-' + i, 'Écrire mon compte rendu') : x === 'Corrigé' ? lien('e-correction-' + i, 'Voir la correction') : ''}</div></div></div>`
  );
};
const ordre = (i: string, j: number) =>
  [
    [0, 1, 2],
    [2, 0, 1],
    [1, 2, 0],
  ][(i.charCodeAt(1) + j) % 3];
V['e-rendre'] = (i) => {
  const s = se(i);
  if (!s || s.c !== el(moi.id).c) return null;
  if (rd(i, moi.id)) return V['e-seance'](i, '');
  const t = TPS[s.tp];
  return (
    ent('Mon compte rendu', t.n, lien('e-seance-' + i, 'Relire les étapes', 's')) +
    `<form class="c form" data-form="rendre" data-v="${i}" style="max-width:780px"><label class="case"><input type="checkbox" name="secu"> J'ai mis les protections demandées avant de commencer. <span class="pt2">2 points</span></label>${t.q
      .map(
        (q, j) =>
          `<fieldset class="choixr"><legend>${j + 1}. ${q[0]} <span class="pt2">4 points</span></legend>${ordre(
            i,
            j,
          )
            .map((k) => `<label><input type="radio" name="q${j}" value="${k}" required>${q[k + 1]}</label>`)
            .join('')}</fieldset>`,
      )
      .join(
        '',
      )}<label class="champ">Ce que j'ai observé <span class="pt2">6 points, notés par ton professeur</span><textarea name="obs" id="obs-${i}" required minlength="20" placeholder="Décris ce que tu as fait et ce que tu as vu."></textarea></label><button class="b gd" style="justify-self:start">Rendre mon compte rendu</button></form>`
  );
};
V['e-correction'] = (i) => {
  const s = se(i),
    r = rd(i, moi.id);
  if (!r) return null;
  const t = TPS[s.tp],
    n = note(r);
  return (
    ent('Ta correction', t.n, lien('e-seance-' + i, 'Refaire le TP', 's')) +
    `<div class="duo"><div class="c"><h2>Tes réponses</h2><ul class="li" style="margin-top:10px">${t.q.map((q, j) => `<li><div><b>${q[0]}</b><br><span class="pt2">${r.rep[j] === 0 ? 'Ta réponse : ' + q[1] : `Tu as dit : ${q[r.rep[j] + 1]}. La bonne réponse : <b>${q[1]}</b>.`}</span></div>${r.rep[j] === 0 ? '<span class="st">4 / 4</span>' : '<span class="st r">0 / 4</span>'}</li>`).join('')}<li><div><b>Sécurité</b></div><span class="st ${r.secu ? '' : 'r'}">${r.secu ? 2 : 0} / 2</span></li><li><div><b>Observations</b><br><span class="pt2">${h(r.obs)}</span></div>${r.prof == null ? st('Rendu') : `<span class="st">${fr(r.prof, 1)} / 6</span>`}</li></ul></div><div class="pile"><div class="c pl">${n == null ? '<h2>En attente</h2><p style="margin-top:8px">Ton professeur n\'a pas encore noté tes observations.</p>' : `<div class="gnote" data-compte="${n}">${fr(n, 1)}<small> sur 20</small></div>`}</div>${r.com ? `<div class="c"><h3>Le mot du professeur</h3><p style="margin-top:8px">${h(r.com)}</p></div>` : ''}<div class="c pa">${
      r.rep.every((x) => x === 0)
        ? '<h3>Tout est juste</h3><p style="margin-top:8px">Aide un camarade qui bloque.</p>'
        : `<h3>À revoir</h3><ul style="padding-left:1.200em;margin-top:8px">${t.q
            .filter((q, j) => r.rep[j])
            .map((q) => `<li>${q[1]}</li>`)
            .join('')}</ul>`
    }</div></div></div>`
  );
};
const resultats = (id: string): { r: Rendu[]; comp: [string, number][] } => {
  const r = D.rendus.filter((r) => r.e === id && r.prof != null),
    pc = (f: (x: Rendu) => number) => (r.length ? (r.reduce((a, x) => a + f(x), 0) / r.length) * 100 : 0);
  return {
    r,
    comp: [
      ['Sécurité', pc((x) => (x.secu ? 1 : 0))],
      ['Connaissances', pc((x) => x.rep.filter((y) => y === 0).length / 3)],
      ['Observation', pc((x) => x.prof! / 6)],
    ],
  };
};
const vueRes = (id: string, b = 0) => {
  const { r, comp } = resultats(id);
  return r.length
    ? `<div class="duo"><div>${tab(
        't-res',
        ['TP', 'Matière', 'Date', '>Note', ''],
        r.map((x) => {
          const s = se(x.s);
          return [
            TPS[s.tp].n,
            TPS[s.tp].m,
            s.j,
            fr(note(x), 1),
            b ? lien('e-correction-' + x.s, 'Correction', 'pt s') : '',
          ];
        }),
      )}</div><div class="c"><h2>Ce qui est acquis</h2><ul class="li" style="margin-top:8px">${comp.map(([n, v]) => `<li><span>${n}</span>${av(v)}<b>${fr(v)} %</b></li>`).join('')}</ul></div></div>`
    : '<p class="vide">Aucune note pour le moment.</p>';
};
V['e-resultats'] = () =>
  ent('Mes résultats', `Moyenne : ${sur(moy(D.rendus.filter((r) => r.e === moi.id)))}`) + vueRes(moi.id, 1);
V['e-cahier'] = () =>
  ent('Mon cahier de labo', 'Tes notes restent sur cet ordinateur.') +
  `<div class="c form"><label class="champ">Mes notes<textarea id="cahier" style="min-height:320px" placeholder="Une idée, une mesure, une question à poser…">${h(D.cahier)}</textarea></label>${act('cahier', 'Enregistrer')}</div>`;
V['e-profil'] = () => {
  const e = el(moi.id);
  return (
    ent('Mon profil', '') +
    `<div class="c form" style="max-width:620px"><ul class="li"><li><span>Prénom</span><b>${h(e.n)}</b></li><li><span>Classe</span><b>${cl(e.c).n}</b></li><li><span>École</span><b>${h(D.ecole.n)}</b></li></ul><p class="pt2">Ton école gère ces informations. Une erreur ? Dis-le à ton professeur.</p>${act('quitter', 'Me déconnecter', 's')}</div>`
  );
};
// ===== professeur
V['p-accueil'] = () => {
  const S = mesS(),
    a = aCor(),
    p = S.filter((s) => !s.fin),
    pr = leProf(moi.id);
  return (
    ent(`Bonjour ${h(pr.n)}.`, `${h(pr.m)}, ${h(D.ecole.n)}`, lien('p-preparer', 'Préparer un TP')) +
    kp([
      ['Mes classes', pr.c.length, ''],
      ['Élèves', pr.c.reduce((n, c) => n + de(c).length, 0), ''],
      ['TP programmés', p.length, ''],
      ['Copies à corriger', a.length, a.length ? 'à faire' : 'rien en attente'],
    ]) +
    `<div class="duo"><div class="pile"><h2>Prochaines séances</h2>${tab(
      't-se',
      ['TP', 'Classe', 'Date', 'Code', ''],
      p.map((s) => [
        TPS[s.tp].n,
        cl(s.c).n,
        s.j,
        `<b>${s.code}</b>`,
        lien('p-direct-' + s.id, 'Ouvrir', 'pt'),
      ]),
      'Aucune séance prévue.',
    )}</div><div class="c"><h2>À corriger</h2>${
      a.length
        ? `<ul class="li" style="margin-top:8px">${a
            .slice(0, 5)
            .map(
              (r) =>
                `<li><div>${h(el(r.e).n)}<br><small>${TPS[se(r.s).tp].n}</small></div>${lien(`p-copie-${r.s}-${r.e}`, 'Corriger', 'pt s')}</li>`,
            )
            .join('')}</ul>`
        : '<p style="margin-top:8px">Toutes les copies sont corrigées.</p>'
    }</div></div>`
  );
};
V['p-classes'] = () => {
  const pr = leProf(moi.id);
  return (
    ent('Mes classes', '') +
    `<div class="gr">${pr.c
      .map((c) => {
        const l = de(c),
          r = D.rendus.filter((r) => el(r.e)?.c === c);
        return `<div class="c"><h2>${cl(c).n}</h2><ul class="li" style="margin:8px 0 14px"><li><span>Élèves</span><b>${l.length}</b></li><li><span>Copies rendues</span><b>${r.length}</b></li><li><span>Moyenne</span><b>${sur(moy(r))}</b></li></ul>${lien('p-classe-' + c, 'Voir la classe')}</div>`;
      })
      .join('')}</div>`
  );
};
V['p-classe'] = (c) => {
  if (!D.classes.some((x) => x.id === c)) return null;
  const S = D.seances.filter((s) => s.c === c);
  return (
    ent(
      cl(c).n,
      `${de(c).length} élèves, ${S.length} TP`,
      act('ajoutE', 'Ajouter un élève', 's', c) + lien('p-preparer', 'Préparer un TP'),
    ) +
    cherche('t-cl', 'Chercher un élève') +
    tab(
      't-cl',
      ['Élève', 'TP rendus', 'Avancement', '>Moyenne', ''],
      de(c).map((e) => {
        const r = D.rendus.filter((r) => r.e === e.id);
        return [
          h(e.n),
          `${r.length} sur ${S.length}`,
          av(S.length ? (r.length / S.length) * 100 : 0),
          sur(moy(r)),
          act('retireE', 'Retirer', 'pt s', e.id),
        ];
      }),
    )
  );
};
V['p-preparer'] = (k) =>
  ent('Préparer un TP', 'Trois choix, et la classe reçoit son code.') +
  `<form class="form" data-form="preparer"><fieldset class="choixr"><legend>Quel TP ?</legend>${Object.entries(
    TPS,
  )
    .filter(([i]) => D.cat[i] === 'Publié')
    .map(
      ([i, t], n) =>
        `<label><input type="radio" name="tp" value="${i}" ${(k ? i === k : !n) ? 'checked' : ''}>${t.n}<small>${t.m}, ${t.d} minutes</small></label>`,
    )
    .join('')}</fieldset><fieldset class="choixr"><legend>Pour quelle classe ?</legend>${leProf(moi.id)
    .c.map(
      (c, n) =>
        `<label><input type="radio" name="c" value="${c}" ${n ? '' : 'checked'}>${cl(c).n}<small>${de(c).length} élèves</small></label>`,
    )
    .join('')}</fieldset><fieldset class="choixr"><legend>Comment travaillent-ils ?</legend>${[
    ['Seul', 'Un élève par poste'],
    ['En groupe', 'Quatre par poste, rôles tournants'],
    ['Examen', 'Un par poste, noté'],
  ]
    .map(
      ([m, d], n) =>
        `<label><input type="radio" name="mode" value="${m}" ${n === 1 ? 'checked' : ''}>${m}<small>${d}</small></label>`,
    )
    .join(
      '',
    )}</fieldset><label class="champ" style="max-width:320px">À rendre pour le<input type="date" name="j" id="p-date" required></label><div class="rang"><button class="b gd">Créer la séance</button><span id="postes" class="pt2"></span></div></form>`;
V['p-direct'] = (i) => {
  const s = se(i);
  if (!s) return null;
  const t = TPS[s.tp],
    l = de(s.c),
    f = l.filter((e) => rd(i, e.id)).length;
  return (
    ent(
      t.n,
      `${cl(s.c).n}, ${s.mode.toLowerCase()}, pour le ${s.j}`,
      act('copie', 'Copier le code', 's', s.code) + `<a class="b" href="${AT}#${t.a}">Projeter le TP</a>`,
    ) +
    `<div class="duo"><div>${tab(
      't-dir',
      ['Élève', 'État', 'Aide', '>Note', ''],
      l.map((e) => {
        const r = rd(i, e.id);
        return [
          h(e.n),
          st(etat(i, e.id)),
          !r && D.aide.includes(e.id) ? act('aide', 'Aider', 'pt alerte', e.id) : '',
          r ? sur(note(r)) : '',
          r ? lien(`p-copie-${i}-${e.id}`, r.prof == null ? 'Corriger' : 'Revoir', 'pt s') : '',
        ];
      }),
    )}</div><div class="pile"><div class="c pl"><h3>Code à écrire au tableau</h3><div class="code-g" style="margin-top:12px">${s.code}</div></div><div class="c"><h3>${f} copie${f > 1 ? 's' : ''} sur ${l.length}</h3><div style="margin-top:12px">${av((f / l.length) * 100)}</div></div><div class="c"><h3>Déroulé</h3><ol style="padding-left:1.300em;margin:10px 0 0;display:grid;gap:7px">${t.e.map((e) => `<li>${e}</li>`).join('')}</ol></div></div></div>`
  );
};
V['p-corriger'] = () => {
  const a = aCor(),
    f = D.rendus.filter((r) => r.prof != null && se(r.s)?.p === moi.id);
  const L = (l: Rendu[]) =>
    l.map((r) => [
      h(el(r.e)?.n || 'Élève retiré'),
      TPS[se(r.s).tp].n,
      cl(se(r.s).c).n,
      `${auto(r)} / 14`,
      r.prof == null ? '' : sur(note(r)),
      lien(`p-copie-${r.s}-${r.e}`, r.prof == null ? 'Corriger' : 'Revoir', r.prof == null ? 'pt' : 'pt s'),
    ]);
  const th = ['Élève', 'TP', 'Classe', 'Note automatique', '>Note finale', ''];
  return (
    ent('Corriger', 'Les questions sont déjà notées sur 14. Il vous reste les observations, sur 6.') +
    `<h2>${a.length} en attente</h2>` +
    tab('t-ac', th, L(a), 'Toutes les copies sont corrigées.') +
    `<h2>Déjà corrigées</h2>` +
    tab('t-co', th, L(f))
  );
};
V['p-copie'] = (i, e) => {
  const r = rd(i, e),
    s = se(i);
  if (!r || !el(e)) return null;
  const t = TPS[s.tp];
  return (
    ent(h(el(e).n), `${t.n}, ${cl(s.c).n}`, lien('p-corriger', 'Toutes les copies', 's')) +
    `<div class="duo"><div class="c"><h2>Ses observations</h2><p style="margin:12px 0 22px;font-size:19px">${h(r.obs)}</p><h3>Ses réponses</h3><ul class="li" style="margin-top:6px">${t.q.map((q, j) => `<li><div>${q[0]}<br><small>${q[r.rep[j] + 1]}</small></div><span class="st ${r.rep[j] ? 'r' : ''}">${r.rep[j] ? 0 : 4} / 4</span></li>`).join('')}<li><div>Sécurité</div><span class="st ${r.secu ? '' : 'r'}">${r.secu ? 2 : 0} / 2</span></li></ul></div><form class="c form" data-form="copie" data-v="${i}-${e}"><h3>Note automatique : ${auto(r)} / 14</h3><label class="champ" for="n-obs"><span>Observations : <b id="v-obs">${fr(r.prof ?? 3, 1)}</b> / 6</span><input type="range" id="n-obs" name="prof" min="0" max="6" step="0.5" value="${r.prof ?? 3}" data-base="${auto(r)}"></label><div class="gnote"><span id="v-tot">${fr(auto(r) + (r.prof ?? 3), 1)}</span><small> sur 20</small></div><label class="champ">Un mot pour l'élève<textarea name="com" id="com-${i}-${e}" style="min-height:100px">${h(r.com)}</textarea></label><button class="b">Envoyer la note</button><p class="pt2">L'élève et ses parents la voient tout de suite.</p></form></div>`
  );
};
V['p-tp'] = () =>
  ent('Les TP', 'Choisissez, puis programmez pour une classe.') +
  `<div class="gr">${Object.keys(TPS)
    .map((k) =>
      carteTP(
        k,
        D.cat[k] === 'Publié'
          ? `<a class="b pt s" href="${AT}#${TPS[k].a}">Essayer</a>${lien('p-preparer-' + k, 'Programmer', 'pt')}`
          : `${st(D.cat[k])}<span class="pt2">Pas encore disponible</span>`,
      ),
    )
    .join('')}</div>`;
V['p-profil'] = () => {
  const p = leProf(moi.id);
  return (
    ent('Mon profil', '') +
    `<form class="c form" data-form="profilP" style="max-width:620px"><label class="champ">Nom affiché aux élèves<input name="n" id="pp-n" value="${h(p.n)}" required></label><label class="champ">Matière<input name="m" id="pp-m" value="${h(p.m)}" required></label><div class="rang"><button class="b">Enregistrer</button>${act('quitter', 'Me déconnecter', 's')}</div></form>`
  );
};
// ===== direction
const parClasse = () =>
  D.classes.map((c) => {
    const r = D.rendus.filter((r) => el(r.e)?.c === c.id);
    return { ...c, nb: de(c.id).length, r, m: moy(r) };
  });
V['d-accueil'] = () => {
  const P = parClasse(),
    x = D.paiements.filter((p) => p.k === 'k1' && p.s !== 'Payé')[0],
    faible = P.filter((p) => p.m != null).sort((a, b) => a.m! - b.m!)[0];
  return (
    ent(
      "Votre école en un coup d'œil",
      `${h(D.ecole.n)}, ${h(D.ecole.v)}`,
      lien('d-rapports', 'Lire le rapport'),
    ) +
    kp([
      ['Élèves inscrits', D.eleves.length, `${D.classes.length} classes`],
      [
        'Professeurs',
        D.profs.filter((p) => p.s === 'Actif').length,
        `${D.profs.filter((p) => p.s === 'Invité').length} invité`,
      ],
      ['TP programmés', D.seances.length, ''],
      ['Moyenne aux TP', fr(moy(D.rendus) || 0, 1), 'sur 20'],
    ]) +
    `<div class="duo"><div class="c"><h2>Moyenne par classe</h2><div style="margin-top:18px">${barres(P.map((p) => [p.n, p.m || 0]))}</div>${P.some((p) => p.m == null) ? '<p class="pt2" style="margin-top:12px">Zéro : aucune copie corrigée pour l\'instant.</p>' : ''}</div><div class="pile">${x ? `<div class="c pl"><h3>Prochain paiement</h3><p style="margin:8px 0 16px">${h(x.o)} : <b>${fr(x.m)} FCFA</b>, le ${x.j}.</p>${lien('d-offre', "Voir l'abonnement", 'inv')}</div>` : ''}${faible && faible.m! < 12 ? `<div class="c"><h3>À soutenir</h3><p style="margin-top:8px">${faible.n} a ${fr(faible.m, 1)} de moyenne sur ${faible.r.length} copies.</p></div>` : ''}<div class="c"><h3>Copies en attente</h3><p style="margin-top:8px">${D.rendus.filter((r) => r.prof == null).length} compte(s) rendu(s) à corriger par les professeurs.</p></div></div></div>`
  );
};
V['d-classes'] = () =>
  ent('Classes', '', act('ajoutC', 'Créer une classe')) +
  tab(
    't-dc',
    ['Classe', '>Élèves', 'Professeurs', '>TP', '>Moyenne'],
    parClasse().map((c) => [
      h(c.n),
      c.nb,
      h(
        D.profs
          .filter((p) => p.c.includes(c.id))
          .map((p) => p.n)
          .join(', '),
      ) || 'Aucun',
      D.seances.filter((s) => s.c === c.id).length,
      sur(c.m),
    ]),
  );
V['d-profs'] = () =>
  ent('Professeurs', '', act('invite', 'Inviter un professeur')) +
  tab(
    't-pr',
    ['Nom', 'Matière', 'Classes', '>TP créés', 'Statut', ''],
    D.profs.map((p) => [
      h(p.n),
      h(p.m),
      p.c.map((c) => h(cl(c).n)).join(', ') || 'Aucune',
      D.seances.filter((s) => s.p === p.id).length,
      st(p.s),
      p.s === 'Invité' ? act('active', 'Activer', 'pt s', p.id) : '',
    ]),
  );
V['d-rapports'] = () => {
  const T = Object.keys(TPS)
      .map((k) => {
        const r = D.rendus.filter((r) => se(r.s)?.tp === k);
        return {
          k,
          n: r.length,
          m: moy(r),
          faux: TPS[k].q.map((q, j) => [q[0], r.filter((x) => x.rep[j]).length, r.length] as const),
        };
      })
      .filter((t) => t.n),
    F = T.flatMap((t) => t.faux.map((f) => [...f, TPS[t.k].n] as const))
      .filter((f) => f[1])
      .sort((a, b) => b[1] / b[2] - a[1] / a[2])
      .slice(0, 4);
  return (
    ent('Rapports', 'Calculés à partir des copies rendues.', act('csv', 'Copier pour un tableur', 's')) +
    `<div class="duo"><div class="pile"><h2>Par TP</h2>${tab(
      't-rap',
      ['TP', 'Matière', '>Copies', '>Moyenne'],
      T.map((t) => [TPS[t.k].n, TPS[t.k].m, t.n, sur(t.m)]),
    )}</div><div class="c"><h2>Les questions les plus ratées</h2><ul class="li" style="margin-top:8px">${F.map((f) => `<li><div>${f[0]}<br><small>${f[3]}</small></div><span class="st r">${f[1]} sur ${f[2]}</span></li>`).join('') || '<li>Aucune erreur pour le moment.</li>'}</ul></div></div>`
  );
};
V['d-offre'] = () => {
  const o = D.ecole.o;
  return (
    ent('Abonnement', 'Montants en FCFA. Exemple de facturation.') +
    `<div class="gr">${Object.entries(PLANS)
      .map(
        ([n, p]) =>
          `<div class="c ${n === o ? 'pl' : ''}"><h3>${n}</h3><div class="px" style="margin:10px 0 16px">${p ? fr(p) : 'Gratuit'}</div>${n === o ? '<span class="st">Votre offre</span>' : act('offre', 'Passer à cette offre', 's', n)}</div>`,
      )
      .join('')}</div><h2>Factures</h2>` +
    tab(
      't-fa',
      ['Objet', 'Échéance', 'Statut', '>Montant'],
      D.paiements.filter((p) => p.k === 'k1').map((p) => [h(p.o), p.j, st(p.s), fr(p.m)]),
    )
  );
};
V['d-ecole'] = () =>
  ent('Mon école', '') +
  `<div class="duo"><form class="c form" data-form="ecole"><label class="champ">Nom<input name="n" id="ec-n" value="${h(D.ecole.n)}" required></label><div class="deux"><label class="champ">Ville<input name="v" id="ec-v" value="${h(D.ecole.v)}" required></label><label class="champ">Ordinateurs<input name="pc" id="ec-pc" type="number" min="1" value="${D.ecole.pc}" required></label></div><div class="rang"><button class="b">Enregistrer</button>${act('quitter', 'Me déconnecter', 's')}</div></form><div class="c pa"><h3>Assez d'ordinateurs ?</h3><p style="margin-top:8px">Avec ${D.ecole.pc} postes, ${D.ecole.pc * 4} élèves travaillent en même temps, à quatre par poste.</p></div></div>`;
// ===== parent
V['f-accueil'] = () => {
  const e = el(moi.id),
    r = D.rendus.filter((r) => r.e === e.id && r.prof != null).slice(-1)[0],
    p = e.n.split(' ')[0],
    nx = D.seances.filter((s) => s.c === e.c && !rd(s.id, e.id))[0];
  if (!r) return ent(`Bonjour`, `${h(e.n)} n'a pas encore de note.`);
  const t = TPS[se(r.s).tp],
    j = r.rep.findIndex((x) => x);
  return (
    ent('Bonjour', `${h(e.n)}, ${cl(e.c).n}`) +
    `<div class="c pl vedette"><div><span class="st">Dernier TP noté</span><h2>${h(p)} a eu ${fr(note(r), 1)} sur 20</h2><p>${t.n}, ${t.m}.</p>${lien('f-resultats', 'Voir le détail', 'inv')}</div><img src="img/${t.i}.webp" alt=""></div><div class="gr"><div class="c"><h3>${j < 0 ? 'Tout est compris' : 'Demandez-lui ce soir'}</h3><p style="margin-top:8px">${j < 0 ? `${h(p)} a répondu juste à toutes les questions.` : `« ${t.q[j][0]} » La réponse : ${t.q[j][1].charAt(0).toLowerCase() + t.q[j][1].slice(1)}.`}</p></div><div class="c"><h3>Le mot du professeur</h3><p style="margin-top:8px">${h(r.com) || 'Pas de commentaire cette fois.'}</p></div><div class="c"><h3>Prochain TP</h3><p style="margin-top:8px">${nx ? `${TPS[nx.tp].n}, à rendre pour le ${nx.j}.` : 'Rien de prévu pour le moment.'}</p></div></div>`
  );
};
V['f-resultats'] = () =>
  ent(
    `Les résultats de ${h(el(moi.id).n.split(' ')[0])}`,
    `Moyenne : ${sur(moy(D.rendus.filter((r) => r.e === moi.id)))}`,
  ) + vueRes(moi.id);
V['f-messages'] = () => {
  D.messages.forEach((m) => (m.lu = true));
  garde();
  return (
    ent('Messages', 'Échangez avec le professeur.') +
    `<div class="duo"><div class="pile">${D.messages
      .slice()
      .reverse()
      .map(
        (m) =>
          `<div class="c ${m.moi ? 'pa' : ''}" ${m.moi ? 'style="background:var(--teinte)"' : ''}><h3>${h(m.de)}</h3><p style="margin:8px 0">${h(m.t)}</p><span class="pt2">${h(m.j)}</span></div>`,
      )
      .join(
        '',
      )}</div><form class="c form" data-form="message"><label class="champ">Votre message à M. Mbarga<textarea name="t" id="msg-f" required minlength="3"></textarea></label><button class="b">Envoyer</button></form></div>`
  );
};
V['f-reglages'] = () =>
  ent('Réglages', '') +
  `<div class="c form" style="max-width:620px"><h3>Me prévenir quand…</h3>${[
    ['note', 'Une note arrive'],
    ['retard', "Un TP n'est pas rendu à temps"],
    ['semaine', 'Un résumé chaque dimanche'],
  ]
    .map(
      ([k, t]) =>
        `<label class="case"><input type="checkbox" id="al-${k}" data-alerte="${k}" ${D.alertes[k] ? 'checked' : ''}> ${t}</label>`,
    )
    .join(
      '',
    )}<p class="pt2">Les messages arriveront dans HelpDigiSchool. L'envoi réel n'est pas branché dans cette démonstration.</p>${act('quitter', 'Me déconnecter', 's')}</div>`;
// ===== équipe HelpDigiLab
const SE = ['Démonstration', 'Pilote', 'Active', 'À renouveler', 'Perdue'];
V['a-accueil'] = () => {
  const E = D.ecoles,
    P = D.paiements,
    som = (s: string) => P.filter((p) => p.s === s).reduce((a, p) => a + p.m, 0);
  return (
    ent('Tableau de bord', 'Données de démonstration.', lien('a-ecoles', 'Voir les écoles')) +
    kp([
      ['Écoles actives', E.filter((e) => e.s === 'Active').length, `sur ${E.length}`],
      ['Encaissé', fr(som('Payé')), 'FCFA'],
      ['À recevoir', fr(som('À venir')), 'FCFA'],
      ['En retard', fr(som('En retard')), 'FCFA'],
    ]) +
    `<div class="duo"><div class="c"><h2>Écoles par statut</h2><div style="margin-top:18px">${barres(SE.map((s) => [s, E.filter((e) => e.s === s).length]))}</div></div><div class="c"><h2>À faire</h2><ul class="li" style="margin-top:8px">${P.filter(
      (p) => p.s === 'En retard',
    )
      .map(
        (p) =>
          `<li><div>${h(ec(p.k)?.n)}<br><small>Paiement en retard</small></div>${lien('a-ecole-' + p.k, 'Appeler', 'pt s')}</li>`,
      )
      .join('')}${E.filter((e) => e.s === 'À renouveler' || e.s === 'Démonstration')
      .map(
        (e) =>
          `<li><div>${h(e.n)}<br><small>${e.s === 'À renouveler' ? 'À renouveler' : 'Démonstration à suivre'}</small></div>${lien('a-ecole-' + e.id, 'Ouvrir', 'pt s')}</li>`,
      )
      .join('')}${Object.entries(D.cat)
      .filter(([k, s]) => s !== 'Publié')
      .map(
        ([k, s]) =>
          `<li><div>${TPS[k].n}<br><small>TP ${s.toLowerCase()}</small></div>${lien('a-catalogue', 'Traiter', 'pt s')}</li>`,
      )
      .join('')}</ul></div></div>`
  );
};
V['a-ecoles'] = () =>
  ent('Écoles', `${D.ecoles.length} au total`, lien('inscription', 'Ajouter une école')) +
  cherche('t-ec', 'Chercher une école, une ville ou un statut') +
  tab(
    't-ec',
    ['École', 'Ville', 'Offre', '>Élèves', 'Statut', ''],
    D.ecoles.map((e) => [
      h(e.n),
      h(e.v),
      h(e.o),
      fr(e.e),
      st(e.s),
      lien('a-ecole-' + e.id, 'Ouvrir', 'pt s'),
    ]),
  );
V['a-ecole'] = (i) => {
  const e = ec(i);
  if (!e) return null;
  return (
    ent(h(e.n), `${h(e.v)}, ${fr(e.e)} élèves, offre ${h(e.o)}`, st(e.s)) +
    `<div class="duo"><div class="pile"><h2>Paiements</h2>${tab(
      't-ep',
      ['Objet', 'Échéance', 'Statut', '>Montant'],
      D.paiements.filter((p) => p.k === i).map((p) => [h(p.o), p.j, st(p.s), fr(p.m)]),
      'Aucun paiement enregistré.',
    )}</div><form class="c form" data-form="fiche" data-v="${i}"><label class="champ">Statut<select name="s" id="fi-s">${SE.map((s) => `<option ${s === e.s ? 'selected' : ''}>${s}</option>`).join('')}</select></label><label class="champ">Note de suivi<textarea name="note" id="fi-n">${h(e.note)}</textarea></label><button class="b">Enregistrer</button></form></div>`
  );
};
V['a-catalogue'] = () =>
  ent('Catalogue de TP', 'Un TP retiré disparaît aussitôt chez les professeurs.') +
  `<div class="gr">${Object.keys(TPS)
    .map((k) =>
      carteTP(
        k,
        `${st(D.cat[k])}${act('cat', D.cat[k] === 'Publié' ? 'Retirer' : 'Publier', 'pt ' + (D.cat[k] === 'Publié' ? 's' : ''), k)}`,
      ),
    )
    .join('')}</div>`;
V['a-paiements'] = () =>
  ent('Paiements', 'Montants en FCFA.', act('ajoutF', 'Enregistrer un paiement')) +
  cherche('t-pa', 'Chercher') +
  tab(
    't-pa',
    ['École', 'Objet', 'Échéance', 'Statut', '>Montant', ''],
    D.paiements.map((p) => [
      h(ec(p.k)?.n),
      h(p.o),
      p.j,
      st(p.s),
      fr(p.m),
      p.s !== 'Payé' ? act('paye', 'Marquer payé', 'pt s', p.id) : '',
    ]),
  );
V['a-equipe'] = () =>
  ent('Équipe', 'Qui peut voir quoi.', act('ajoutU', "Inviter quelqu'un")) +
  tab(
    't-eq',
    ['Nom', 'Rôle', 'Statut'],
    D.equipe.map((u) => [h(u.n), h(u.r), st(u.s)]),
  ) +
  `<div class="c"><h3>Repartir de zéro</h3><p style="margin:8px 0 16px">Remet les données de démonstration d'origine sur cet appareil.</p>${act('zero', 'Tout remettre à zéro', 'alerte')}</div>`;
// ===== accès
let prof = 'e';
const PR = [
  ['e', 'Élève'],
  ['p', 'Professeur'],
  ['d', 'Direction'],
  ['f', 'Parent'],
];
const acces = (t: string, f: string, k = 'coeur') =>
  `<div class="acces"><aside><a class="marque" href="#accueil">${document.querySelector('#tete .marque')!.innerHTML}</a><canvas data-modele="${k}" aria-label="Modèle 3D à faire tourner"></canvas><p>${t}</p></aside><div>${f}</div></div>`;
const X: Record<string, () => string> = {
  connexion: () =>
    acces(
      prof === 'e' ? "Ta paillasse t'attend." : 'La paillasse est prête.',
      `<form class="form" data-form="connexion"><h1>${prof === 'a' ? 'Espace équipe' : 'Se connecter'}</h1>${prof === 'a' ? '' : `<div class="puces" role="group" aria-label="Votre profil">${PR.map(([k, n]) => `<button type="button" data-act="profil" data-v="${k}" aria-pressed="${k === prof}">${n}</button>`).join('')}</div>`}${prof === 'e' ? `<label class="champ">Code de la classe<input name="code" id="cx-code" value="TD-4827" required autocomplete="off" style="font-size:24px;font-weight:600;letter-spacing:.05em"></label><label class="champ">Ton prénom<select name="qui" id="cx-qui"></select></label>` : `<label class="champ">Adresse mail<input name="mail" id="cx-mail" type="email" value="${{ p: 'professeur', d: 'direction', f: 'parent', a: 'equipe' }[prof]}@exemple.cm" required></label><label class="champ">Mot de passe<input name="mdp" id="cx-mdp" type="password" placeholder="Inutile dans la démonstration" autocomplete="off"></label>`}<p class="err" id="cx-err" role="alert" hidden></p><button class="b gd">Entrer</button><p class="demo-n">Démonstration : aucun mot de passe n'est vérifié ni gardé. N'écrivez pas un vrai mot de passe.</p><div class="rang">${prof === 'e' ? '' : lien('oubli', 'Mot de passe oublié', 'lien')}${lien('inscription', 'Inscrire mon école', 'lien')}${prof === 'a' ? act('profil', 'Retour', 'lien', 'e') : act('profil', 'Équipe HelpDigiLab', 'lien', 'a')}</div></form>`,
      prof === 'e' ? 'reactions' : 'coeur',
    ),
  oubli: () =>
    acces(
      'Cela arrive à tout le monde.',
      `<form class="form" data-form="oubli"><h1>Mot de passe oublié</h1><p>Écrivez votre adresse. Vous recevrez un lien pour en choisir un nouveau.</p><label class="champ">Adresse mail<input type="email" id="ou-mail" name="mail" required></label><button class="b">Recevoir le lien</button><p class="demo-n">Les élèves n'ont pas de mot de passe : leur code vient du professeur.</p>${lien('connexion', 'Revenir à la connexion', 'lien')}</form>`,
      'microscope',
    ),
  inscription: () =>
    acces(
      'Ouvrez un laboratoire, sans construire.',
      `<form class="form" data-form="inscription"><h1>Inscrire mon école</h1><label class="champ">Nom de l'école<input name="n" id="in-n" required></label><div class="deux"><label class="champ">Ville<input name="v" id="in-v" required></label><label class="champ">Nombre d'élèves<input name="e" id="in-e" type="number" min="10" required></label></div><fieldset class="choixr"><legend>Pour commencer</legend>${Object.keys(
        PLANS,
      )
        .map(
          (p, i) =>
            `<label><input type="radio" name="o" value="${p}" ${i === 1 ? 'checked' : ''}>${p}<small>${PLANS[p] ? fr(PLANS[p]) + ' FCFA par an' : 'Gratuit'}</small></label>`,
        )
        .join(
          '',
        )}</fieldset><label class="case"><input type="checkbox" required id="in-ok"> <span>J'accepte les <a href="#conditions">conditions</a>.</span></label><button class="b gd">Demander l'ouverture</button><p class="demo-n">Démonstration : l'école s'ajoute à la liste de l'équipe, sur cet appareil seulement.</p>${lien('connexion', "J'ai déjà un compte", 'lien')}</form>`,
      'circuit',
    ),
};
const noms = () => {
  const s = D.seances.find((s) => s.code === champ('cx-code')?.value.trim().toUpperCase()),
    q = $('cx-qui');
  if (q)
    q.innerHTML = s
      ? de(s.c)
          .map((e) => `<option value="${e.id}">${h(e.n)}</option>`)
          .join('')
      : '<option value="">Écris d\'abord le code</option>';
};
// ===== coquille
/** Notifications de chaque profil : [texte, page]. */
const ALERTES: Record<string, () => string[][]> = {
    e: () =>
      mesSe()
        .filter((s) => etat(s.id, moi.id) === 'À faire')
        .map((s) => [`${TPS[s.tp].n} : à rendre pour le ${s.j}`, 'e-seance-' + s.id]),
    p: () => aCor().map((r) => [`${el(r.e)?.n} a rendu : ${TPS[se(r.s).tp].n}`, `p-copie-${r.s}-${r.e}`]),
    d: () =>
      D.paiements.filter((p) => p.k === 'k1' && p.s !== 'Payé').map((p) => [`${p.o} : le ${p.j}`, 'd-offre']),
    f: () => D.messages.filter((m) => !m.lu && !m.moi).map((m) => [`Message de ${m.de}`, 'f-messages']),
    a: () =>
      D.paiements
        .filter((p) => p.s === 'En retard')
        .map((p) => [`${ec(p.k)?.n} : paiement en retard`, 'a-ecole-' + p.k]),
  },
  alertes = () => ALERTES[moi.r]();
const coquille = (k: string, html: string) => {
  const R = ROLES[moi.r],
    n = alertes().length,
    c = moi.r === 'p' ? aCor().length : 0,
    nom = moi.r === 'e' ? el(moi.id).n : moi.r === 'p' ? leProf(moi.id).n : R[1],
    on =
      {
        seance: 'tp',
        rendre: 'tp',
        correction: 'resultats',
        classe: 'classes',
        direct: 'accueil',
        copie: 'corriger',
      }[k] || (moi.r === 'a' && k === 'ecole' ? 'ecoles' : k),
    L = R[2]
      .map(
        ([i, t, g]) =>
          `<a href="#${moi.r}-${i}" ${i === on ? 'aria-current="page"' : ''}>${ic(g)}<span>${t}</span>${i === 'corriger' && c ? `<em>${c}</em>` : ''}</a>`,
      )
      .join(''),
    lg = document.querySelector('#tete .marque')!.innerHTML;
  return `<div class="coq"><aside class="lat"><a class="marque" href="#accueil">${lg}</a><nav aria-label="${R[0]}">${L}</nav><div class="qui"><div style="display:flex;gap:10px;align-items:center;padding:0 6px"><span class="ava">${h(
    nom
      .replace(/^(M\.|Mme) /, '')
      .slice(0, 2)
      .toUpperCase(),
  )}</span><span style="line-height:1.3"><b>${h(nom)}</b><br><span class="pt2">${R[0]}</span></span></div>${`<button class="b s pt" data-act="quitter">${ic('sortie')}Se déconnecter</button>`}</div></aside><div><div class="haut-app"><a class="marque" href="#accueil">${lg}</a><b>${R[0]}</b><label><span style="position:absolute;clip-path:inset(50%)">Changer d'espace</span><select id="espace">${Object.entries(
    ROLES,
  )
    .map(([r, x]) => `<option value="${r}" ${r === moi.r ? 'selected' : ''}>Voir : ${x[0]}</option>`)
    .join(
      '',
    )}</select></label><button class="rond" data-act="alertes" aria-label="${n} notification${n > 1 ? 's' : ''}">${ic('cloche')}${n ? `<em>${n}</em>` : ''}</button></div><main class="corps" id="corps">${html}</main></div><nav class="tel-n" aria-label="${R[0]}">${L}</nav></div>`;
};
const entre = (r: string) => {
  session({ r, id: COMPTE[r] || r });
  aller(r + '-accueil');
};
const aller = (u: string) => {
  if (location.hash === '#' + u) peindre(u);
  else location.hash = u;
};
let actuel = '';
const peindre = (u: string) => {
  const m = u.match(/^([epdfa])-([a-z]+)(?:-([a-z0-9]+))?(?:-([a-z0-9]+))?$/);
  let html: string | undefined;
  if (X[u]) {
    actuel = u;
    html = X[u]();
  } else if (m) {
    if (!moi || moi.r !== m[1]) {
      if (!moi) {
        prof = m[1];
        actuel = 'connexion';
        html = X.connexion();
      } else session({ r: m[1], id: COMPTE[m[1]] || m[1] });
    }
    if ((moi?.r === 'e' || moi?.r === 'f') && !el(moi.id)) moi.id = D.eleves[0].id;
    if (!html) {
      const f = V[m[1] + '-' + m[2]];
      let c = f && f(m[3], m[4]);
      if (!c)
        c = ent(
          'Page introuvable',
          "Cette page n'existe pas ou n'existe plus.",
          lien(m[1] + '-accueil', "Retour à l'accueil"),
        );
      actuel = u;
      html = coquille(m[2], c);
    }
  } else return false;
  libere();
  $('app').innerHTML = html;
  $('app').hidden = false;
  document.body.classList.add('app');
  noms();
  const d = champ('p-date');
  if (d) {
    const t = new Date(Date.now() + 12 * 864e5);
    d.value = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    postes();
  }
  modeles();
  const g = $('app').querySelector<HTMLElement>('[data-compte]');
  if (g && !calme()) {
    const v = +g.dataset.compte!,
      t0 = performance.now(),
      p = (t: number) => {
        const q = Math.min(1, (t - t0) / 1000);
        g.firstChild!.textContent = fr(v * (1 - (1 - q) ** 3), 1);
        if (q < 1) requestAnimationFrame(p);
      };
    requestAnimationFrame(p);
  }
  return true;
};
const refait = () => {
    garde();
    const y = scrollY;
    peindre(actuel);
    scrollTo(0, y);
  },
  calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
let minuteur: ReturnType<typeof setTimeout>;
const dit = (t: string) => {
  const b = $('toast');
  b.textContent = t;
  b.classList.add('on');
  clearTimeout(minuteur);
  minuteur = setTimeout(() => b.classList.remove('on'), 2600);
};
const boite = $<HTMLDialogElement>('modale');
const modale = (t: string, c: string) => {
    boite.innerHTML = `<div class="form"><h2>${t}</h2>${c}</div>`;
    boite.showModal();
  },
  ferme = () => boite.open && boite.close(),
  annule = '<button type="button" class="b s" data-act="ferme">Annuler</button>';
const postes = () => {
  const f = document.querySelector<HTMLFormElement>('[data-form=preparer]');
  if (!f) return;
  const x = new FormData(f),
    n = de(String(x.get('c'))).length,
    p = x.get('mode') === 'En groupe' ? Math.ceil(n / 4) : n;
  $('postes').textContent =
    `${p} ordinateur${p > 1 ? 's' : ''} nécessaire${p > 1 ? 's' : ''}, vous en avez ${D.ecole.pc}.`;
};
// ===== actions
const A: Record<string, (v: string) => void> = {
  profil(v) {
    prof = v;
    peindre('connexion');
  },
  quitter() {
    session(null);
    prof = 'e';
    aller('connexion');
  },
  ferme,
  alertes() {
    const l = alertes();
    modale(
      'Notifications',
      `${l.length ? `<ul class="li">${l.map(([t, u]) => `<li><span>${h(t)}</span><a class="b pt s" href="#${u}" data-act="ferme">Ouvrir</a></li>`).join('')}</ul>` : '<p>Rien de nouveau.</p>'}<button type="button" class="b" data-act="ferme">Fermer</button>`,
    );
  },
  cahier() {
    D.cahier = champ('cahier').value;
    garde();
    dit('Cahier enregistré');
  },
  async copie(v) {
    try {
      await navigator.clipboard.writeText(v);
      dit('Copié : ' + (v.length < 20 ? v : 'collez-le dans votre tableur'));
    } catch {
      modale(
        'À copier',
        `<label class="champ">Sélectionnez puis copiez<textarea readonly>${h(v)}</textarea></label><button type="button" class="b" data-act="ferme">Fermer</button>`,
      );
    }
  },
  csv() {
    A.copie(
      ['Élève\tClasse\tTP\tNote']
        .concat(
          D.rendus
            .filter((r) => el(r.e))
            .map((r) =>
              [
                el(r.e).n,
                cl(el(r.e).c).n,
                TPS[se(r.s).tp].n,
                note(r) == null ? 'à corriger' : fr(note(r), 1),
              ].join('\t'),
            ),
        )
        .join('\n'),
    );
  },
  aide(v) {
    D.aide = D.aide.filter((x) => x !== v);
    refait();
    dit(`${el(v).n} : aide donnée`);
  },
  ajoutE(c) {
    modale(
      'Ajouter un élève',
      `<form class="form" data-form="ajoutE" data-v="${c}"><label class="champ">Prénom et initiale<input name="n" id="ae-n" required maxlength="30" placeholder="Awa N."></label><div class="rang"><button class="b">Ajouter</button>${annule}</div></form>`,
    );
  },
  retireE(v) {
    modale(
      `Retirer ${h(el(v).n)} ?`,
      `<p>Ses copies seront supprimées de cette démonstration.</p><div class="rang"><button type="button" class="b alerte" data-act="retireOk" data-v="${v}">Retirer</button>${annule}</div>`,
    );
  },
  retireOk(v) {
    D.eleves = D.eleves.filter((e) => e.id !== v);
    D.rendus = D.rendus.filter((r) => r.e !== v);
    ferme();
    refait();
    dit('Élève retiré');
  },
  ajoutC() {
    modale(
      'Créer une classe',
      `<form class="form" data-form="ajoutC"><label class="champ">Nom<input name="n" id="ac-n" required maxlength="30" placeholder="Seconde C"></label><label class="champ">Professeur<select name="p" id="ac-p">${D.profs.map((p) => `<option value="${p.id}">${h(p.n)}</option>`).join('')}</select></label><div class="rang"><button class="b">Créer</button>${annule}</div></form>`,
    );
  },
  invite() {
    modale(
      'Inviter un professeur',
      `<form class="form" data-form="invite"><label class="champ">Nom<input name="n" id="iv-n" required></label><label class="champ">Matière<input name="m" id="iv-m" required></label><label class="champ">Classe<select name="c" id="iv-c">${D.classes.map((c) => `<option value="${c.id}">${h(c.n)}</option>`).join('')}</select></label><div class="rang"><button class="b">Inviter</button>${annule}</div></form>`,
    );
  },
  active(v) {
    leProf(v).s = 'Actif';
    refait();
    dit('Professeur activé');
  },
  offre(v) {
    modale(
      `Passer à ${h(v)} ?`,
      `<p>${PLANS[v] ? fr(PLANS[v]) + ' FCFA par an.' : 'Offre gratuite, sans suivi ni notes.'} Votre conseiller vous rappellera avant tout paiement.</p><div class="rang"><button type="button" class="b" data-act="offreOk" data-v="${h(v)}">Confirmer</button>${annule}</div>`,
    );
  },
  offreOk(v) {
    D.ecole.o = v;
    const e = ec('k1');
    if (e) e.o = v;
    ferme();
    refait();
    dit('Offre changée : ' + v);
  },
  cat(k) {
    D.cat[k] = D.cat[k] === 'Publié' ? 'Brouillon' : 'Publié';
    refait();
    dit(`${TPS[k].n} : ${D.cat[k].toLowerCase()}`);
  },
  paye(v) {
    D.paiements.find((p) => p.id === v)!.s = 'Payé';
    refait();
    dit('Paiement enregistré');
  },
  ajoutF() {
    modale(
      'Enregistrer un paiement',
      `<form class="form" data-form="ajoutF"><label class="champ">École<select name="k" id="af-k">${D.ecoles.map((e) => `<option value="${e.id}">${h(e.n)}</option>`).join('')}</select></label><label class="champ">Objet<input name="o" id="af-o" required value="Labo, premier versement"></label><label class="champ">Montant en FCFA<input name="m" id="af-m" type="number" min="1000" step="1000" required value="75000"></label><div class="rang"><button class="b">Enregistrer</button>${annule}</div></form>`,
    );
  },
  ajoutU() {
    modale(
      "Inviter quelqu'un",
      `<form class="form" data-form="ajoutU"><label class="champ">Nom<input name="n" id="au-n" required></label><label class="champ">Rôle<select name="r" id="au-r"><option>Commercial</option><option>Professeur auteur</option><option>Tous les droits</option></select></label><div class="rang"><button class="b">Inviter</button>${annule}</div></form>`,
    );
  },
  zero() {
    modale(
      'Tout remettre à zéro ?',
      `<p>Vos essais sur cet appareil seront perdus.</p><div class="rang"><button type="button" class="b alerte" data-act="zeroOk">Remettre à zéro</button>${annule}</div>`,
    );
  },
  zeroOk() {
    D = GRAINE();
    ferme();
    refait();
    dit("Données d'origine remises");
  },
};
const MO = [
    'janvier',
    'février',
    'mars',
    'avril',
    'mai',
    'juin',
    'juillet',
    'août',
    'septembre',
    'octobre',
    'novembre',
    'décembre',
  ],
  jour = (v: string) => {
    const [, m, d] = v.split('-');
    return (+d === 1 ? '1er' : +d) + ' ' + MO[+m - 1];
  },
  neuf = (l: { id: string }[], p: string) => {
    let i = 1;
    while (l.some((x) => x.id === p + i)) i++;
    return p + i;
  };
/** Formulaires : x les champs remplis, v ce que porte le formulaire. */
const F: Record<string, (x: Record<string, string>, v: string) => void> = {
  connexion(x) {
    if (prof !== 'e') return entre(prof);
    const s = D.seances.find((s) => s.code === x.code.trim().toUpperCase());
    if (!s || !x.qui) {
      const e = $('cx-err');
      e.hidden = false;
      e.textContent = "Ce code n'existe pas. Vérifie-le au tableau. Exemple : TD-4827.";
      return;
    }
    session({ r: 'e', id: x.qui });
    aller(etat(s.id, x.qui) === 'À faire' ? 'e-seance-' + s.id : 'e-accueil');
  },
  oubli() {
    modale(
      'Demande notée',
      '<p>Dans la vraie version, un lien partira à cette adresse. Ici, aucun mail n\'est envoyé.</p><button type="button" class="b" data-act="ferme">Compris</button>',
    );
  },
  inscription(x) {
    const id = neuf(D.ecoles, 'k');
    D.ecoles.push({
      id,
      n: x.n.trim(),
      v: x.v.trim(),
      o: x.o,
      e: +x.e,
      s: 'Démonstration',
      note: 'Inscription depuis le site.',
    });
    garde();
    $('app').querySelector('form')!.innerHTML =
      `<h1>Bienvenue, ${h(x.n.trim())}</h1><p>Votre demande est dans la liste de l'équipe, avec le statut « Démonstration ».</p><ol style="padding-left:1.300em;display:grid;gap:9px;margin:0"><li>Un conseiller vous appelle.</li><li>Il teste vos ordinateurs sur place.</li><li>Deux professeurs sont formés.</li><li>La première classe reçoit son code.</li></ol><div class="rang">${lien('d-accueil', "Voir l'espace direction")}${lien('a-ecole-' + id, 'Voir côté équipe', 's')}</div>`;
    scrollTo(0, 0);
  },
  rendre(x, v) {
    D.rendus.push({
      s: v,
      e: moi.id,
      secu: !!x.secu,
      rep: [0, 1, 2].map((j) => +x['q' + j]),
      obs: x.obs.trim(),
      prof: null,
      com: '',
    });
    garde();
    aller('e-correction-' + v);
    dit('Compte rendu envoyé à ton professeur');
  },
  preparer(x) {
    const id = neuf(D.seances, 's'),
      code = x.c.slice(0, 2).toUpperCase() + '-' + (1000 + Math.floor(Math.random() * 9000));
    D.seances.push({ id, tp: x.tp, c: x.c, mode: x.mode, j: jour(x.j), code, p: moi.id });
    garde();
    aller('p-direct-' + id);
    dit('Séance créée, code ' + code);
  },
  copie(x, v) {
    const [s, e] = v.split('-'),
      r = rd(s, e)!;
    r.prof = +x.prof;
    r.com = x.com.trim();
    garde();
    const n = aCor()[0];
    aller(n ? `p-copie-${n.s}-${n.e}` : 'p-corriger');
    dit(`Note envoyée : ${fr(note(r), 1)} sur 20`);
  },
  profilP(x) {
    const p = leProf(moi.id);
    p.n = x.n.trim();
    p.m = x.m.trim();
    refait();
    dit('Profil enregistré');
  },
  ajoutE(x, v) {
    D.eleves.push({ id: neuf(D.eleves, v), n: x.n.trim(), c: v });
    ferme();
    refait();
    dit('Élève ajouté');
  },
  ajoutC(x) {
    let i = 1;
    while (D.classes.some((c) => c.id === 'c' + i)) i++;
    D.classes.push({ id: 'c' + i, n: x.n.trim() });
    leProf(x.p).c.push('c' + i);
    ferme();
    refait();
    dit('Classe créée');
  },
  invite(x) {
    D.profs.push({ id: neuf(D.profs, 'p'), n: x.n.trim(), m: x.m.trim(), c: [x.c], s: 'Invité' });
    ferme();
    refait();
    dit('Invitation ajoutée');
  },
  ecole(x) {
    Object.assign(D.ecole, { n: x.n.trim(), v: x.v.trim(), pc: +x.pc });
    refait();
    dit('École enregistrée');
  },
  message(x) {
    D.messages.push({ de: 'Vous', t: x.t.trim(), j: "Aujourd'hui", lu: true, moi: true });
    refait();
    dit('Message envoyé');
  },
  fiche(x, v) {
    Object.assign(ec(v), { s: x.s, note: x.note.trim() });
    refait();
    dit('Fiche enregistrée');
  },
  ajoutF(x) {
    D.paiements.push({
      id: neuf(D.paiements, 'f'),
      k: x.k,
      o: x.o.trim(),
      m: +x.m,
      j: "Aujourd'hui",
      s: 'Payé',
    });
    ferme();
    refait();
    dit('Paiement enregistré');
  },
  ajoutU(x) {
    D.equipe.push({ n: x.n.trim(), r: x.r, s: 'Invité' });
    ferme();
    refait();
    dit('Invitation ajoutée');
  },
};
document.addEventListener('click', (e) => {
  const d = vers(e, '[data-entre]');
  if (d) {
    const r = d.dataset.entre!;
    session({ r, id: COMPTE[r] || r });
  }
  const b = vers(e, '[data-act]');
  if (b) A[b.dataset.act!]?.(b.dataset.v!);
});
document.addEventListener('submit', (e) => {
  const f = vers<HTMLFormElement>(e, '[data-form]');
  if (!f) return;
  e.preventDefault();
  F[f.dataset.form!](Object.fromEntries(new FormData(f)) as Record<string, string>, f.dataset.v!);
});
document.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement,
    d = t.dataset;
  if (d.filtre) {
    const q = t.value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    document.querySelectorAll<HTMLElement>(`#${d.filtre} tbody tr`).forEach(
      (r) =>
        (r.hidden = !r.textContent
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .includes(q)),
    );
  } else if (d.alerte) {
    D.alertes[d.alerte] = t.checked;
    garde();
    dit('Réglage enregistré');
  } else if (t.id === 'cx-code') noms();
  else if (t.id === 'n-obs') {
    $('v-obs').textContent = fr(t.value, 1);
    $('v-tot').textContent = fr(+d.base! + +t.value, 1);
  } else if (t.id === 'cahier') D.cahier = t.value;
  else if (t.closest('[data-form=preparer]')) postes();
});
document.addEventListener('change', (e) => {
  const t = e.target as HTMLSelectElement;
  if (t.id === 'espace') entre(t.value);
});
// ===== modèles 3D dans les écrans : chargés seulement quand une page en montre un
let moteur: typeof import('./modeles') | null = null;
const libere = () => moteur?.libere();
const modeles = async () => {
  const c = $('app').querySelector<HTMLCanvasElement>('canvas[data-modele]');
  if (!c) return;
  try {
    moteur ??= await import('./modeles');
  } catch {
    sansModele(c);
    return;
  }
  if (c.isConnected) moteur.modeles(c);
};
const APP = {
  prend(u: string) {
    if (/^(connexion|inscription|oubli)$/.test(u) || /^[epdfa]-/.test(u)) return peindre(u);
    libere();
    $('app').hidden = true;
    $('app').innerHTML = '';
    document.body.classList.remove('app');
    ferme();
    return false;
  },
};

export { APP };
