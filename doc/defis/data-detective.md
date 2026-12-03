# Data Detective — les places de la visite guidée

Page `/visite` (`site/src/views/VisiteView.vue`, contrôle dans `site/src/lib/detective.js`, données dans `site/src/data/visite.js`).

## Résultat contrôlé

« Places restantes » de la visite guidée de 15 h, aussi affiché sur l'accueil : **12**.

## Parcours

1. **Source et règle** : `places restantes = capacité − nombre de réservations`, soit 30 − 18 lignes = 12. Les 18 lignes sont consultables.
2. **Rejouer le contrôle** : un numéro de billet ne doit compter qu'une fois. Le billet B-1012 a été saisi deux fois (double clic au guichet).
   Le doublon est surligné, et un tableau compare le résultat initial (12) au résultat estimé après correction (**13**).
3. **Décision** : accepter la correction ou laisser l'anomalie à vérifier. Le motif est obligatoire.
4. **Traçabilité** : journal des décisions (date, décision, avant → après, motif), conservé dans le navigateur.
   Si la correction est acceptée, le chiffre affiché passe à 13.

Le calcul est couvert par `site/tests/logic.test.js` (12 affichées, 13 corrigées, 1 doublon).
