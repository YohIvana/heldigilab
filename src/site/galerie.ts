// Galerie des maquettes : filtre, inclinaison au survol, grand format
import { $, vers } from '../commun/dom';

/** Maquette : image, titre, famille, largeur, hauteur. */
type Maquette = [string, string, string, number, number];
const G: Maquette[] = [
  ['main', 'Site · Accueil', 'eleve', 1200, 750],
  ['eleveconnexion', 'Élève · Connexion', 'eleve', 1200, 750],
  ['eleveaccueil', 'Élève · Accueil', 'eleve', 1200, 750],
  ['elevevisite', 'Élève · Visite du labo', 'eleve', 1200, 750],
  ['elevetp', 'Élève · TP en cours', 'eleve', 1200, 750],
  ['eleveresultat', 'Élève · Correction', 'eleve', 1200, 750],
  ['profseance', 'Professeur · Préparer un TP', 'ecole', 1200, 750],
  ['profclasse', 'Professeur · Suivi de la séance', 'ecole', 1200, 750],
  ['profcopie', 'Professeur · Corriger', 'ecole', 1200, 750],
  ['ecoleoffres', 'Direction · Tableau de bord', 'ecole', 1200, 750],
  ['parentmobile', 'Parent · Accueil', 'ecole', 390, 844],
  ['adminconnexion', 'Back-office · Connexion', 'backoffice', 1200, 750],
  ['admintableau', 'Back-office · Tableau de bord', 'backoffice', 1200, 750],
  ['adminecoles', 'Back-office · Écoles', 'backoffice', 1200, 750],
  ['admincatalogue', 'Back-office · Catalogue', 'backoffice', 1200, 750],
  ['adminpaiements', 'Back-office · Paiements', 'backoffice', 1200, 750],
  ['adminutilisateurs', 'Back-office · Équipe', 'backoffice', 1200, 750],
  ['marquelogo', 'Marque · Logo', 'marque', 1200, 750],
  ['marquecouleurs', 'Marque · Couleurs', 'marque', 1200, 750],
];
const F = [
  ['', 'Tout voir'],
  ['eleve', 'Site et élève'],
  ['ecole', 'École et parents'],
  ['backoffice', 'Back-office'],
  ['marque', 'Marque'],
];
const visio = $<HTMLDialogElement>('visio');
let f = '',
  vus = G,
  k = 0;
const img = (g: Maquette, l = 0) =>
  `<img src="img/${g[0]}.webp" width="${g[3]}" height="${g[4]}" alt="${g[1]}"${l ? ' loading="lazy"' : ''}>`;
const dessine = () => {
  vus = G.filter((g) => !f || g[2] === f);
  $('filtres').innerHTML = F.map(
    ([c, n]) => `<button data-f="${c}" aria-pressed="${c === f}">${n}</button>`,
  ).join('');
  $('grille').innerHTML = vus
    .map(
      (g, i) =>
        `<button data-i="${i}" class="pench ${g[3] < 500 ? 'm' : ''}"><span>${img(g, 1)}</span>${g[1]}</button>`,
    )
    .join('');
};
const montre = (i: number) => {
  k = (i + vus.length) % vus.length;
  $('titre').textContent = vus[k][1];
  $('grand').innerHTML = img(vus[k]);
  $('grand').scrollTop = 0;
  if (!visio.open) visio.showModal();
};
$('filtres').onclick = (e) => {
  const b = vers(e, 'button');
  if (b) {
    f = b.dataset.f!;
    dessine();
    $('filtres').querySelector<HTMLElement>(`[data-f="${f}"]`)!.focus();
  }
};
$('grille').onclick = (e) => {
  const b = vers(e, 'button');
  if (b) montre(+b.dataset.i!);
};
$('prec').onclick = () => montre(k - 1);
$('suiv').onclick = () => montre(k + 1);
$('ferme').onclick = () => visio.close();
visio.onclick = (e) => {
  if (e.target === visio) visio.close();
};
visio.onkeydown = (e) => {
  if (e.key === 'ArrowRight') montre(k + 1);
  if (e.key === 'ArrowLeft') montre(k - 1);
};
dessine();
