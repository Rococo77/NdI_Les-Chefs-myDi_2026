# Ctrl+Alt+Lab — Gardien-Air

Page `/labo` (`site/src/views/LaboView.vue`, simulation dans `site/src/lib/sim.js`).

## Identité

- **Nom** : Gardien-Air.
- **Mesure** : température, humidité relative, éclairement dans une vitrine.
- **Installation** : boîtier de 5 cm aimanté au fond de chaque vitrine.
- **Utilité** : chaleur, humidité et lumière abîment les objets exposés. Un musée doit les surveiller en continu.

## Simulation crédible

Valeur = base + cycle jour/nuit (sinus sur 24 h) + dérive lente bornée (marche aléatoire rappelée vers 0) + bruit de mesure + pic éventuel
qui décroît de 15 % par pas. 1 mesure toutes les 2 s, soit 10 min simulées. Les tests vérifient : jamais de dépassement sans pic,
pas de saut brutal, retour à la normale après un pic.

## Affichage en direct

Trois cartes avec la valeur courante, le seuil et une courbe des 40 dernières mesures (ligne de seuil en pointillés).

## Réaction au seuil

- Carte encadrée et mention « dépassé ».
- Bandeau d'état : « climatisation et volets activés automatiquement » (action automatique tant que le seuil est dépassé).
- Journal des 5 dernières alertes, message de Mnémo.

## Bouton « Simuler un dépassement »

Injecte un pic d'humidité qui franchit le seuil à la mesure suivante (immédiate).

| Mesure | Base | Seuil |
|---|---|---|
| Température | 19,5 °C | 24 °C |
| Humidité relative | 50 % | 60 % |
| Éclairement | 120 lux | 200 lux |
