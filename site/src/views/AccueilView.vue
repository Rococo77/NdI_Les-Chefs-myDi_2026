<script setup>
import { SALLES } from '../data/salles.js'
import GravurePicto from '../components/GravurePicto.vue'
import { CAPACITE, RESERVATIONS } from '../data/visite.js'
import { placesAffichees } from '../lib/detective.js'

const places = placesAffichees(CAPACITE, RESERVATIONS)
const FRISE = [
  { an: 2006, quoi: 'Le point de départ' },
  { an: 2016, quoi: 'Archives vérifiées' },
  { an: 2026, quoi: 'Aujourd’hui', maintenant: true },
  { an: 2036, quoi: 'Souvenirs rapportés', futur: true },
  { an: 2046, quoi: 'Ce que nous avons vu', futur: true }
]
</script>

<template>
  <h1>Ce que l’Humanité a réussi, de 2006 à 2046</h1>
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

  <h2>Plan du musée</h2>
  <ul class="plan">
    <li>
      <GravurePicto nom="oubliees" />
      <RouterLink to="/salles/oubliees">Salle 0 : les réussites oubliées</RouterLink>
      <p>Ce qui aurait dû marcher, et dont personne ne se souvient.</p>
    </li>
    <li v-for="s in SALLES" :key="s.id">
      <GravurePicto :nom="s.embleme" />
      <RouterLink :to="`/salles/${s.id}`">{{ s.nom }}</RouterLink>
      <p>{{ s.accroche }}</p>
      <p class="compte">{{ s.oeuvres.length }} œuvres</p>
    </li>
  </ul>

  <h2>Aujourd’hui au musée</h2>
  <ul class="encarts">
    <li class="encart">
      <h3>Visite guidée de 15 h</h3>
      <p><span class="chiffre">{{ places }}</span> places restantes</p>
      <RouterLink to="/visite">Réserver ou vérifier ce chiffre</RouterLink>
    </li>
    <li class="encart">
      <h3>Laboratoire de conservation</h3>
      <p>Un capteur surveille en direct l’air des vitrines.</p>
      <RouterLink to="/labo">Voir les mesures</RouterLink>
    </li>
    <li class="encart">
      <h3>La vitrine verrouillée</h3>
      <p>Trois énigmes de cybersécurité pour ouvrir la vitrine du Grand Patch.</p>
      <RouterLink to="/salles/numerique#escape">Tenter d’ouvrir la vitrine</RouterLink>
    </li>
  </ul>
</template>
