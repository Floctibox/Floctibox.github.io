# Florian Moallic, portfolio

Site statique bilingue. Il s'ouvre en anglais (`/`), la version française est dans `/fr/`. Node.js 22 suffit, sans paquet à installer. Aucun service tiers, aucun suivi.

| Page | Anglais | Français |
|---|---|---|
| Accueil | `/` | `/fr/` |
| Night Protocol | `/night-protocol/` | `/fr/night-protocol/` |

## Développer

```sh
node scripts/build.mjs   # génère dist/
node scripts/check.mjs   # liens, ancres, traductions
node scripts/serve.mjs   # http://127.0.0.1:4173
```

## Compléter le site

Tout se règle dans `content/site.json`. Un champ à `null` n'est pas affiché.

| Champ | Exemple |
|---|---|
| `email` | `"prenom.nom@exemple.fr"` |
| `linkedin` | URL complète du profil |
| `cv` | `"assets/cv-florian-moallic.pdf"` (fichier à placer dans `assets/`) |
| `night.download` | Lien public vers l'installateur : le bouton de téléchargement remplace alors « Demander l'accès » |

Les textes sont dans `content/en.json` et `content/fr.json`, avec la même structure dans les deux fichiers.

## Organisation

- `scripts/build.mjs` : gabarits des pages.
- `scripts/drawings.mjs` : grille de mots mêlés et couloir, dessinés par le code.
- `assets/style.css` : une seule mise en page, un jeu de couleurs par univers (en haut du fichier).
- `assets/main.js` : étapes de l'OCR, lampe torche, mini-jeu, créature, carte du ciel. Les textes et les liens fonctionnent sans JavaScript.
- `assets/sky.js` et `assets/sky-data.js` : calcul du ciel et de la Lune. Étoiles du catalogue Hipparcos, issues des fichiers VirtualSky utilisés dans Tonight's Sky.
- `assets/fonts/` : Schibsted Grotesk et Martian Mono, licence OFL.

Les visuels sont des illustrations, pas des captures des projets.

## Publier

Le workflow `.github/workflows/pages.yml` publie `dist/` quand `main` est mis à jour. Dans **Settings → Pages**, la source doit être **GitHub Actions**.

## Sources des informations

- Night Protocol : README, journal et historique du dépôt `NightProtocole` (distances de la créature, déroulement, commandes, 56 scénarios de test, répartition du travail). Aucun lien vers un site et aucune version téléchargeable n'y ont été trouvés le 22 décembre 2026.
- Tonight's Sky : code du dépôt public.
- RAG : projet en cours. Les notions citées viennent des notebooks `apprentissage-ia`.
