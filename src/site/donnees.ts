// Données de démonstration, gardées sur cet appareil. Une seule source pour tous les espaces.

/** Un TP : m matière, d durée, i image, a atelier 3D, mod modèle à montrer, r objectif, e étapes, q questions (la première réponse est la bonne). */
export interface TP {
  n: string;
  m: string;
  d: number;
  i: string;
  a: string;
  mod?: string;
  r: string;
  mat: string[];
  e: string[];
  q: string[][];
}
export interface Classe {
  id: string;
  n: string;
}
export interface Eleve {
  id: string;
  n: string;
  c: string;
}
export interface Prof {
  id: string;
  n: string;
  m: string;
  c: string[];
  s: string;
}
/** Séance : tp, classe c, date j, professeur p. */
export interface Seance {
  id: string;
  tp: string;
  c: string;
  mode: string;
  j: string;
  code: string;
  p: string;
  fin?: number;
}
/** Compte rendu de l'élève e pour la séance s. prof : note des observations, null tant que ce n'est pas corrigé. */
export interface Rendu {
  s: string;
  e: string;
  secu: boolean;
  rep: number[];
  obs: string;
  prof: number | null;
  com: string;
}
export interface Message {
  de: string;
  t: string;
  j: string;
  lu: boolean;
  moi?: boolean;
}
export interface Ecole {
  id: string;
  n: string;
  v: string;
  o: string;
  e: number;
  s: string;
  note: string;
}
export interface Paiement {
  id: string;
  k: string;
  o: string;
  m: number;
  j: string;
  s: string;
}
export interface Donnees {
  v: 1;
  ecole: { n: string; v: string; o: string; pc: number };
  classes: Classe[];
  eleves: Eleve[];
  profs: Prof[];
  seances: Seance[];
  rendus: Rendu[];
  aide: string[];
  cahier: string;
  messages: Message[];
  alertes: Record<string, boolean>;
  ecoles: Ecole[];
  paiements: Paiement[];
  cat: Record<string, string>;
  equipe: { n: string; r: string; s: string }[];
}

