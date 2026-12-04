# Bug dans la matrice — document explicatif

> À consulter **après** l'évaluation, pour préserver l'effet de découverte.

## Le projet

Un musée en ligne des réussites de l'Humanité, rapporté d'un voyage en 2046. Fil narratif : **les souvenirs
du futur s'effacent**. Les incohérences sont des « bugs de mémoire » : la réalité du musée se dérègle par endroits.

## Nombre d'incohérences : 8

| # | Où | Incohérence | Intention |
|---|---|---|---|
| 1 | Salle Vivant & Santé, fiche « Les vaccins à ARN messager » | Le cartel indique **2020**, la plaque en bas de fiche dit « Première injection humaine : 14 mars **2031** ». | Deux dates pour un même souvenir : la mémoire du voyageur mélange passé et futur. |
| 2 | Pied de page, toutes les pages | « Musée ouvert le … **2046** » : l'année **recule d'un an toutes les 45 s**, jusqu'à 2026. | Le temps du musée s'efface pendant la visite. Il faut rester un moment pour le remarquer. |
| 3 | Accueil, plan du musée | Le texte annonce « **4 salles** » mais le plan en liste 5, dont une « Salle 0 : les réussites oubliées ». Son lien mène à une salle qui « n'existe pas (encore) ». | Une salle que le site lui-même a oubliée. |
| 4 | Salle Espace, fiche James Webb | Le texte décrit un miroir de **18 segments**, le schéma n'en dessine que **17** (il en manque un sur l'anneau extérieur). | Un fragment du souvenir a disparu de l'image. Il faut compter. |
| 5 | Salle Espace, fiche « Premiers pas humains sur Mars » (2039) | Plaque : « Photographie de l'atterrissage, crédit : archives **1969** ». | Anachronisme : un souvenir de la Lune s'est collé sur Mars. |
| 6 | Musée en 3D, salle Espace, « Le village lunaire » | La plaque gravée sur le mur 3D indique **2054**, le cartel affiché dessous dit **2045**. | La même œuvre n'a pas la même date selon qu'on la regarde en 3D ou en texte : il faut comparer les deux représentations. |
| 7 | Musée en 3D, salle Numérique & Société, « Le smartphone tactile grand public » | La plaque indique d'abord **2007**, comme le cartel. Chaque fois que le tableau sort du champ de vision puis y revient, elle bascule entre **2007** et **2077**. | La réalité ne tient que tant qu'on la regarde : un souvenir instable, qu'on ne surprend qu'en se promenant librement et en revenant sur ses pas. |
| 8 | Collection complète, sans filtre | Le texte et le compteur annoncent **32 œuvres**, la liste en affiche **33**. La dernière carte est « 2046, Le musée des réussites de l'Humanité, ici, maintenant » : le musée s'expose lui-même. | Le musée se souvient de lui-même avant d'exister : un souvenir du futur en train de se former, que les compteurs ignorent. Elle disparaît dès qu'on filtre sur les œuvres réalisées. |

## Mécanisme d'enquête

- **Carnet d'enquête** : chaque cartel (en salle et en 3D) porte un bouton « Quelque chose cloche ? ». Il existe sur les 32 œuvres,
  il ne valide que les 8 failles réelles. Le retour dit seulement « consignée » ou « rien d'anormal, observe encore » : jamais où chercher.
  Le pied de page (« Cette date cloche ? ») et la salle introuvable (« Cette salle devrait-elle exister ? ») ont leur propre bouton.
- L'accueil affiche la progression (x sur 8) et la description des seules failles déjà trouvées. Mnémo félicite à chaque faille.
- **Indices progressifs** : sur l'accueil, « Demander un indice à Mnémo » donne un indice pour la prochaine faille non trouvée,
  de la plus simple à la plus cachée. L'indice dit où regarder (« Salle Espace : un crédit photo semble venir d'une autre
  époque »), jamais ce qui cloche. Le nombre d'indices demandés reste affiché, pour qui veut jouer sans aide.
- **Restauration** : une faille consignée se répare là où elle apparaissait, avec une pastille « restaurée ».
  La plaque ARN reprend la vraie date (16 mars 2020, Seattle), le crédit de la photo martienne redevient
  plausible, le 18e segment du miroir de Webb réapparaît en bleu mémoire, l'horloge du pied de page cesse de reculer,
  le plan compte 5 salles et la salle 0 s'ouvre, les plaques 3D reprennent leur date et ne bougent plus, et la collection
  compte enfin 33 œuvres. Le visiteur voit l'effet de son enquête sur le musée lui-même.
- **Fragments** : chaque faille rend un mot. Les huit, dans l'ordre, forment la leçon du voyage :
  « Une mémoire vérifiée est une mémoire qui dure. » Les mots manquants restent en pointillés dans le carnet ;
  la phrase complète ouvre un court épilogue.
- Les failles n° 6 et 7 ne sont validées que depuis la 3D. Logique dans `site/src/lib/enquete.js`, couverte par les tests.

- Les incohérences sont dans le contenu, pas dans des pop-ups : il faut lire les cartels et les plaques.
- Elles sont réparties sur l'accueil, deux salles, la collection, le musée 3D et le pied de page, pour récompenser une visite complète.
- Plusieurs sens sont sollicités : lire (1, 5), compter (3, 4, 8), attendre (2), comparer deux représentations (6), se déplacer et revenir sur ses pas (7).
