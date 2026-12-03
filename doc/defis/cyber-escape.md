# Cyber Escape Challenge — le Grand Patch de 2034

Section « Cyber Escape Challenge » de la Salle Numérique & Société (`/salles/numerique#escape`, `site/src/components/CyberEscape.vue`).

## Mission

La vitrine qui expose le correctif mondial de 2034 (une des œuvres de la salle) s'est verrouillée. Trois énigmes, débloquées une par une.

| # | Catégorie | Énigme | Solution |
|---|---|---|---|
| 1 | Cryptographie | Note « FRUULJHU », chiffre de César décalé de 3 | `corriger` |
| 2 | Sécurité Web | Mot de passe caché dans un attribut `data-indice` du cartel, visible avec l'inspecteur | `mnemosyne` |
| 3 | Forensique | Journal serveur : quelle IP force l'accès après plusieurs échecs ? | `203.0.113.42` |

## Fonctionnement

- Saisie et vérification de chaque réponse (insensible à la casse et aux accents).
- Les réponses ne sont pas en clair dans le code : seule leur empreinte FNV-1a est stockée (anti-spoil, pas une sécurité réelle).
- Après deux erreurs, Mnémo donne un indice. La progression est mémorisée, bouton « Rejouer » à la fin.
- Adresses IP du journal issues des plages réservées à la documentation (RFC 5737).
