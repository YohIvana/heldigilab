// Structure du site : cinq pages dans une, même menu, même pied de page
import { $, champ, vers } from '../commun/dom';
import { APP } from './app';

const qa = (s: string) => [...document.querySelectorAll<HTMLElement>(s)],
  AT = 'atelier/index.html',
  fl = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  fr = (x: number) => x.toLocaleString('fr-FR');
// --- navigation
const PAGES = [
  'accueil',
  'tp',
  'offres',
  'maquettes',
  'styles',
  'espaces',
  'projet',
  'centre',
  'confidentialite',
  'conditions',
];
let ici = '';
const ferme = () => {
  qa('.sous').forEach((s) => {
    s.classList.remove('on');
    s.firstElementChild!.setAttribute('aria-expanded', String(false));
  });
  const actif = document.activeElement as HTMLElement | null;
  if (actif?.closest('.sous>div')) actif.blur();
  $('menu').classList.remove('on');
  $('ouvre').setAttribute('aria-expanded', String(false));
  document.body.style.overflow = '';
};
const va = (h: string, doux = false) => {
  if (APP.prend(h)) {
    ici = 'app';
    qa('[data-page]').forEach((e) => (e.hidden = true));
    ferme();
    scrollTo(0, 0);
    return;
  }
  const c = h && /^[\w-]+$/.test(h) ? $(h) : null,
    p = PAGES.includes(h) ? h : c?.closest<HTMLElement>('[data-page]')?.dataset.page || 'accueil',
    neuf = p !== ici;
  ici = p;
  qa('[data-page]').forEach((e) => (e.hidden = e.dataset.page !== p));
  qa('#menu a:not(.b)').forEach((a) =>
    a.getAttribute('href') === '#' + p
      ? a.setAttribute('aria-current', 'page')
      : a.removeAttribute('aria-current'),
  );
  qa('.sous').forEach((s) => s.classList.toggle('ici', !!s.querySelector('[aria-current]')));
  ferme();
  if (c && !PAGES.includes(h))
    requestAnimationFrame(() =>
      c.scrollIntoView({
        behavior: doux && !neuf && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'auto',
      }),
    );
  else scrollTo(0, 0);
};
addEventListener('hashchange', () => va(location.hash.slice(1)));
document.addEventListener('click', (e) => {
  const a = vers(e, 'a[href^="#"]');
  if (!a) return;
  const h = a.getAttribute('href')!.slice(1);
  e.preventDefault();
  if (location.hash.slice(1) !== h)
    try {
      history.pushState(null, '', '#' + h);
    } catch {}
  va(h, true);
});
addEventListener('popstate', () => va(location.hash.slice(1)));
$('ouvre').onclick = () => {
  const o = $('menu').classList.toggle('on');
  $('ouvre').setAttribute('aria-expanded', String(o));
  document.body.style.overflow = o ? 'hidden' : '';
};
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') ferme();
});
matchMedia('(min-width:1061px)').addEventListener('change', ferme);
qa('.sous>button').forEach(
  (b) =>
    (b.onclick = () => {
      const s = b.parentElement!,
        o = !s.classList.contains('on');
      qa('.sous').forEach((x) => {
        x.classList.toggle('on', x === s && o);
        x.firstElementChild!.setAttribute('aria-expanded', String(x === s && o));
      });
    }),
);
document.addEventListener('click', (e) => {
  if (!vers(e, '.sous') && innerWidth > 1060)
    qa('.sous.on').forEach((s) => {
      s.classList.remove('on');
      s.firstElementChild!.setAttribute('aria-expanded', String(false));
    });
});
// --- effet flamme : la lueur suit le pointeur sur chaque bouton
document.addEventListener(
  'pointermove',
  (e) => {
    const b = vers(e, '.b');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--x', e.clientX - r.left + 'px');
    b.style.setProperty('--y', e.clientY - r.top + 'px');
  },
  { passive: true },
);
// --- la phrase s'allume mot à mot
{
  const m = $('mots'),
    t = m.textContent.split(' ');
  m.innerHTML = t.map((x, i) => `<span class="${i >= t.length - 2 ? 'v' : ''}">${x}</span>`).join(' ');
}
// --- exemple concret : l'étape suit le défilement
const PAS = [
  [
    'Le professeur prépare',
    "Il choisit la dissection, sa Terminale D et le travail en groupe. HelpDigiLab calcule le nombre d'ordinateurs.",
    'profseance',
    'Préparer un TP',
  ],
  [
    'Les élèves entrent avec un code',
    "Le code est écrit au tableau. Pas de compte à créer, pas d'adresse mail.",
    'eleveconnexion',
    'Rejoindre la classe',
  ],
  [
    'Ils marchent dans le labo',
    'Ils cherchent leur poste, comme dans une vraie salle.',
    'elevevisite',
    'Visite du labo',
  ],
  [
    'Ils dissèquent',
    "Blouse et gants d'abord. Puis épingler, inciser, écarter, prélever le cœur. Les rôles tournent.",
    'elevetp',
    'TP en cours',
  ],
  [
    'Le professeur voit qui bloque',
    "Deux élèves demandent de l'aide : il sait lesquels et va les voir.",
    'profclasse',
    'Suivi en direct',
  ],
  [
    'La note tombe',
    "Awa a 16,5 sur 20. Le professeur lui conseille de mieux décrire ce qu'elle voit.",
    'eleveresultat',
    'Résultat',
  ],
  [
    'Les parents sont au courant',
    'Le résultat arrive dans HelpDigiSchool, avec une question à poser le soir.',
    'parentmobile',
    'Téléphone du parent',
  ],
];
let pk = -1;
$('pas').style.setProperty('--n', String(PAS.length));
$('liste-pas').innerHTML = PAS.map(
  (x, i) =>
    `<li><button data-i="${i}" aria-expanded="false">${x[0]}</button><div><div><p>${x[1]}</p></div></div></li>`,
).join('');
const etape = (i: number) => {
  if (i === pk) return;
  pk = i;
  qa('#liste-pas li').forEach((l, k) => {
    l.classList.toggle('on', k === i);
    l.firstElementChild!.setAttribute('aria-expanded', String(k === i));
  });
  const x = PAS[i];
  $('cadre').innerHTML =
    `<figure class="${i === 6 ? 'tel' : ''}"><figcaption><i></i><i></i><i></i><span>${x[3]}</span></figcaption><img src="img/${x[2]}.webp" alt="${x[0]}"></figure>`;
};
const colle = () => getComputedStyle($('pas').firstElementChild!).position === 'sticky';
$('liste-pas').onclick = (e) => {
  const b = vers(e, 'button');
  if (!b) return;
  const i = +b.dataset.i!;
  if (colle()) {
    const r = $('pas').getBoundingClientRect(),
      d = r.height - innerHeight + 68;
    scrollTo({
      top: scrollY + r.top - 68 + (d * (i + 0.5)) / PAS.length,
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
    });
  } else etape(i);
};
etape(0);
const suit = () => {
  if (ici !== 'accueil') return;
  const r = $('phrase').getBoundingClientRect(),
    n = $('mots').children,
    u = (innerHeight * 0.72 - r.top) / (innerHeight * 0.62);
  [...n].forEach((s, i) => s.classList.toggle('on', u > (i + 0.5) / n.length));
  if (colle()) {
    const q = $('pas').getBoundingClientRect(),
      d = q.height - innerHeight + 68;
    etape(Math.max(0, Math.min(PAS.length - 1, Math.floor(((68 - q.top) / d) * PAS.length))));
  }
};
addEventListener('scroll', suit, { passive: true });
const pose = () => document.body.classList.toggle('sommet', scrollY < 40);
addEventListener('scroll', pose, { passive: true });
pose();
addEventListener('resize', suit);
// --- quatre publics
const PUB: [string, string, string[], string, string][] = [
  [
    'Élève',
    'Il manipule au lieu de recopier.',
    [
      'Il met ses gants, dissèque, dose et câble lui-même.',
      'Il se trompe sans rien casser, puis recommence.',
      "Il voit tout de suite ce qu'il doit revoir.",
    ],
    'elevetp',
    'Écran du TP en cours',
  ],
  [
    'Professeur',
    'Il voit qui bloque, et à quelle étape.',
    [
      'Il choisit le TP, la classe et le mode en trois touches.',
      'Il suit toute la classe en direct.',
      'Les comptes rendus sont déjà notés.',
    ],
    'profclasse',
    'Suivi de la classe en direct',
  ],
  [
    'Directeur',
    'Il ouvre un laboratoire sans construire.',
    [
      "Il utilise les ordinateurs de l'école.",
      'Il paie un prix par école, pas par élève.',
      'Il prépare ses classes aux épreuves pratiques.',
    ],
    'ecoleoffres',
    'Tableau de bord de la direction',
  ],
  [
    'Parent',
    'Il sait ce que son enfant a réussi.',
    [
      'Il reçoit le résultat dans HelpDigiSchool.',
      "Il lit ce que l'enfant sait faire, en mots simples.",
      'Il a une question à lui poser le soir.',
    ],
    'parentmobile',
    'Résultat reçu sur téléphone',
  ],
];
const pub = (i: number) => {
  $('publics').innerHTML = PUB.map(
    (p, k) => `<button data-i="${k}" aria-pressed="${k === i}">${p[0]}</button>`,
  ).join('');
  const p = PUB[i];
  $('public').innerHTML =
    `<div><h3>${p[1]}</h3><ul>${p[2].map((x) => `<li>${x}</li>`).join('')}</ul></div><figure class="${i === 3 ? 'tel' : ''}"><img src="img/${p[3]}.webp" alt="${p[4]}"></figure>`;
};
$('publics').onclick = (e) => {
  const b = vers(e, 'button');
  if (b) {
    pub(+b.dataset.i!);
    ($('publics').children[+b.dataset.i!] as HTMLElement).focus();
  }
};
pub(0);
// --- catalogue
const TP = [
  [
    'Dissection de la souris',
    'SVT',
    'Épingler, inciser, prélever le cœur. Seul, en groupe ou en examen noté.',
    'souris',
    'souris',
  ],
  [
    'Réactions chimiques',
    'Chimie',
    'Quinze réactifs à mélanger : gaz, précipités, changements de couleur.',
    'reaction',
    'reactions',
  ],
  ["Loi d'Ohm", 'Physique', 'Mesurer tension et courant, sans griller la résistance.', 'circuit', 'physique'],
  ['Cœur humain', 'SVT', 'Suivre le sang dans les quatre cavités et régler le rythme.', 'coeur', 'coeur'],
  ['Molécules', 'Chimie', 'Construire des chaînes de carbone et couper le lactose.', 'lactose', 'molecules'],
  [
    'Pendule simple',
    'Physique',
    'Chronométrer la période sur la Terre, la Lune ou Mars.',
    'pendule',
    'physique',
  ],
  ['Oreille', 'SVT', 'Envoyer un son grave ou aigu et voir la cochlée réagir.', 'oreille', 'oreille'],
  ['Lentille convergente', 'Physique', "Déplacer l'écran jusqu'à l'image nette.", 'lentille', 'physique'],
  ['Digestion', 'SVT', "Suivre une bouchée, de la bouche à l'intestin.", 'digestion', 'digestion'],
  ['Microscope', 'SVT', "Mettre au point sur une peau d'oignon et la colorer.", 'microscope', 'microscope'],
  ['Mon labo', 'Toutes', 'Composer sa salle : paillasse, tabouret, verrerie, microscope.', 'labo', 'labo'],
];
let mt = '';
const tps = () => {
  const M = ['', 'Chimie', 'SVT', 'Physique'],
    l = TP.filter((t) => !mt || t[1] === mt || t[1] === 'Toutes');
  $('matieres').innerHTML = M.map(
    (m) => `<button data-m="${m}" aria-pressed="${m === mt}">${m || 'Toutes les matières'}</button>`,
  ).join('');
  $('liste').innerHTML = l
    .map(
      (t) =>
        `<a class="tp pench" href="${AT}#${t[4]}"><span><img src="img/${t[3]}.webp" alt="" loading="lazy"></span><b>${t[0]}</b><i class="st g">${t[1] === 'Toutes' ? 'Toutes matières' : t[1]}</i><p>${t[2]}</p></a>`,
    )
    .join('');
};
$('matieres').onclick = (e) => {
  const b = vers(e, 'button');
  if (b) {
    mt = b.dataset.m!;
    tps();
    $('matieres').querySelector<HTMLElement>(`[data-m="${mt}"]`)!.focus();
  }
};
tps();
// --- offres
const OF: [string, number, string[], string, string][] = [
  [
    'Découverte',
    0,
    ['Deux TP complets', 'Sans suivi ni notes', 'Pour essayer avec une classe'],
    'Essayer un TP',
    '#tp',
  ],
  [
    'Labo',
    150000,
    [
      'Tous les TP des trois matières',
      'Comptes rendus notés',
      'Suivi des classes en direct',
      'Résultats envoyés aux parents',
    ],
    'Choisir Labo',
    '#visite',
  ],
  [
    'Labo + Examen',
    250000,
    ['Tout ce que contient Labo', 'Bac blanc pratique, 150 candidats', 'Rapport individuel par élève'],
    'Choisir Labo + Examen',
    '#visite',
  ],
];
const prix = () => {
  const n = +champ('eleves').value;
  $('nbe').textContent = fr(n);
  $('plans').innerHTML = OF.map(
    (o, i) =>
      `<div class="c plan ${i === 1 ? 'pl' : ''}"><h3>${o[0]}</h3><div class="px">${o[1] ? fr(o[1]) : 'Gratuit'}</div><p>${o[1] ? `FCFA par an et par école, soit <b>${fr(Math.round(o[1] / n))} FCFA par élève</b>` : 'Sans limite de temps'}</p><ul>${o[2].map((x) => `<li>${x}</li>`).join('')}</ul><a class="b ${i === 1 ? 'inv' : i ? '' : 's'}" href="${o[4]}" data-o="${i}">${o[3]}</a></div>`,
  ).join('');
};
$('eleves').oninput = prix;
prix();
$('plans').addEventListener('click', (e) => {
  const a = vers(e, '[data-o]');
  if (a && +a.dataset.o! > 0) {
    champ('v-offre').value = OF[+a.dataset.o!][0];
    msg();
  }
});
const msg = () => {
  const v = (i: string) => champ(i).value.trim();
  champ('v-msg').value =
    `Bonjour, je souhaite une démonstration de HelpDigiLab.\nÉcole : ${v('v-ecole') || '…'}\nVille : ${v('v-ville') || '…'}\nOrdinateurs disponibles : ${v('v-pc') || '…'}\nOffre : ${v('v-offre')}\nMerci de me proposer un jour de visite.`;
};
qa('#visite input,#visite select').forEach((e) => e.addEventListener('input', msg));
msg();
const retours = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
const copie = async (t: string, b: HTMLElement) => {
  const l = (b.dataset.l ??= b.textContent);
  try {
    await navigator.clipboard.writeText(t);
    b.textContent = 'Copié';
  } catch {
    b.textContent = 'Copie refusée';
  }
  clearTimeout(retours.get(b));
  retours.set(
    b,
    setTimeout(() => (b.textContent = l), 1600),
  );
};
$('v-copie').onclick = () => copie(champ('v-msg').value, $('v-copie'));
// --- styles : couleurs
const CO = [
  ['Vert cuivre', '#00806A', 'Action, sélection, record', 1, 3],
  ['Encre', '#10211D', 'Titres et textes', 1, 2],
  ['Blanc', '#FFFFFF', 'Fond de toutes les pages', 0, 2],
  ['Pâle', '#F1F7F5', 'Bandes, champs, pied de page', 0, 1],
  ['Teinte', '#D9EFE8', 'Menu actif, bouton doux', 0, 1],
  ['Discret', '#4F625B', 'Sous-titres, aides', 1, 1],
  ['Alerte', '#A3341F', 'À renouveler, en retard', 1, 1],
];
$('couleurs').innerHTML = CO.map(
  (c) =>
    `<button data-c="${c[1]}" style="background:${c[1]};color:${c[3] ? '#fff' : '#10211D'};flex-grow:${c[4]}"><b>${c[0]}</b><span>${c[1]}</span><small>${c[2]}</small></button>`,
).join('');
$('couleurs').onclick = (e) => {
  const b = vers(e, 'button');
  if (b) copie(b.dataset.c!, b.children[1] as HTMLElement);
};
// --- styles : lettres
const TY = [
  ['Titre de page', '76 px, 700', 'h1', ''],
  ['Titre de section', '48 px, 700', 'h2', ''],
  ['Titre de carte', '25 px, 700', 'h3', ''],
  ['Chapeau', '20 px, 400', 'p', 'chapo'],
  ['Texte', '17 px, 400', 'p', ''],
  ['Aide', '15 px, 400', 'p', 'petit'],
];
const lettres = () => {
  const t = champ('essai').value.trim() || 'Chaque élève fait ses TP.';
  $('lettres').innerHTML = TY.map(
    (y) => `<li><span class="petit"><b>${y[0]}</b><br>${y[1]}</span><${y[2]} class="${y[3]}"></${y[2]}></li>`,
  ).join('');
  qa('#lettres li>:last-child').forEach((e) => (e.textContent = t));
};
$('essai').oninput = lettres;
lettres();
// --- styles : atelier de boutons
type Choix = Record<string, string[]>;
const B: Choix = {
    v: ['Principal', ''],
    s: ['Secondaire', 's'],
    d: ['Doux', 'doux'],
    l: ['Lien', 'lien'],
    a: ['Alerte', 'alerte'],
    i: ['Sur vert', 'inv'],
  },
  Tl: Choix = { pt: ['Petit', 'pt'], m: ['Moyen', ''], gd: ['Grand', 'gd'] },
  E: Choix = { n: ['Normal', ''], c: ['En cours', ' aria-busy="true"'], x: ['Inactif', ' disabled'] };
