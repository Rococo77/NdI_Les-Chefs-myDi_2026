# Musée des réussites de l'Humanité — Nuit de l'Info 2026

[![CI](https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026/actions/workflows/ci.yml/badge.svg)](https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026/actions/workflows/ci.yml)
![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883)
![Podman](https://img.shields.io/badge/conteneur-Podman-892ca0)
![RGAA 4.1](https://img.shields.io/badge/RGAA_4.1-0_violation_axe-2e7d32)
![JS initial](https://img.shields.io/badge/JS_initial-~43_Ko_gzip-246474)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-lightgrey)](LICENSE)

Équipe **Les Chefs myDi\*\***. Sujet national 2026 : *le musée des réussites de l'Humanité (2006 → 2046)*.

De retour de 2046, nous exposons les inventions et aventures humaines de 2006 à 2046 dans un musée en ligne
sobre, accessible et sans traceur.

![Accueil du musée : frise 2006 à 2046, plan des salles et la mascotte Mnémo](doc/captures/accueil.png)

| Une salle : cartels et gravures au trait | Laboratoire de conservation (Ctrl+Alt+Lab) | Visite guidée (Data Detective) |
|---|---|---|
| ![Salle Vivant et Santé : chaque œuvre a son cartel et sa gravure SVG](doc/captures/salle.png) | ![Capteur Gardien-Air : mesures en direct, seuils et alertes](doc/captures/labo.png) | ![Contrôle des places réservées et journal des décisions](doc/captures/visite.png) |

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

## Développement local

```sh
cd site
npm ci
npm run dev      # serveur Vite avec rechargement à chaud
npm run lint     # ESLint (règles Vue recommandées), 0 avertissement toléré
npm test         # tests de la logique (node --test, sans dépendance)
npm run build    # build de production dans site/dist
```

Node ≥ 22.12 requis.

## Architecture

```
site/                 front Vue 3 + Vite (aucun backend)
  src/data/           contenus du musée, réservations, énigmes
  src/lib/            logique pure et testée (simulation capteur, contrôle, empreinte)
  src/composables/    stockage local, canal d'événements de la mascotte
  src/components/     mascotte Mnémo, escape game, horloge, miroir Webb
  src/views/          une vue par page, chargée à la demande
  tests/              tests node:test
nginx/default.conf    serveur statique : gzip, cache, en-têtes de sécurité
ContainerFile         build multi-étapes : Node (tests + build) puis nginx non-root
Compose.yaml          conteneur en lecture seule, sans capacités, mémoire limitée
doc/                  énoncés, sélection, notes de rendu des défis, captures
.github/workflows/    CI : build de l'image (lint + tests) et test de fumée du conteneur
```

## Fonctionnalités

- **4 salles thématiques**, 20 œuvres : faits réels 2006-2026 et souvenirs du futur 2026-2046, chacune avec sa gravure.
- **Collection complète** (`/collection`) : recherche sans accents, filtres par salle et par période, filtres conservés dans l'adresse.
- **Carnet de souvenirs** : « vos souvenirs du futur s'effacent ». Chaque souvenir sauvé reprend ses couleurs, la progression s'affiche sur l'accueil.
- **Exposition éphémère du jour** : une œuvre différente mise en avant chaque jour.
- **Visite guidée**, **laboratoire de conservation**, **vitrine verrouillée** et **Mnémo** : voir les défis ci-dessous.

## Éco-conception (par défaut)

- Aucune image matricielle : 20 gravures au trait en SVG (un seul chemin chacune, quelques centaines d'octets), polices système, aucune ressource tierce.
- Code découpé par page : environ 43 Ko compressés au premier chargement, puis 0,4 à 2 Ko par page.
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
| Ctrl+Alt+Lab | `/labo` | [doc/defis/ctrl-alt-lab.md](doc/defis/ctrl-alt-lab.md) |
| Cyber Escape Challenge | `/salles/numerique#escape` | [doc/defis/cyber-escape.md](doc/defis/cyber-escape.md) |
| Data Detective | `/visite` | [doc/defis/data-detective.md](doc/defis/data-detective.md) |
| Bug dans la matrice | partout : à vous de trouver | [doc/defis/bug-dans-la-matrice.md](doc/defis/bug-dans-la-matrice.md) (à lire **après** l'évaluation) |

## Licence

MIT, voir [LICENSE](LICENSE).
