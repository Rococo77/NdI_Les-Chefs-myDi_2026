# Cyber Escape Challenge : le Grand Patch de 2034

Section « Cyber Escape Challenge » de la Salle Numérique & Société (`/salles/numerique#escape`,
`site/src/components/CyberEscape.vue`), liée à une œuvre exposée : la vitrine du correctif mondial de 2034.

## Mission

Nuit du 3 au 4 décembre 2034 : un intrus a pénétré le serveur du musée et verrouillé la vitrine. Le joueur remonte sa
piste. Cinq verrous, un par catégorie de l'énoncé, débloqués un par un.

| # | Catégorie | Énigme | Solution |
|---|---|---|---|
| 1 | Forensique réseau | Journal serveur : quelle IP force l'accès après plusieurs échecs ? | `203.0.113.42` |
| 2 | Sécurité Web | Mot de passe laissé dans un attribut `data-indice` du cartel, visible à l'inspecteur | `mnemosyne` |
| 3 | Cryptographie | Note `RlJVVUxKSFU=` : Base64, puis César décalé de 3 | `corriger` |
| 4 | Reverse engineering | Fonction JavaScript de la serrure (OU exclusif avec 7) à inverser | `patch` |
| 5 | Pwn | Lecteur de badge sans contrôle de longueur : déborder du nom sur le rôle pour devenir `admin` | ex. `AAAAAAAAadmin` |

## Fonctionnement

- Saisie et vérification de chaque réponse (insensible à la casse et aux accents).
- Verrou Pwn interactif : la mémoire du lecteur (8 cases nom, 8 cases rôle, octet de fin `␀`) se remplit pendant la
  frappe ; 8 lettres pile effacent le rôle, trop de lettres font « planter » le lecteur (`site/src/lib/escape.js`).
- Vitrine en SVG : un cadenas par verrou, qui s'ouvre une fois résolu ; la vitre se lève à la fin (animation coupée si
  `prefers-reduced-motion`). L'avancement est aussi donné en texte.
- Trois indices progressifs par verrou, à la demande ou donnés par Mnémo toutes les deux erreurs ; progression et
  indices mémorisés (`localStorage`).
- Fin : rapport d'incident avec, pour chaque verrou, la mesure qui aurait empêché l'intrusion, et l'aveu que ce jeu
  lui-même se contourne (tout se joue dans le navigateur).
- Réponses stockées sous forme d'empreinte FNV-1a seulement (anti-spoil, pas une sécurité réelle).
- Adresses IP du journal issues des plages réservées à la documentation (RFC 5737).
