# HelpDigiLab

Laboratoire scolaire virtuel en 3D : le site de présentation et l'atelier où l'élève manipule. Écrit en TypeScript avec Three.js, construit avec Vite.

## Lancer le projet

Il faut Node.js 22 ou plus récent.

```bash
npm install
```

```bash
npm run dev
```

Puis ouvrir l'adresse affichée. La page se met à jour toute seule quand un fichier change.

| Commande | Effet |
| --- | --- |
| `npm run dev` | lance le site pour développer |
| `npm run build` | vérifie les types et construit le site dans `dist/` |
| `npm run preview` | montre le site construit |
| `npm run typecheck` | vérifie seulement les types |
| `npm run format` | met le code en forme |

## Où trouver quoi

- `index.html` : la page du site (accueil animé, TP, offres, connexion, tableaux de bord de démonstration)
- `atelier/index.html` : la page de l'atelier 3D. Un TP s'ouvre par son nom, par exemple `atelier/index.html#souris`
- `src/commun/` : formes 3D, mobilier, écrans et polices partagés par les deux pages
- `src/site/` : le site. `scene.ts` est l'accueil en 3D, `app.ts` les espaces élève, professeur, école et parent, `donnees.ts` les données d'exemple
- `src/atelier/` : l'atelier. `moteur.ts` est le moteur 3D, `bureau.ts` l'interface, puis un fichier par atelier (`souris.ts`, `coeur.ts`, `physique.ts`…)
- `public/img/` : les images

## Mise en ligne

`.github/workflows/pages.yml` construit et publie le site à chaque changement de `main`. À régler une seule fois sur GitHub : **Settings > Pages > Source > GitHub Actions**.

## À savoir

Les comptes, écoles et notes sont des exemples, enregistrés seulement dans le navigateur (`localStorage`). Aucun mot de passe n'est vérifié.

Three.js et les polices DM Sans et Space Grotesk sont livrés avec le site, sans CDN. Leurs licences sont dans `public/licences/`.
