<script setup>
import { SALLES, OEUVRES } from '../data/salles.js'
import { oeuvreDuJour } from '../lib/collection.js'
import { useCarnet } from '../composables/useCarnet.js'
import GravurePicto from '../components/GravurePicto.vue'
import MiroirWebb from '../components/MiroirWebb.vue'
import { CAPACITE, RESERVATIONS } from '../data/visite.js'
import { placesAffichees } from '../lib/detective.js'

const places = placesAffichees(CAPACITE, RESERVATIONS)
const duJour = oeuvreDuJour(OEUVRES, new Date())
const carnet = useCarnet()
const FRISE = [
  { an: 2006, quoi: 'Le point de départ' },
  { an: 2016, quoi: 'Archives vérifiées' },
  { an: 2026, quoi: 'Aujourd’hui', maintenant: true },
  { an: 2036, quoi: 'Souvenirs rapportés', futur: true },
  { an: 2046, quoi: 'Ce que nous avons vu', futur: true }
]
</script>

<template>
  <div class="bento bento-une">
    <section class="tuile tuile-hero" aria-labelledby="titre-accueil">
      <h1 id="titre-accueil">Ce que l’Humanité a réussi, de 2006 à 2046</h1>
      <p class="lead">
        Nous revenons de 2046. Nous en avons rapporté des souvenirs d’inventions, de découvertes et d’aventures humaines,
        et ils s’effacent déjà. Les voici, exposés dans {{ SALLES.length }} salles ouvertes à toutes et à tous.
      </p>
      <ol class="frise" aria-label="Période couverte par le musée">
        <li v-for="p in FRISE" :key="p.an" :class="{ maintenant: p.maintenant, futur: p.futur }" :aria-current="p.maintenant ? 'date' : undefined">
          <span class="an">{{ p.an }}</span>
          <span class="quoi">{{ p.quoi }}</span>
        </li>
      </ol>
    </section>

    <section class="tuile tuile-carnet" aria-labelledby="titre-carnet">
      <h2 id="titre-carnet">Votre carnet de souvenirs</h2>
      <p class="jauge-texte"><span class="chiffre">{{ carnet.nombre.value }}</span> / {{ carnet.total }} {{ carnet.nombre.value > 1 ? 'souvenirs du futur sauvés' : 'souvenir du futur sauvé' }}</p>
      <div class="jauge" aria-hidden="true"><span :style="{ width: `${100 * carnet.nombre.value / carnet.total}%` }" /></div>
      <RouterLink to="/collection?periode=futur">{{ carnet.nombre.value === carnet.total ? 'Revoir les souvenirs sauvés' : 'Sauver ceux qui s’effacent' }}</RouterLink>
    </section>

    <section class="tuile tuile-jour" :class="{ futur: duJour.futur }" aria-labelledby="titre-jour">
      <h2 id="titre-jour">Exposition éphémère du jour</h2>
      <div class="jour">
        <div class="vitrine-oeuvre"><GravurePicto v-if="duJour.picto" :nom="duJour.picto" /><MiroirWebb v-else /></div>
        <p><span class="annee">{{ duJour.annee }}</span>{{ duJour.titre }}</p>
      </div>
      <RouterLink :to="`/salles/${duJour.salle.id}#${duJour.id}`">Voir l’œuvre dans sa salle</RouterLink>
    </section>
  </div>

  <h2>Plan du musée</h2>
  <ul class="bento plan">
    <li v-for="(s, i) in SALLES" :key="s.id" class="tuile">
      <GravurePicto :nom="s.embleme" />
      <RouterLink :to="`/salles/${s.id}`">{{ s.nom }}</RouterLink>
      <p>{{ s.accroche }}</p>
      <p class="compte">{{ s.oeuvres.length }} œuvres</p>
      <div v-if="i === 0" class="apercu" aria-hidden="true">
        <GravurePicto v-for="o in s.oeuvres" :key="o.picto" :nom="o.picto" :class="{ futur: o.futur }" />
      </div>
    </li>
    <li class="tuile tuile-oubliee">
      <GravurePicto nom="oubliees" />
      <RouterLink to="/salles/oubliees">Salle 0 : les réussites oubliées</RouterLink>
      <p>Ce qui aurait dû marcher, et dont personne ne se souvient.</p>
    </li>
  </ul>

  <h2>Aujourd’hui au musée</h2>
  <ul class="bento encarts">
    <li class="encart tuile">
      <h3>Visite guidée de 15 h</h3>
      <p><span class="chiffre">{{ places }}</span> places restantes</p>
      <RouterLink to="/visite">Réserver ou vérifier ce chiffre</RouterLink>
    </li>
    <li class="encart tuile">
      <h3>Laboratoire de conservation</h3>
      <p>Un capteur surveille en direct l’air des vitrines.</p>
      <RouterLink to="/labo">Voir les mesures</RouterLink>
    </li>
    <li class="encart tuile">
      <h3>La vitrine verrouillée</h3>
      <p>Trois énigmes de cybersécurité pour ouvrir la vitrine du Grand Patch.</p>
      <RouterLink to="/salles/numerique#escape">Tenter d’ouvrir la vitrine</RouterLink>
    </li>
  </ul>
</template>
