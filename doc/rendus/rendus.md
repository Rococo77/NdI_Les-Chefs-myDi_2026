# Rendus sur la plateforme de la Nuit de l'Info

Site : https://ndi-2026-les-chefs-mydi.bytenorth.fr
Code : https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026

Formulaire : un texte, une adresse, un fichier (10 Mo au plus). Déposer d'abord le défi national.

## Défi national : le musée des réussites de l'Humanité

**Adresse** : https://ndi-2026-les-chefs-mydi.bytenorth.fr

**Texte** :

> Musée des réussites de l'Humanité (2006 → 2046), par Les Chefs myDi**.
> Une requête absurde à une IA projette le visiteur en 2046. Revenu en 2026, ses souvenirs du futur s'effacent : il parcourt
> le musée pour les raviver avant qu'ils disparaissent.
> Quatre salles (vivant, planète, numérique, espace), 32 œuvres gravées au trait : faits réels jusqu'en 2026, souvenirs du
> futur ensuite, qui pâlissent pendant la visite. Un musée en 3D où l'on se promène librement, avec une musique générée par
> salle, une collection filtrable, une visite guidée et un carnet d'enquête.
> Ouvert à toutes et tous : navigation complète au clavier, contrastes vérifiés (RGAA, 0 violation axe), animations coupées
> sur demande, la 3D a toujours son équivalent en texte. Sobre : aucune ressource externe ni traceur.
> Code source : https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026

## Bug dans la matrice

**Adresse** : https://ndi-2026-les-chefs-mydi.bytenorth.fr
**Fichier** : `bug-dans-la-matrice.pdf`

**Texte** :

> Huit incohérences cachées dans le musée : les « failles de mémoire » d'un voyageur revenu de 2046. Elles sont dans le
> contenu, l'interface et la 3D. Un carnet d'enquête permet de les signaler, Mnémo donne des indices sur où chercher.
> Document explicatif (à lire après l'évaluation) : section « Bug dans la matrice » du README, renvoyant à
> https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026/blob/main/doc/defis/bug-dans-la-matrice.md et PDF joint.

Restitution demandée en plus : le lien et le PDF par courriel à jgallet@cesi.fr.

## Faire revenir une mascotte d'antan

**Adresse** : https://ndi-2026-les-chefs-mydi.bytenorth.fr

**Texte** :

> Mnémo, robot conservateur du musée, en bas à droite de chaque page.
> Scénario de test et réglages : section « Défi CESI — Mascotte » du README,
> https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026#défi-cesi--mascotte
> Tâche : ouvrir une salle, puis « Aller au souvenir qui s'efface ». Erreur : recherche « zzz » dans la collection,
> puis « Effacer les filtres ». Inactivité : 30 s. Contrôle : Réduire, Me taire, curseur Muette ↔ Mode Clippy, mémorisé
> après rechargement.

## Ctrl+Alt+Lab

**Adresse** : https://ndi-2026-les-chefs-mydi.bytenorth.fr/labo

**Texte** :

> Gardien-Air est un boîtier de 5 cm aimanté au fond des vitrines du musée, un par salle : il mesure la température,
> l'humidité et la lumière qui abîment les œuvres, et envoie une trame radio toutes les 10 minutes (simulée toutes les 2 s,
> avec cycle jour/nuit, dérive, bruit et pics).
> Au-delà du seuil (24 °C, 60 % d'humidité, 200 lux), l'alerte se déclenche, les volets se ferment et la climatisation
> démarre, ce qui fait redescendre la mesure ; une hystérésis évite le clignotement, et si l'alerte dure une heure,
> l'astreinte est prévenue.
> Sur la page : la flotte des quatre boîtiers, le bouton « Simuler un dépassement » et quatre scénarios (visite de groupe,
> plein soleil, vitrine ouverte, panne de climatisation) ; les mêmes boîtiers veillent dans le musée en 3D.

## Cyber Escape Challenge

**Adresse** : https://ndi-2026-les-chefs-mydi.bytenorth.fr/salles/numerique#escape

**Texte** :

> Section « Cyber Escape Challenge » de la salle Numérique : un intrus a verrouillé la vitrine du Grand Patch.
> Cinq verrous, un par catégorie : forensique réseau, sécurité web, cryptographie, reverse engineering, pwn.
> Réponses vérifiées à la saisie, indices progressifs, cadenas en SVG qui s'ouvrent, et un rapport d'incident final.
> Documentation et solutions : https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026/blob/main/doc/defis/cyber-escape.md

## Data Detective

**Adresse** : https://ndi-2026-les-chefs-mydi.bytenorth.fr/visite
**Fichier** : `data-detective-captures.pdf`

**Texte** :

> Résultat contrôlé : « Places restantes » de la visite guidée de 15 h, sur /visite et sur l'accueil (12 au départ).
> Rejouer : « Vérifier ce chiffre », puis « Rejouer les contrôles », cocher « Simuler » pour comparer (doublon, annulation
> encore comptée, ligne sans billet : 14 places sûres, 15 au plus). Décider dans « Tes décisions », motif obligatoire,
> journal consultable.
> Code : https://github.com/Rococo77/NdI_Les-Chefs-myDi_2026 (site/src/views/VisiteView.vue, site/src/lib/detective.js).
> Trois captures légendées dans le PDF joint et dans doc/rendus/data-detective-captures.md.
