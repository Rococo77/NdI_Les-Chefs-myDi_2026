# Musée des réussites de l'Humanité — Nuit de l'Info 2026

[![CI](https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026/actions/workflows/ci.yml/badge.svg)](https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026/actions/workflows/ci.yml)
![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883)
![Podman](https://img.shields.io/badge/conteneur-Podman-892ca0)
![RGAA 4.1](https://img.shields.io/badge/RGAA_4.1-0_violation_axe-2e7d32)
![JS initial](https://img.shields.io/badge/JS_initial-~45_Ko_gzip-246474)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-lightgrey)](LICENSE)

Équipe **Les Chefs myDi\*\***. Sujet national 2026 : *le musée des réussites de l'Humanité (2006 → 2046)*.

Une requête absurde à une IA, et le visiteur est projeté en 2046. Revenu en 2026, ses souvenirs du futur
s'effacent : il parcourt un musée en 3D pour les raviver avant qu'ils disparaissent. Sobre, accessible, sans traceur.

![Accueil du musée : frise 2006 à 2046, plan des salles et la mascotte Mnémo](doc/captures/accueil.png)

| Une salle : cartels et gravures au trait | Laboratoire de conservation (Ctrl+Alt+Lab) | Visite guidée (Data Detective) |
|---|---|---|
| ![Salle Vivant et Santé : chaque œuvre a son cartel et sa gravure SVG](doc/captures/salle.png) | ![Laboratoire Gardien-Air : flotte des quatre boîtiers, boîtier GA-0307 en alerte après une visite de groupe, mesures et courbes en direct](doc/captures/labo.png) | ![Contrôle des places réservées et journal des décisions](doc/captures/visite.png) |

![Musée en 3D : l'atrium à verrière, la sphère de mémoire, les portes des salles et la vitrine des Nuitudiants](doc/captures/musee3d.png)

## Lancer le projet (Podman)

```sh
podman compose up -d --build
```

Puis ouvrir http://localhost:8080. Arrêt : `podman compose down`.

Sans compose :

```sh
podman build -f ContainerFile -t localhost/musee-reussites-humanite .
podman run -d --name musee-web -p 8080:8080 --read-only --tmpfs /tmp --cap-drop ALL \
  --security-opt no-new-privileges localhost/musee-reussites-humanite
```

## Déploiement sur Vercel

Tout est décrit dans [`vercel.json`](vercel.json), à la racine du dépôt. Le dépôt est en SHA-256, format que
l'intégration Git de Vercel ne sait pas cloner : elle est désactivée (`git.deploymentEnabled: false`) et c'est le
workflow [`deploy.yml`](.github/workflows/deploy.yml) qui construit et envoie le site avec la CLI Vercel
(`main` en production, `dev` en prévisualisation). Il lui faut un seul secret GitHub : `VERCEL_TOKEN`.

- **Build** : mêmes étapes que le conteneur (`npm ci`, lint sans avertissement, tests, `vite build`) ; sortie `site/dist`.
- **Application monopage** : toute adresse hors `/assets/` renvoie `index.html`, pour que `/salles/espace` ou `/immersion`
  s'ouvrent directement ; une adresse inconnue affiche la page « salle introuvable » du site.
- **En-têtes** : la même CSP stricte et les mêmes protections que nginx (`nosniff`, `no-referrer`, `Permissions-Policy`,
  `Cross-Origin-Opener-Policy`). Vercel ajoute HSTS et la compression.
- **Cache** : fichiers versionnés de `/assets/` gardés un an (`immutable`), pages toujours revalidées.
- **Node** : Node 24 pour le build (Actions) ; la version du projet Vercel suffit pour la fonction.
- **Mnémo et l'IA** : ajouter la variable d'environnement `OPENROUTER_API_KEY` (clé OpenRouter, en secret) et, au
  besoin, `OPENROUTER_MODEL` pour changer de modèle (gratuit seulement : identifiant en `:free`, sinon ignoré ; par défaut
  `google/gemma-4-31b-it:free`, puis le routeur `openrouter/free` en secours). La fonction `api/mnemo.mjs` relaie les questions ; sans clé,
  Mnémo fonctionne sans répondre aux questions libres.

## Développement local

```sh
cd site
npm ci
npm run dev      # serveur Vite avec rechargement à chaud
npm run lint     # ESLint (règles Vue recommandées), 0 avertissement toléré
npm test         # tests de la logique (node --test, sans dépendance)
npm run build    # build de production dans site/dist
```

Node ≥ 22.18 requis.

## Architecture

```
site/                 front Vue 3 + Vite (aucun backend)
  src/data/           contenus du musée, réservations, énigmes
  src/lib/            logique pure et testée (simulation capteur, contrôle, empreinte), scène three.js
  src/composables/    stockage local, canal d'événements de la mascotte
  src/components/     prologue, mascotte Mnémo, escape game, texte décodé, miroir Webb
  src/views/          une vue par page, chargée à la demande
  tests/              tests node:test
nginx/default.conf    serveur statique : gzip, cache, en-têtes de sécurité
ContainerFile         build multi-étapes : Node (tests + build) puis nginx non-root
Compose.yaml          conteneur en lecture seule, sans capacités, mémoire limitée
doc/                  notes des défis, textes des rendus, audit RGAA, captures
.github/workflows/    CI : build de l'image (lint + tests) et test de fumée du conteneur
```

## Fonctionnalités

- **Prologue** : première visite, une requête à une IA déclenche un saut en 2046 (trois visions) puis le retour en 2026. Rejouable depuis l'accueil, passable à tout moment.
- **Musée en 3D** (`/immersion`, three.js) : un atrium et quatre salles, tableaux encadrés, une sculpture par salle, boîtiers Gardien-Air, poussière de mémoire. Marche libre avec collisions (flèches ou Z Q S D, glisser pour regarder, croix tactile) ; le cartel suit l'œuvre devant laquelle on s'arrête. Visite guidée aux boutons, à la liste ou au clic. La scène est décorative : le cartel et les commandes portent tout le contenu pour les lecteurs d'écran. three.js n'est chargé que sur cette page.
- **4 salles thématiques**, 32 œuvres : faits réels 2006-2026 et souvenirs du futur 2026-2046, chacune avec sa gravure.
- **Navigation mobile** : menu burger (bouton à `aria-expanded`, Échap referme et rend le focus).
- **Collection complète** (`/collection`) : recherche sans accents, filtres par salle et par période, filtres conservés dans l'adresse.
- **Atrium et salles** : la 3D est un vrai bâtiment, un atrium à verrière et colonnes, avec les 4 salles ouvertes sur ses côtés. On s'y promène librement ; en visite guidée, la caméra entre et sort par les portes.
- **Vitrine des Nuitudiants** : depuis l'atrium, le visiteur dépose la réussite qu'il veut voir en 2046 ; elle est exposée sur le mur de l'atrium (gardée dans le navigateur).
- **Carnet d'enquête** : un bouton « Quelque chose cloche ? » sur chaque cartel ; l'accueil suit les failles de mémoire trouvées, sans les dévoiler.
- **Gardien-Air dans chaque salle 3D** : le même boîtier que sur `/labo` (écran avec identifiant, état et mesures en direct, voyant vert, laiton ou rouge clignotant) ; un dépassement baisse et refroidit la lumière de la salle.
- **Souvenirs à raviver** : les 8 œuvres du futur sont dans la brume. Les raviver (en 3D ou en salle) révèle leur texte ; à 8 sur 8, une lettre de 2046 s'ouvre sur l'accueil.
- **Exposition éphémère du jour** : une œuvre différente mise en avant chaque jour.
- **Visite guidée**, **laboratoire de conservation**, **vitrine verrouillée** et **Mnémo** : voir les défis ci-dessous.

## Éco-conception (par défaut)

- Aucune image matricielle : 20 gravures au trait en SVG (un seul chemin chacune, quelques centaines d'octets), polices système, aucune ressource tierce.
- Code découpé par page : environ 45 Ko compressés au premier chargement, puis 0,4 à 2 Ko par page. La 3D (138 Ko) n'est téléchargée que si le visiteur entre dans le musée en 3D ; rendu à la demande, en pause hors écran, résolution plafonnée.
- Fichiers versionnés mis en cache un an (`immutable`), HTML revalidé, compression gzip.
- Thème sombre automatique, animations coupées si `prefers-reduced-motion`.
- Image finale : nginx alpine, sans Node, 64 Mo de RAM maximum.

## Sécurité et vie privée

- Conteneur non-root, système de fichiers en lecture seule, `cap_drop: ALL`, `no-new-privileges`.
- CSP stricte (`default-src 'self'`, pas de script en ligne), `nosniff`, `no-referrer`, `frame-ancestors 'none'`.
- Aucun cookie, aucune donnée envoyée : réglages et progression restent dans le `localStorage`.

## Accessibilité (RGAA 4.1)

Audit détaillé : [doc/accessibilite-rgaa.md](doc/accessibilite-rgaa.md), 0 violation axe-core en thème clair et sombre.
Navigation clavier complète, raccourcis désactivables, mesures en direct mises en pause à la demande, lien d'évitement, focus déplacé sur le contenu à chaque changement de page,
titres hiérarchisés, régions `aria-live`, contrastes clair et sombre, aucune information portée par le son seul.

## Défis relevés

| Défi | Où le voir | Notes |
|---|---|---|
| Faire revenir une mascotte d'antan | Mnémo, en bas à droite de toutes les pages | [doc/defis/mascotte.md](doc/defis/mascotte.md) |
| Ctrl+Alt+Lab | `/labo` : flotte de quatre boîtiers, « Simuler un dépassement », scénarios ; boîtiers dans chaque salle 3D | [doc/defis/ctrl-alt-lab.md](doc/defis/ctrl-alt-lab.md) |
| Cyber Escape Challenge | `/salles/numerique#escape` | [doc/defis/cyber-escape.md](doc/defis/cyber-escape.md) |
| Data Detective | `/visite` | [doc/defis/data-detective.md](doc/defis/data-detective.md) |
| Bug dans la matrice | partout : à vous de trouver | [doc/defis/bug-dans-la-matrice.md](doc/defis/bug-dans-la-matrice.md) (à lire **après** l'évaluation) |

## Défi CESI — Mascotte

**Concept** : Mnémo, petit robot conservateur du musée, en bas à droite de toutes les pages. Il guide le visiteur dont les
souvenirs du futur s'effacent : il connaît la page, l'état de la visite, et sait se taire.

**Scénario de test (3 à 5 minutes)** sur https://ndi-2026-les-chefs-mydi.bytenorth.fr :

1. **Tâche principale** : ouvrir une salle (`/salles/sante`). Mnémo présente la salle et propose « Aller au souvenir qui
   s'efface » : un clic fait défiler jusqu'à l'œuvre concernée.
2. **Erreur ou blocage** : `/collection`, taper « zzz » dans la recherche. Aucune œuvre : Mnémo propose « Effacer les
   filtres ». Autre cas : dans `/salles/numerique`, vitrine verrouillée, donner deux mauvaises réponses : Mnémo donne un indice.
3. **Inactivité** : ne plus toucher la page 30 s (réglage « Normale », 20 s en Mode Clippy), Mnémo relance avec un conseil.
4. **Réussite** : ouvrir un verrou de la vitrine ou consigner une faille dans le carnet : Mnémo félicite.
5. **Contrôle** : boutons « Réduire » et « Me taire » dans la bulle (ou touche `m`). « Réglages » : curseur de bavardage
   Muette, Discrète, Normale, **Mode Clippy** (bonus, relances toutes les 20 s). Recharger la page : le réglage est gardé
   (`localStorage`). Cliquer sur le robot pour le rappeler.

Accessible au clavier (`?` ouvre l'aide, Échap ferme), sans son, animations coupées si `prefers-reduced-motion`.
Il répond aussi aux questions libres (IA gratuite côté serveur). Détails : [doc/defis/mascotte.md](doc/defis/mascotte.md).

## Licence

MIT, voir [LICENSE](LICENSE).
