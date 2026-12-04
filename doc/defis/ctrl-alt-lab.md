# Ctrl+Alt+Lab — Gardien-Air

Page `/labo` (`site/src/views/LaboView.vue`). Simulation des mesures dans `site/src/lib/sim.js`, boîtier complet (régulation,
radio, batterie, trame, export) dans `site/src/lib/gardien.js`, partagé par le laboratoire et les salles 3D.

## Identité

- **Nom** : Gardien-Air.
- **Mesure** : température, humidité relative, éclairement dans une vitrine.
- **Installation** : boîtier de 5 cm imprimé en 3D, aimanté au fond de chaque vitrine (un par salle : `GA-0107` à `GA-0407`, vitrine 7 ; le labo ouvre sur `GA-0307`, salle Numérique).
- **Fabrication** : boîtier imprimé en 3D, capteur température-humidité, capteur de lumière, microcontrôleur basse consommation,
  module LoRa, pile lithium (une vingtaine d'euros de composants). Le boîtier est dessiné sur la page, avec son écran et son voyant.
- **Réseau** : une trame LoRaWAN toutes les 10 min, sur pile (simulée : une trame toutes les 2 s).
- **Utilité** : chaleur, humidité et lumière abîment les objets exposés. Un musée doit les surveiller en continu.

## Simulation crédible

Valeur = base + cycle jour/nuit (sinus sur 24 h) + dérive lente bornée (marche aléatoire rappelée vers 0) + bruit de mesure + pic éventuel
qui décroît de 15 % par pas. 1 mesure toutes les 2 s, soit 10 min simulées.

**Boucle fermée** : quand la régulation agit (volets fermés, climatisation), le pic décroît de 30 % par pas et la dérive est
rappelée plus fort. L'action automatique a donc un effet mesurable sur les données, comme sur un vrai système.

Le boîtier simule aussi sa radio (RSSI bruité autour de −68 dBm) et sa batterie (chaque trame coûte un peu, davantage quand
les volets bougent).

Les tests (`site/tests/logic.test.js`) vérifient : jamais de dépassement sans pic, pas de saut brutal, retour à la normale
après un pic, retour **plus rapide** avec la régulation, hystérésis, trame et export CSV.

## Affichage en direct

- Les mesures en direct viennent en haut de la page, juste sous le bouton « Simuler un dépassement » ; la fiche d'identité suit.
  Les courbes sont pleines dès l'arrivée (les 40 dernières trames sont recalculées) et le bandeau d'état indique toujours
  la position des volets et de la climatisation. Aucune mesure n'est calculée quand l'onglet est caché (éco-conception).
- Trois cartes avec la valeur courante, un badge texte (Normal, Vigilance, Alerte : l'information ne passe pas que par la couleur),
  et une courbe des 40 dernières mesures avec la ligne de vigilance et la ligne de seuil.
- **Dernière trame reçue** : sujet MQTT `musee/salle-3/vitrine-07/gardien-air`, numéro de trame, batterie, signal, et la charge
  utile JSON décodée, mise à jour à chaque mesure.
- **Tableau des 10 dernières mesures** (alternative accessible aux courbes) et **export CSV** de l'historique (séparateur `;`,
  virgule décimale : s'ouvre tel quel dans un tableur français).

## Flotte de boîtiers

En haut de `/labo`, les quatre boîtiers du musée (un par salle) mesurent en même temps, chacun avec son décalage. Chaque carte
montre la salle, l'identifiant, l'état (texte et voyant) et les trois mesures ; un clic ouvre le détail de ce boîtier (dessin,
sujet MQTT propre à la salle, jauges, courbes, trame, tableau, export). Ce sont les mêmes boîtiers que dans le musée 3D (`flotte()`
dans `gardien.js`, partagée).

## Scénarios réalistes

À côté de « Simuler un dépassement », quatre scénarios combinent plusieurs mesures :

| Scénario | Effet simulé |
|---|---|
| Visite de groupe | humidité au-delà du seuil, température qui monte |
| Plein soleil | lumière au-delà du seuil, température qui monte |
| Vitrine ouverte | humidité, température et lumière montent ensemble |
| Panne de climatisation | la régulation n'agit plus et la vitrine continue de se dégrader pendant 2 h simulées |

**Escalade** : si une alerte dure 6 trames d'affilée (1 h simulée), le boîtier prévient l'astreinte (journal, Mnémo, bandeau).
La régulation règle seule une visite de groupe ; seule la panne mène à l'escalade (vérifié par les tests).

## Réaction au seuil

- Trois niveaux : **vigilance** avant le seuil (carte et bandeau couleur laiton), puis **alerte** au-delà (carte et bandeau rouges).
- **Hystérésis** : une alerte ne retombe que sous « seuil − marge » (0,5 °C, 3 %, 15 lux), comme un thermostat. Pas de clignotement
  quand la mesure oscille autour du seuil.
- **Action automatique** : volets fermés et climatisation tant qu'une mesure est en alerte, et elles accélèrent le retour à la normale.
- Journal horodaté (heure simulée) des entrées en alerte **et** des retours à la normale (« volets rouverts »), message de Mnémo.

## Dans le musée en 3D

Chaque salle du musée 3D a son boîtier Gardien-Air, accroché près de l'entrée :
- le boîtier a le même dessin que sur `/labo` : coque carrée à coins arrondis, écran clair avec l'identifiant, l'état et les trois
  mesures en direct (même simulation, décalée d'une salle à l'autre), voyant entre deux grilles d'aération ;
- le voyant est vert, laiton en vigilance, rouge et clignotant en alerte (pas de clignotement en mouvement réduit, et une image
  toutes les 0,6 s seulement pendant l'alerte) ; l'écran affiche aussi « PANNE CLIM » et « ASTREINTE » ;
- en cas de dépassement, l'action automatique se voit dans la salle : lumière baissée et refroidie (volets fermés, climatisation) ;
- le cartel de la salle reprend les mesures, l'alerte, un bouton « Simuler un dépassement » et un bouton de pause (RGAA 13.8).

## Bouton « Simuler un dépassement »

Une liste permet de choisir la mesure (humidité par défaut). Le bouton injecte un pic qui franchit le seuil à la mesure suivante,
déclenchée immédiatement.

| Mesure | Base | Vigilance | Seuil | Hystérésis |
|---|---|---|---|---|
| Température | 19,5 °C | 23 °C | 24 °C | 0,5 °C |
| Humidité relative | 50 % | 57 % | 60 % | 3 % |
| Éclairement | 120 lux | 180 lux | 200 lux | 15 lux |

## Correspondance avec le barème

| Critère (sur 20) | Où le voir |
|---|---|
| Pertinence de l'objet (5) | Fiche d'identité et fabrication ; flotte d'un boîtier par salle, sur `/labo` et dans le musée 3D ; scénarios tirés de la vie d'un musée |
| Crédibilité de la simulation (4) | Cycle jour/nuit, dérive, bruit, pics, boucle fermée avec la régulation, radio et batterie |
| Affichage en direct, lisibilité (4) | Valeurs, badges, courbes avec vigilance et seuil, trame JSON, tableau |
| Réaction au dépassement (4) | Vigilance, alerte avec hystérésis, volets et climatisation, escalade vers l'astreinte, journal, Mnémo, voyant, lumière de la salle 3D |
| Originalité, interaction, finition (3) | Flotte cliquable, boîtier dessiné, quatre scénarios, choix de la mesure, pause, export CSV, boîtiers visibles dans la 3D |
