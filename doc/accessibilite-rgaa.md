# Audit d'accessibilité — RGAA 4.1

Audit interne réalisé le 3 décembre 2026 sur toutes les pages (accueil, 4 salles, salle introuvable, visite guidée,
laboratoire, mentions), en thème clair et sombre.

## Méthode

1. **Tests automatiques** : axe-core 4 (règles WCAG 2.0/2.1/2.2 A et AA et bonnes pratiques), lancés sur chaque page
   et dans les états interactifs (contrôle des places déplié, alerte du capteur, réglages de la mascotte ouverts).
   Résultat final : **0 violation**, en clair comme en sombre.
2. **Reflow** : chaque page vérifiée à 320 px de large, sans défilement horizontal.
3. **Contrôle manuel** des critères RGAA qu'un outil ne peut pas juger (pertinence, clavier, contenus en mouvement).

## Non-conformités trouvées et corrigées

| Critère RGAA | Problème | Correction |
|---|---|---|
| 3.2 Contraste du texte | Années et légendes futures de la frise rendues transparentes (contraste < 4,5:1). | L'effacement ne touche plus que le trait et les pastilles. Le texte reste contrasté, en italique et dans la couleur « mémoire ». |
| 5.4 Titre des tableaux | Journal des décisions sans titre. | `caption` ajouté. |
| 5.7 En-têtes de tableau | En-tête de colonne vide dans le tableau de comparaison. | Libellé « Résultat ». |
| 7.5 Messages de statut | Les messages de la mascotte apparaissaient dans une zone masquée, donc non annoncés. | Région `aria-live` toujours présente dans la page. |
| 10.11 Reflow | Tableaux potentiellement plus larges que 320 px. | Conteneur défilant, focalisable et nommé (`role="region"`). |
| 11.10 Champ obligatoire | Champ de réponse de l'escape game obligatoire sans indication visible. | Libellé « Ta réponse (obligatoire) » (le motif de décision l'indiquait déjà). |
| 12.x Raccourcis clavier (WCAG 2.1.4) | Raccourcis à une seule touche (`?`, `m`, `n`, `p`) impossibles à désactiver. | Case « Raccourcis clavier à une touche » dans les réglages de Mnémo, mémorisée. Les raccourcis sont ignorés dans les champs et avec Ctrl, Alt ou Cmd. Échap reste actif. |
| 13.8 Contenu mis à jour automatiquement | Mesures du laboratoire actualisées toutes les 2 s, sans moyen de les arrêter. | Bouton « Mettre les mesures en pause » / « Reprendre les mesures » (`aria-pressed`). |

## Grille par thématique

| Thématique | État | Points clés |
|---|---|---|
| 1. Images | Conforme | SVG décoratifs en `aria-hidden`. Le schéma du miroir Webb est en `role="img"` avec un nom pertinent. |
| 2. Cadres | Non applicable | Aucun `iframe`. |
| 3. Couleurs | Conforme | Contrastes AA vérifiés dans les deux thèmes. Information jamais portée par la couleur seule (« doublon », « dépassé », « résolue » écrits en toutes lettres). |
| 4. Multimédia | Non applicable | Aucun son ni aucune vidéo. |
| 5. Tableaux | Conforme | `caption`, `th` avec `scope`. Pas de tableau de mise en forme. |
| 6. Liens | Conforme | Intitulés explicites, ou explicites par leur contexte (titre de l'encart). |
| 7. Scripts | Conforme | Composants natifs (`button`, `input`, `details`). `aria-expanded`, `aria-controls`, `aria-pressed`. Messages de statut en `role="status"` ou `aria-live`. |
| 8. Éléments obligatoires | Conforme | `lang="fr"`, titre de page unique par vue, code généré valide. |
| 9. Structuration | Conforme | Un `h1` par page, hiérarchie de titres sans saut, listes sémantiques, liste de définitions pour la fiche du capteur. |
| 10. Présentation | Conforme | Focus visible (contour 3 px), reflow à 320 px, zoom 200 %, espacement du texte non bloqué. La bulle de la mascotte se ferme avec Échap et reste affichée tant qu'on ne la ferme pas. |
| 11. Formulaires | Conforme | Chaque champ a un `label` lié. Champs obligatoires indiqués, erreurs explicites et reliées au champ (`aria-describedby`, `role="alert"`). |
| 12. Navigation | Conforme | Lien d'évitement en premier arrêt, repères `header`/`nav`/`main`/`footer`/`aside`, ordre de tabulation logique, focus replacé sur le contenu à chaque changement de page. |
| 13. Consultation | Conforme, avec une dérogation | Aucune limite de temps. Mesures du labo mises en pause à la demande. Voir la dérogation ci-dessous. |

## Dérogation assumée

L'année du pied de page recule d'un an toutes les 45 s : c'est une incohérence voulue, pour le défi « Bug dans la matrice ».
Elle ne porte aucune information utile à la visite. Elle n'est pas annoncée aux lecteurs d'écran (pas de région live)
et elle est **figée** si l'utilisateur a activé la réduction des animations (`prefers-reduced-motion`).

## Limites de l'audit

- Audit interne, sans test avec des personnes en situation de handicap.
- Lecteurs d'écran non testés en conditions réelles (NVDA, VoiceOver). La structure et les attributs ARIA ont été vérifiés dans l'arbre d'accessibilité.
