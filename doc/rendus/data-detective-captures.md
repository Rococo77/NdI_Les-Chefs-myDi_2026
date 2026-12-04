# Data Detective : trois captures légendées

Application : https://ndi-2026-les-chefs-mydi.bytenorth.fr/visite (aussi annoncé sur l'accueil, « Visite guidée de 15 h »).
Code : https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026 (`site/src/views/VisiteView.vue`, `site/src/lib/detective.js`).

**Rejouer le cas** : sur `/visite`, cliquer « Vérifier ce chiffre », puis « Rejouer les contrôles ». Cocher les cases
« Simuler » pour comparer, puis décider dans « Tes décisions » (motif obligatoire).

## 1. Le résultat et sa règle de calcul

![Places restantes : 12. Règle : capacité moins nombre de lignes de réservation, 30 − 18 = 12, plan des 30 places et lien vers les 18 lignes sources](../captures/detective-1-resultat.jpg)

Le musée annonce **12 places**. La règle (30 places moins 18 lignes de réservation) et les données sources sont consultables.

## 2. L'incohérence rejouée

![Trois contrôles : billet B-1012 compté deux fois, réservation B-1007 annulée encore comptée, ligne sans billet. Tableau : initial 12, avec la simulation 14, recommandé 14](../captures/detective-2-incoherence.jpg)

Un billet compté deux fois et une annulation encore comptée : **14 places sûres**, pas 12. La ligne sans numéro de billet
n'est pas corrigée d'office (15 au plus) : rien ne prouve que cette réservation est fausse.

## 3. La décision enregistrée

![Journal des décisions : doublon accepté (12 → 13), ligne sans billet laissée à vérifier (13 → 13), annulation acceptée (13 → 14), chacun avec date et motif](../captures/detective-3-decision.jpg)

Chaque décision garde sa date, le chiffre avant et après, et son motif. Le journal ne s'efface pas, et l'accueil affiche
le même chiffre corrigé.