const ch = { v: 'v', t: 'm', e: 'n', f: true };
const bouton = () => {
  const gr = (k: 'v' | 't' | 'e', o: Choix) =>
    Object.entries(o)
      .map(([c, x]) => `<button data-k="${k}" data-c="${c}" aria-pressed="${ch[k] === c}">${x[0]}</button>`)
      .join('');
  $('b-style').innerHTML = gr('v', B);
  $('b-taille').innerHTML = gr('t', Tl);
  $('b-etat').innerHTML = gr('e', E) + `<button data-k="f" aria-pressed="${!!ch.f}">Flèche</button>`;
  const cl = ['b', B[ch.v][1], Tl[ch.t][1]].filter(Boolean).join(' '),
    lab = champ('b-mot').value.trim() || 'Entrer dans le labo',
    f = ch.f && ch.e === 'n';
  $('b-vue').className = ch.v === 'i' ? 'vert' : '';
  $('b-vue').innerHTML =
    `<button type="button" class="${cl}"${E[ch.e][1]}><span></span>${f ? fl : ''}</button>`;
  $('b-vue').querySelector('span')!.textContent = lab;
  $('b-code').textContent = `<button class="${cl}"${E[ch.e][1]}>${lab}${f ? ' <svg>…</svg>' : ''}</button>`;
};
$('b-regle').onclick = (e) => {
  const b = vers(e, 'button[data-k]');
  if (!b) return;
  const { k, c } = b.dataset;
  if (k === 'f') ch.f = !ch.f;
  else ch[k as 'v' | 't' | 'e'] = c!;
  bouton();
  $('b-regle')
    .querySelector<HTMLElement>(c ? `[data-k="${k}"][data-c="${c}"]` : `[data-k="${k}"]`)!
    .focus();
};
$('b-mot').oninput = bouton;
bouton();
$('b-copie').onclick = () => copie($('b-code').textContent!, $('b-copie'));
$('b-tous').innerHTML = ['v', 's', 'd', 'l', 'a']
  .map(
    (k) =>
      `<li><span>${B[k][0]}</span><button class="b ${B[k][1]}">Valider</button><button class="b pt ${B[k][1]}">Valider</button><button class="b ${B[k][1]}" aria-busy="true">Envoi</button><button class="b ${B[k][1]}" disabled>Valider</button></li>`,
  )
  .join('');
