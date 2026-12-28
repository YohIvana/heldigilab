# HelpDigiLab

Laboratoire scolaire virtuel en 3D : le site de présentation et l'atelier où l'élève manipule.

- `index.html` : le site (accueil animé, TP, offres, guide de style, connexion et tableaux de bord de démonstration)
- `atelier/index.html` : l'atelier 3D. Un TP s'ouvre directement par son nom, par exemple `atelier/index.html#souris`
- `vendor/` : Three.js 0.160.0 et les polices DM Sans et Space Grotesk, copiés ici pour fonctionner sans CDN

Site statique, sans installation ni compilation. Pour le lancer :

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

Les comptes, écoles et notes sont des exemples, enregistrés seulement dans le navigateur (`localStorage`). Aucun mot de passe n'est vérifié.
