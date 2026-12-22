# Florian Moallic — portfolio

Site statique bilingue, anglais par défaut. Node.js 22 ou ultérieur suffit, sans installation de paquets. HTML complet généré pour `/` et `/fr/` : contenu, navigation, métadonnées et liens fonctionnent sans JavaScript. Aucun service tiers, suivi ou backend.

## Développer

```sh
node scripts/build.mjs
node scripts/check.mjs
node scripts/serve.mjs
```

Ouvrir http://127.0.0.1:4173. Après toute modification, relancer la génération puis rafraîchir le navigateur. `dist/` est la seule sortie à publier. Les commandes npm équivalentes sont également définies, mais npm n’est pas nécessaire.

## Modifier le contenu et les ressources

- `content/site.json` : identité, URL canonique, liens, ressources et ordre des projets.
- `content/en.json` et `content/fr.json` : textes, niveaux, descriptions, métadonnées et textes alternatifs. Maintenir la même structure dans les deux langues. Seuls `<br>` et `<em>` sont autorisés dans les titres.
- `assets/style.css` : identité visuelle et responsive ; `assets/main.js` : améliorations facultatives.
- `scripts/build.mjs` : template HTML et compositions SVG conceptuelles.

Les champs `portrait`, `email`, `linkedin`, `cv` et chaque `projects[].image` sont initialement `null`. Aucun faux lien n’est affiché. Pour fournir une ressource, la placer dans `assets/` et renseigner un chemin relatif à la racine, par exemple `assets/portrait.webp`, `assets/cv-florian-moallic.pdf`, `assets/ocr.webp`. Pour l’email saisir l’adresse seule ; pour LinkedIn saisir l’URL complète. Préférer des images WebP compressées, avec une largeur de 1600 px maximum. Le portrait est facultatif et n’est jamais généré.

Pour chaque capture, renseigner `projects[].image` puis remplacer `projects[].alt` dans **les deux langues** par une description de la véritable image. Le libellé « illustration conceptuelle » est automatiquement remplacé par « capture du projet ». Ne renseigner ce champ que pour une véritable capture. Les compositions actuelles ne prétendent pas montrer les interfaces réelles.

Pour ajouter un projet : ajouter une entrée dans `site.json` et une traduction à la même position dans chaque fichier de langue, fournir une capture via `image`, puis générer. Le test exige au minimum les trois projets demandés. L’ordre OCR → Night Protocol → Tonight’s Sky est à conserver pour ces trois projets. Aucun lien OCR n’a été fourni.

## GitHub Pages

Remote inspecté : `https://github.com/Floctibox/Floctibox.github.io.git`, branche `main`. URL prévue : https://floctibox.github.io/ ; aucun CNAME ni domaine personnalisé.

Le workflow `.github/workflows/pages.yml` génère, vérifie et publie uniquement `dist/` avec les actions officielles Pages. Dans **Settings → Pages → Build and deployment**, choisir **GitHub Actions**, puis pousser les changements sur `main` ou lancer le workflow manuellement. Les permissions d’écriture Pages et OIDC sont limitées au job de déploiement ; accès au contenu en lecture seule. En cas de changement d’URL, modifier `content/site.json`, puis reconstruire pour actualiser canonical, hreflang, robots et sitemap.

La réponse HTTP 200 de l’ancienne page ne prouve pas la publication de cette version. Aucun commit/push ni changement de configuration distante n’est effectué par les scripts locaux.

## Accessibilité et vérifications

Liens d’évitement, structure sémantique, focus visibles, navigation par ancres, langues accessibles au clavier. Pas de blocage du défilement, de loader ni de contenu masqué avant animation. Les effets de projet suivent le défilement dans les deux sens ; `prefers-reduced-motion` supprime les transitions. Le curseur natif reste disponible, accompagné d’un anneau décoratif uniquement avec souris et sans réduction des animations. Sur mobile, les projets passent en une colonne.

`scripts/check.mjs` contrôle les ancres, ressources locales, langues, parité des traductions, ordre des projets et fichiers SEO. Vérifier aussi le rendu mobile, le clavier, le changement de langue, la réduction des mouvements et JavaScript désactivé après des changements importants.

## Éléments vérifiés / manquants

Le dépôt initial ne contenait que `.gitignore` et deux suppressions locales (`README` et `index.html`). L’historique contenait une page de départ sans ressource exploitable ; la suppression du fichier `README` initial est conservée. Aucun autre dépôt n’a été modifié.

Tonight’s Sky : l’API GitHub publique `/repos/Floctibox/Tonight-s-Sky/languages` confirme JavaScript, CSS et HTML ; l’arbre `main` contient notamment `site web final/astral-observer-pwa/src/hooks/useAstronomyDashboard.js`. JavaScript est donc la technologie présentée, sans prétendre que Florian la maîtrise à un niveau particulier. Date de vérification : 14 novembre 2026.

À fournir : captures réelles des trois projets, portrait, CV, email et LinkedIn. Aucune responsabilité détaillée chez Chronodrive n’a été décrite : le site se limite au rôle de livreur et à la durée de quatre mois, sans résultat inventé.

Le lien Night Protocol fourni (`https://github.com/Floctibox/NightProtocole`) renvoie HTTP 404, y compris via l’API GitHub, le 14 novembre 2026. Il est conservé dans `projects[1].providedUrl`, mais `url` reste `null` pour éviter un lien cassé. Lorsque son accès public est confirmé, copier `providedUrl` dans `url`. Le profil GitHub et Tonight’s Sky renvoient HTTP 200.
