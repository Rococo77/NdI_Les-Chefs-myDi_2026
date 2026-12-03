# Musée des réussites de l'Humanité — Nuit de l'Info 2026

Équipe **Les Chefs myDi\*\***. Sujet national 2026 : *le musée des réussites de l'Humanité (2006 → 2046)*.

De retour de 2046, nous exposons les inventions et aventures humaines de 2006 à 2046 dans un musée en ligne
sobre, accessible et sans traceur.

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
doc/                  énoncés, sélection, notes de rendu des défis
```

## Éco-conception (par défaut)

- Aucune image matricielle (SVG en ligne), polices système, aucune ressource tierce.
- Code découpé par page : environ 50 Ko compressés au premier chargement, puis 0,4 à 2 Ko par page.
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
