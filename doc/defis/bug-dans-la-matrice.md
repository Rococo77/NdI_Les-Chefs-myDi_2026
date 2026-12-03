# Bug dans la matrice — document explicatif

> À consulter **après** l'évaluation, pour préserver l'effet de découverte.

## Le projet

Un musée en ligne des réussites de l'Humanité, rapporté d'un voyage en 2046. Fil narratif : **les souvenirs
du futur s'effacent**. Les incohérences sont des « bugs de mémoire » : la réalité du musée se dérègle par endroits.

## Nombre d'incohérences : 6

| # | Où | Incohérence | Intention |
|---|---|---|---|
| 1 | Salle Vivant & Santé, fiche « Les vaccins à ARN messager » | Le cartel indique **2020**, la plaque en bas de fiche dit « Première injection humaine : 14 mars **2031** ». | Deux dates pour un même souvenir : la mémoire du voyageur mélange passé et futur. |
| 2 | Pied de page, toutes les pages | « Musée ouvert le … **2046** » : l'année **recule d'un an toutes les 45 s**, jusqu'à 2026. | Le temps du musée s'efface pendant la visite. Il faut rester un moment pour le remarquer. |
| 3 | Accueil, plan du musée | Le texte annonce « **4 salles** » mais le plan en liste 5, dont une « Salle 0 : les réussites oubliées ». Son lien mène à une salle qui « n'existe pas (encore) ». | Une salle que le site lui-même a oubliée. |
| 4 | Salle Espace, fiche James Webb | Le texte décrit un miroir de **18 segments**, le schéma n'en dessine que **17** (il en manque un sur l'anneau extérieur). | Un fragment du souvenir a disparu de l'image. Il faut compter. |
| 5 | Salle Espace, fiche « Premiers pas humains sur Mars » (2039) | Plaque : « Photographie de l'atterrissage, crédit : archives **1969** ». | Anachronisme : un souvenir de la Lune s'est collé sur Mars. |
| 6 | Musée en 3D, salle Espace, « Le village lunaire » | La plaque gravée sur le mur 3D indique **2054**, le cartel affiché dessous dit **2045**. | La même œuvre n'a pas la même date selon qu'on la regarde en 3D ou en texte : il faut comparer les deux représentations. |

## Mécanisme d'enquête

- **Carnet d'enquête** : chaque cartel (en salle et en 3D) porte un bouton « Quelque chose cloche ? ». Il existe sur les 20 œuvres,
  il ne valide que les 6 failles réelles. Le retour dit seulement « consignée » ou « rien d'anormal, observe encore » : jamais où chercher.
  Le pied de page (« Cette date cloche ? ») et la salle introuvable (« Cette salle devrait-elle exister ? ») ont leur propre bouton.
- L'accueil affiche la progression (x sur 6) et la description des seules failles déjà trouvées. Mnémo félicite à chaque faille.
- La faille n° 6 n'est validée que depuis la 3D. Logique dans `site/src/lib/enquete.js`, couverte par les tests.

- Les incohérences sont dans le contenu, pas dans des pop-ups : il faut lire les cartels et les plaques.
- Elles sont réparties sur l'accueil, deux salles et le pied de page, pour récompenser une visite complète.
- La n° 2 n'apparaît qu'avec le temps, la n° 4 demande d'observer le schéma.
