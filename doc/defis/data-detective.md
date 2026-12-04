# Data Detective : les places de la visite guidée

Page `/visite` (`site/src/views/VisiteView.vue`), contrôles dans `site/src/lib/detective.js`, données dans
`site/src/data/visite.js`, état partagé dans `site/src/composables/useDetective.js`.

## Résultat contrôlé

« Places restantes » de la visite guidée de 15 h, affiché sur la page de visite et sur l'accueil : **12** au départ.
Les deux pages lisent le même journal : une correction acceptée change le chiffre partout.

## Parcours

1. **Source et règle** : `places restantes = capacité − nombre de lignes de réservation`, soit 30 − 18 = 12.
   Un plan des 30 places montre les places prises et libres ; les 18 lignes (billet, nom, heure, statut) sont consultables.
2. **Rejouer les contrôles** : trois règles, une par type de défaut cité par l'énoncé.

   | Contrôle | Défaut | Ligne en cause | Effet |
   |---|---|---|---|
   | Billet compté une seule fois | Doublon | B-1012 saisi deux fois (double clic au guichet) | +1 |
   | Une annulation libère sa place | Incohérence | B-1007 annulé mais toujours compté | +1 |
   | Chaque ligne a un billet | Donnée manquante | Lina S., 13 h 40, sans numéro | +1, non recommandé |

   Chaque correction se simule séparément (case à cocher) : le plan de salle et le tableau comparatif (initial,
   simulé, recommandé) suivent. Conclusion affichée : **14** places sûres, **15** au plus si la ligne sans billet est
   une erreur. La donnée manquante n'est pas corrigée d'office : rien ne prouve que la réservation est fausse.
3. **Décision par anomalie** : accepter la correction ou la laisser à vérifier, motif obligatoire.
4. **Traçabilité** : journal en ajout seul (date, anomalie, décision, chiffre avant → après, motif), conservé dans le
   navigateur. La dernière décision par anomalie fixe le chiffre affiché ; les anciennes restent lisibles.

Le calcul est couvert par `site/tests/logic.test.js` (12 affichées, 14 recommandées, 15 au plus, un défaut de chaque
type, dernière décision prioritaire, compatibilité avec l'ancien format du journal).