// --- styles : aperçu des écrans
const EC: Record<string, [string, number]> = {
    telephone: ['Téléphone', 390],
    tablette: ['Tablette', 820],
    ordinateur: ['Ordinateur', 1280],
  },
  PG: Record<string, string> = { accueil: 'Accueil 3D', tp: 'Les TP', offres: 'Offres' };
let ec = 'tablette',
  pg = 'accueil';
const ecran = () => {
  $('e-app').innerHTML = Object.entries(EC)
    .map(([k, x]) => `<button data-e="${k}" aria-pressed="${k === ec}">${x[0]}</button>`)
    .join('');
  $('e-page').innerHTML = Object.entries(PG)
    .map(([k, x]) => `<button data-p="${k}" aria-pressed="${k === pg}">${x}</button>`)
    .join('');
  $('ecran').className = ec;
  $('ecran').innerHTML =
    `<img src="img/vue-${pg}-${ec}.webp" alt="${PG[pg]} sur ${EC[ec][0].toLowerCase()}, ${EC[ec][1]} pixels de large">`;
};
$('e-app').onclick = (e) => {
  const b = vers(e, 'button');
  if (b) {
    ec = b.dataset.e!;
    ecran();
    $('e-app').querySelector<HTMLElement>(`[data-e=${ec}]`)!.focus();
  }
};
$('e-page').onclick = (e) => {
  const b = vers(e, 'button');
  if (b) {
    pg = b.dataset.p!;
    ecran();
    $('e-page').querySelector<HTMLElement>(`[data-p=${pg}]`)!.focus();
  }
};
ecran();
// --- effets : inclinaison des cartes et compteur
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
  document.addEventListener(
    'pointermove',
    (e) => {
      const b = vers(e, '.pench');
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.transform = `perspective(1100px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 12}deg) rotateX(${(0.5 - (e.clientY - r.top) / r.height) * 9}deg)`;
    },
    { passive: true },
  );
  document.addEventListener('pointerout', (e) => {
    const b = vers(e, '.pench');
    if (b && !b.contains(e.relatedTarget as Node | null)) b.style.transform = '';
  });
}
const compte = (n: HTMLElement) => {
  const t0 = performance.now(),
    pas = (t: number) => {
      const u = Math.min(1, (t - t0) / 1100);
      n.textContent = (16.5 * (1 - (1 - u) ** 3)).toLocaleString('fr-FR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
      if (u < 1) requestAnimationFrame(pas);
    };
  requestAnimationFrame(pas);
};
$('rejoue').onclick = () => compte($('compte'));
{
  const io = new IntersectionObserver(
    (e) => {
      if (e.some((x) => x.isIntersecting) && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
        io.disconnect();
        compte($('n-bravo'));
      }
    },
    { threshold: 0.6 },
  );
  io.observe($('n-bravo'));
}
$('monte').onclick = () => {
  const b = $('blocs');
  b.classList.remove('on');
  void b.offsetWidth;
  b.classList.add('on');
};
va(location.hash.slice(1));
suit();
