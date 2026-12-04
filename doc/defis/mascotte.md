# Faire revenir une mascotte d'antan — Mnémo

Mnémo est un petit robot conservateur (SVG original), présent sur toutes les pages (`site/src/components/MascotteMnemo.vue`).
Son visage change avec ce qu'il dit : calme, joyeux (réussite), inquiet (alerte, erreur), pensif (aide, indice), endormi
quand on le fait taire. L'antenne prend la couleur de l'humeur ; le texte reste toujours la référence.

## Socle demandé

| Exigence | Réponse |
|---|---|
| Intégration originale | Personnage propre au musée, ton de conservateur, lié au récit des souvenirs du futur. |
| Réactivité au contexte (≥ 3) | 1. Arrivée sur chaque page (message adapté). 2. Erreur répétée dans l'escape game (indice). 3. Réussite d'une énigme et ouverture de la vitrine. 4. Alerte du capteur de conservation. 5. Anomalie détectée par le contrôle des places. 6. Inactivité prolongée. 7. Faille de mémoire consignée (carnet d'enquête). 8. Alerte Gardien-Air dans une salle 3D. 9. Réussite exposée dans l'atrium. |
| Aide réellement utile | **Gestes en un clic dans la bulle** : « Aller au souvenir qui s'efface » (salle), « Me guider vers un souvenir qui s'efface » (3D), « Effacer les filtres » après une recherche vide (collection), « Y retourner » pour reprendre la visite là où on l'avait laissée. **Questions libres** répondues par un modèle de langage qui connaît le catalogue. Raccourcis clavier (`?` aide, `m` réduire, `n`/`p` salle suivante/précédente). Indice de l'escape game après deux erreurs. Explication des alertes du capteur. |
| Contrôle laissé à l'utilisateur | Boutons Réduire, Me taire, curseur de bavardage (Muette, Discrète, Normale, Mode Clippy), choix mémorisé dans `localStorage`. |
| Bonus « mode Clippy » | Niveau 3 : relances toutes les 20 s (contre 60 s en normal, aucune en discrète), avec des répliques volontairement envahissantes (« Il semblerait que tu lises un cartel. Veux-tu que je le lise à ta place ? »). |
| Accessibilité | Boutons natifs, `aria-expanded`/`aria-controls`, bulle en `aria-live="polite"`, Échap ferme, aucun son, animations (saut, tremblement, clignement, « z ») coupées si `prefers-reduced-motion`. Les messages manqués restent lisibles dans « Messages précédents ». |

## Choix

- Niveaux de priorité : 1 = utile (aide, erreur, alerte), 2 = contexte, 3 = bavardage. Le curseur filtre par priorité.
- **Réactions scriptées, questions par IA.** Les réactions au contexte restent écrites à la main : instantanées,
  sans réseau, prévisibles. Le modèle de langage ne sert qu'aux questions libres que le visiteur choisit de poser.
- **IA côté serveur** : `api/mnemo.mjs` (fonction Vercel) relaie la question à OpenRouter avec la clé
  `OPENROUTER_API_KEY`, jamais exposée au navigateur. Le prompt contient le catalogue réel du musée (pour ne rien inventer)
  et interdit de révéler les failles de mémoire ou les solutions des énigmes ; les failles ne sont pas dans le prompt.
  Question limitée à 300 caractères, réponse à 220 jetons, 8 questions par minute et par adresse, aucune conservation.
  Toujours gratuit : `google/gemma-4-31b-it:free`, puis `openrouter/free` en secours. `OPENROUTER_MODEL` n’accepte qu’un identifiant en `:free`.
- **Sans clé ou hors ligne** (conteneur local), Mnémo le dit et renvoie vers l'aide et le carnet : rien ne casse.
- La bulle signale que la réponse vient d'une IA et peut se tromper ; les mentions légales décrivent l'envoi.