const TPS: Record<string, TP> = {
  souris: {
    n: 'Dissection de la souris',
    m: 'SVT',
    d: 55,
    i: 'souris',
    a: 'souris',
    r: 'Prélever le cœur sans abîmer les organes voisins.',
    mat: ['Blouse', 'Gants', 'Épingles', 'Ciseaux', 'Coupelle'],
    e: [
      'Mettre blouse et gants',
      'Épingler les pattes',
      "Inciser la peau de l'abdomen",
      'Écarter la cage thoracique',
      'Prélever le cœur',
    ],
    q: [
      ['Quel organe produit la bile ?', 'Le foie', "L'estomac", 'Le rein'],
      [
        'Où les nutriments passent-ils surtout dans le sang ?',
        "Dans l'intestin grêle",
        "Dans l'estomac",
        "Dans l'œsophage",
      ],
      ['Quel organe se trouve dans la cage thoracique ?', 'Le cœur', 'Le foie', "L'intestin"],
    ],
  },
  reactions: {
    n: 'Identifier des ions',
    m: 'Chimie',
    d: 50,
    i: 'reaction',
    a: 'reactions',
    mod: 'reactions',
    r: 'Reconnaître un ion grâce à la couleur de son précipité.',
    mat: ['Blouse', 'Gants', 'Lunettes', 'Bécher', 'Soude', 'Sulfate de cuivre'],
    e: [
      'Mettre les trois protections',
      'Verser le sulfate de cuivre',
      'Ajouter la soude',
      'Observer la couleur',
      'Laver le bécher',
    ],
    q: [
      ['Sulfate de cuivre et soude : quelle couleur a le précipité ?', 'Bleu', 'Rouille', 'Blanc'],
      [
        "Quel gaz se dégage quand l'acide attaque la craie ?",
        'Le dioxyde de carbone',
        'Le dihydrogène',
        'Le dioxygène',
      ],
      [
        "Que donnent l'acide chlorhydrique et la soude ?",
        "De l'eau salée",
        'Un précipité bleu',
        'Du dioxygène',
      ],
    ],
  },
  circuit: {
    n: "Loi d'Ohm",
    m: 'Physique',
    d: 45,
    i: 'circuit',
    a: 'physique',
    mod: 'circuit',
    r: 'Mesurer U et I, puis vérifier que U = R × I.',
    mat: ['Générateur', 'Résistance de 47 ohms', 'Voltmètre', 'Ampèremètre'],
    e: [
      'Brancher le générateur',
      'Placer les deux appareils',
      'Relever U et I six fois',
      'Calculer U divisé par I',
      'Conclure',
    ],
    q: [
      ['U = 4 V et R = 47 ohms. Combien vaut I ?', 'Environ 85 mA', 'Environ 188 mA', 'Environ 12 mA'],
      ['Comment branche-t-on un voltmètre ?', 'En dérivation', 'En série', 'Dans un circuit ouvert'],
      ['Quelle formule donne la puissance ?', 'P = U × I', 'P = U / I', 'P = R / I'],
    ],
  },
  coeur: {
    n: 'Le cœur humain',
    m: 'SVT',
    d: 40,
    i: 'coeur',
    a: 'coeur',
    mod: 'coeur',
    r: 'Suivre le trajet du sang dans les quatre cavités.',
    mat: ['Maquette 3D', 'Vue en coupe'],
    e: [
      'Ouvrir le cœur',
      'Nommer les quatre cavités',
      'Suivre le sang bleu',
      'Suivre le sang rouge',
      'Changer le rythme',
    ],
    q: [
      ['Quel ventricule a la paroi la plus épaisse ?', 'Le gauche', 'Le droit', 'Ils sont égaux'],
      [
        "Que transporte l'artère pulmonaire ?",
        'Du sang pauvre en oxygène',
        'Du sang riche en oxygène',
        'De la lymphe',
      ],
      [
        'À quoi servent les valves ?',
        'À empêcher le sang de reculer',
        'À produire le sang',
        'À filtrer le sang',
      ],
    ],
  },
  molecules: {
    n: 'Digestion du lactose',
    m: 'Chimie',
    d: 45,
    i: 'lactose',
    a: 'molecules',
    r: 'Couper le lactose et reconnaître les deux sucres obtenus.',
    mat: ['Modèle moléculaire', 'Lactase'],
    e: ['Observer le lactose', 'Repérer la liaison centrale', 'Ajouter la lactase', 'Nommer les deux sucres'],
    q: [
      ['Quels sucres forment le lactose ?', 'Glucose et galactose', 'Glucose et fructose', 'Deux glucoses'],
      ['Combien de liaisons fait un atome de carbone ?', 'Quatre', 'Deux', 'Six'],
      ['Quelle enzyme coupe le lactose ?', 'La lactase', "L'amylase", 'La pepsine'],
    ],
  },
  pendule: {
    n: 'Pendule simple',
    m: 'Physique',
    d: 40,
    i: 'pendule',
    a: 'physique',
    r: 'Trouver de quoi dépend la période.',
    mat: ['Fil', 'Masses', 'Chronomètre'],
    e: [
      'Régler la longueur',
      'Lâcher la masse',
      'Chronométrer cinq oscillations',
      'Changer la masse',
      'Changer la longueur',
    ],
    q: [
      [
        'De quoi dépend la période ?',
        'De la longueur et de la pesanteur',
        'De la masse',
        'De la couleur du fil',
      ],
      ['Sur la Lune, la période est…', 'Plus longue', 'Plus courte', 'Identique'],
      ['Pour un fil de 1 m sur Terre, la période vaut…', 'Environ 2 s', 'Environ 5 s', 'Environ 0,5 s'],
    ],
  },
  oreille: {
    n: "L'oreille",
    m: 'SVT',
    d: 35,
    i: 'oreille',
    a: 'oreille',
    r: "Suivre un son, du pavillon jusqu'au nerf.",
    mat: ['Maquette 3D', 'Générateur de sons'],
    e: [
      'Nommer les trois parties',
      'Envoyer un son grave',
      'Envoyer un son aigu',
      'Comparer dans la cochlée',
    ],
    q: [
      ['Qui transforme les vibrations en signal nerveux ?', 'La cochlée', 'Le tympan', 'Le marteau'],
      ['Quel est le plus petit os du corps ?', "L'étrier", "L'enclume", 'La rotule'],
      ['À quoi servent les canaux semi-circulaires ?', "À l'équilibre", "À l'audition", 'À la vue'],
    ],
  },
  lentille: {
    n: 'Lentille convergente',
    m: 'Physique',
    d: 45,
    i: 'lentille',
    a: 'physique',
    r: "Former une image nette sur l'écran.",
    mat: ['Lentille', 'Écran', 'Banc optique'],
    e: ["Placer l'objet", "Déplacer l'écran", 'Trouver la netteté', 'Relever les distances'],
    q: [
      [
        "Où se forme l'image d'un objet très lointain ?",
        'Dans le plan focal',
        'Sur la lentille',
        "Sur l'objet",
      ],
      ["Sur l'écran, l'image d'un objet éloigné est…", 'Renversée', 'Droite', 'Invisible'],
      [
        'Une lentille convergente fait…',
        'Se rapprocher les rayons',
        'Se séparer les rayons',
        'Disparaître la lumière',
      ],
    ],
  },
  digestion: {
    n: 'Le trajet des aliments',
    m: 'SVT',
    d: 40,
    i: 'digestion',
    a: 'digestion',
    r: 'Relier chaque étape de la digestion à son enzyme.',
    mat: ['Maquette 3D'],
    e: ['Choisir un aliment', 'Suivre la bouchée', 'Noter les enzymes', 'Repérer le passage dans le sang'],
    q: [
      [
        'Où a lieu surtout le passage dans le sang ?',
        "Dans l'intestin grêle",
        'Dans le gros intestin',
        'Dans la bouche',
      ],
      [
        'Où la bile est-elle mise en réserve ?',
        'Dans la vésicule biliaire',
        'Dans le pancréas',
        "Dans l'estomac",
      ],
      ["Que digère l'amylase ?", "L'amidon", 'Les graisses', 'Les protéines'],
    ],
  },
  microscope: {
    n: "Cellule d'oignon",
    m: 'SVT',
    d: 40,
    i: 'microscope',
    a: 'microscope',
    mod: 'microscope',
    r: 'Faire la mise au point et repérer le noyau.',
    mat: ['Microscope', "Peau d'oignon", 'Eau iodée'],
    e: [
      'Choisir le petit objectif',
      'Régler la lumière',
      'Faire la mise au point',
      'Colorer',
      'Dessiner la cellule',
    ],
    q: [
      ['Par quel objectif commence-t-on ?', 'Le plus petit', 'Le plus grand', "N'importe lequel"],
      [
        'Comment calcule-t-on le grossissement total ?',
        'Oculaire × objectif',
        'Oculaire + objectif',
        'Objectif seul',
      ],
      ["Que colore surtout l'eau iodée ?", 'Le noyau', 'La lumière', 'La lame de verre'],
    ],
  },
};
const PLANS: Record<string, number> = { Découverte: 0, Labo: 150000, 'Labo + Examen': 250000 };
const GRAINE = (): Donnees => {
  const c = { td: 'Terminale D', pd: 'Première D', tc: 'Terminale C' },
    N = {
      td: ['Awa N.', 'Brice T.', 'Carine M.', 'Daniel K.', 'Estelle B.', 'Franck O.', 'Nadia F.', 'Paul E.'],
      pd: ['Aline S.', 'Boris D.', 'Cédric M.', 'Diane P.', 'Éric W.', 'Flore A.'],
      tc: ['Grâce L.', 'Hervé B.', 'Inès K.', 'Joël T.', 'Kevine R.'],
    },
    el: Eleve[] = [];
  Object.entries(N).forEach(([k, l]) => l.forEach((n, i) => el.push({ id: k + (i + 1), n, c: k })));
  const R = (s: string, e: string, rep: number[], pf: number | null, com?: string): Rendu => ({
    s,
    e,
    secu: true,
    rep,
    obs: "J'ai suivi les étapes dans l'ordre et j'ai noté mes observations au fur et à mesure.",
    prof: pf,
    com: com || '',
  });
  return {
    v: 1,
    ecole: { n: 'Collège Les Palmiers', v: 'Douala', o: 'Labo + Examen', pc: 16 },
    classes: Object.entries(c).map(([id, n]) => ({ id, n })),
    eleves: el,
    profs: [
      { id: 'p1', n: 'M. Mbarga', m: 'SVT', c: ['td', 'pd'], s: 'Actif' },
      { id: 'p2', n: 'Mme Ngono', m: 'Physique et chimie', c: ['td', 'tc'], s: 'Actif' },
      { id: 'p3', n: 'M. Essomba', m: 'SVT', c: ['tc'], s: 'Invité' },
    ],
    seances: [
      { id: 's1', tp: 'oreille', c: 'td', mode: 'Seul', j: '12 décembre', code: 'TD-1190', p: 'p1', fin: 1 },
      { id: 's2', tp: 'souris', c: 'td', mode: 'En groupe', j: '8 janvier', code: 'TD-4827', p: 'p1' },
      { id: 's3', tp: 'circuit', c: 'td', mode: 'Seul', j: '15 janvier', code: 'TD-3305', p: 'p2' },
      { id: 's4', tp: 'coeur', c: 'pd', mode: 'En groupe', j: '9 janvier', code: 'PD-7712', p: 'p1' },
      { id: 's5', tp: 'reactions', c: 'tc', mode: 'Examen', j: '14 janvier', code: 'TC-5120', p: 'p2' },
    ],
    rendus: [
      R('s1', 'td1', [0, 0, 1], 4.5, 'Bon travail. Revois le rôle des canaux semi-circulaires.'),
      R('s1', 'td2', [0, 0, 0], 4),
      R('s1', 'td3', [0, 1, 1], 3, 'Relis la partie sur les osselets.'),
      R('s1', 'td4', [0, 0, 1], 3.5),
      R('s1', 'td5', [0, 0, 0], 5, 'Très précis.'),
      R('s1', 'td6', [1, 0, 1], 3),
      R('s1', 'td7', [0, 0, 0], 6, 'Excellent compte rendu.'),
      R('s1', 'td8', [0, 1, 0], 4),
      R('s2', 'td5', [0, 0, 0], 4.5),
      R('s2', 'td7', [0, 0, 1], null),
      R('s2', 'td2', [0, 1, 0], null),
      R('s4', 'pd1', [0, 0, 0], null),
      R('s4', 'pd3', [0, 1, 0], 5),
    ],
    aide: ['td3', 'td4'],
    cahier: '',
    messages: [
      {
        de: 'M. Mbarga',
        t: "La dissection aura lieu le 8 janvier. Awa peut s'entraîner à la maison si vous avez un ordinateur.",
        j: '20 décembre',
        lu: false,
      },
    ],
    alertes: { note: true, retard: true, semaine: false },
    ecoles: (
      [
        ['Collège Les Palmiers', 'Douala', 'Labo + Examen', 640, 'Active'],
        ['Institut La Pépinière', 'Yaoundé', 'Labo', 380, 'Pilote'],
        ['Collège Horizon', 'Bafoussam', 'Labo', 510, 'Démonstration'],
        ['Complexe Les Baobabs', 'Douala', 'Labo', 720, 'À renouveler'],
        ['Collège du Littoral Sud', 'Kribi', 'Labo', 290, 'Perdue'],
        ['Lycée Privé Les Lauréats', 'Yaoundé', 'Labo + Examen', 860, 'Active'],
        ['Collège Étoile du Mungo', 'Nkongsamba', 'Labo', 430, 'Active'],
      ] as [string, string, string, number, string][]
    ).map(([n, v, o, e, s], i) => ({ id: 'k' + (i + 1), n, v, o, e, s, note: '' })),
    paiements: (
      [
        ['k1', 'Mise en service', 75000, '15 septembre', 'Payé'],
        ['k1', 'Labo + Examen, premier versement', 125000, '15 septembre', 'Payé'],
        ['k1', 'Labo + Examen, deuxième versement', 125000, '15 janvier', 'À venir'],
        ['k2', 'Pilote', 50000, '10 décembre', 'Payé'],
        ['k6', 'Labo + Examen, premier versement', 125000, '20 septembre', 'Payé'],
        ['k7', 'Labo, deuxième versement', 75000, '20 décembre', 'En retard'],
        ['k4', 'Labo, renouvellement', 150000, '15 janvier', 'À venir'],
      ] as [string, string, number, string, string][]
    ).map(([k, o, m, j, s], i) => ({ id: 'f' + (i + 1), k, o, m, j, s })),
    cat: Object.fromEntries(
      Object.keys(TPS).map((k) => [
        k,
        k === 'molecules' ? 'En relecture' : k === 'circuit' ? 'Signalé' : 'Publié',
      ]),
    ),
    equipe: [
      ['Super admin', 'Tous les droits', 'Actif'],
      ['Conseiller 1', 'Commercial, Douala', 'Actif'],
      ['Conseiller 2', 'Commercial, Yaoundé', 'Invité'],
    ].map(([n, r, s]) => ({ n, r, s })),
  };
};

export { GRAINE, PLANS, TPS };
