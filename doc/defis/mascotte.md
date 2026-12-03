# Faire revenir une mascotte d'antan — Mnémo

Mnémo est un petit robot conservateur (SVG original), présent sur toutes les pages (`site/src/components/MascotteMnemo.vue`).

## Socle demandé

| Exigence | Réponse |
|---|---|
| Intégration originale | Personnage propre au musée, ton de conservateur, lié au récit des souvenirs du futur. |
| Réactivité au contexte (≥ 3) | 1. Arrivée sur chaque page (message adapté). 2. Erreur répétée dans l'escape game (indice). 3. Réussite d'une énigme et ouverture de la vitrine. 4. Alerte du capteur de conservation. 5. Anomalie détectée par le contrôle des places. 6. Inactivité prolongée. 7. Faille de mémoire consignée (carnet d'enquête). 8. Alerte Gardien-Air dans une salle 3D. 9. Réussite exposée dans l'atrium. |
| Aide réellement utile | Raccourcis clavier (`?` aide, `m` réduire, `n`/`p` salle suivante/précédente). Indice de l'escape game après deux erreurs. Explication des alertes du capteur. |
| Contrôle laissé à l'utilisateur | Boutons Réduire, Me taire, curseur de bavardage (Muette, Discrète, Normale, Mode Clippy), choix mémorisé dans `localStorage`. |
| Bonus « mode Clippy » | Niveau 3 : relances toutes les 20 s (contre 60 s en normal, aucune en discrète). |
| Accessibilité | Boutons natifs, `aria-expanded`/`aria-controls`, bulle en `aria-live="polite"`, Échap ferme, aucun son, animation coupée si `prefers-reduced-motion`. |

## Choix

- Niveaux de priorité : 1 = utile (aide, erreur, alerte), 2 = contexte, 3 = bavardage. Le curseur filtre par priorité.
- Pas d'IA : une mécanique contextuelle suffit et reste sobre.
