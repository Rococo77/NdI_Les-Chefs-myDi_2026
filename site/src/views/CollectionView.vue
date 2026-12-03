<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SALLES, OEUVRES } from '../data/salles.js'
import { filtrer } from '../lib/collection.js'
import { useCarnet } from '../composables/useCarnet.js'
import GravurePicto from '../components/GravurePicto.vue'
import MiroirWebb from '../components/MiroirWebb.vue'

const PERIODES = [
  { valeur: '', label: 'Toutes' },
  { valeur: 'passe', label: 'Réalisées (2006 – 2026)' },
  { valeur: 'futur', label: 'Souvenirs du futur' }
]

// Les filtres vivent dans l'adresse : une recherche se partage et survit au retour arrière.
const route = useRoute()
const router = useRouter()
const texte = ref(String(route.query.q ?? ''))
const salle = ref(String(route.query.salle ?? ''))
const periode = ref(String(route.query.periode ?? ''))
watch([texte, salle, periode], ([q, s, p]) => {
  router.replace({ query: Object.fromEntries(Object.entries({ q, salle: s, periode: p }).filter(([, v]) => v)) })
})

const resultats = computed(() => filtrer(OEUVRES, { texte: texte.value, salle: salle.value, periode: periode.value }))
const { estSauve } = useCarnet()

function effacer () {
  texte.value = salle.value = periode.value = ''
}
</script>

<template>
  <h1>Collection complète</h1>
  <p class="lead">Les {{ OEUVRES.length }} œuvres du musée, de 2006 à 2046. Cherchez par mot, par salle ou par période.</p>

  <form class="filtres" role="search" aria-label="Filtrer la collection" @submit.prevent>
    <div>
      <label for="recherche">Rechercher un mot ou une année</label>
      <input id="recherche" v-model="texte" type="search" autocomplete="off" spellcheck="false">
    </div>
    <div>
      <label for="salle">Salle</label>
      <select id="salle" v-model="salle">
        <option value="">Toutes les salles</option>
        <option v-for="s in SALLES" :key="s.id" :value="s.id">{{ s.nom }}</option>
      </select>
    </div>
    <fieldset>
      <legend>Période</legend>
      <label v-for="p in PERIODES" :key="p.valeur" class="case">
        <input v-model="periode" type="radio" name="periode" :value="p.valeur">
        {{ p.label }}
      </label>
    </fieldset>
  </form>

  <p class="resultat" role="status">
    {{ resultats.length }} {{ resultats.length > 1 ? 'œuvres' : 'œuvre' }} sur {{ OEUVRES.length }}
  </p>

  <ul v-if="resultats.length" class="catalogue">
    <li v-for="o in resultats" :key="o.id" :class="{ futur: o.futur }">
      <div class="vitrine-oeuvre">
        <MiroirWebb v-if="o.illu === 'webb'" />
        <GravurePicto v-else :nom="o.picto" />
      </div>
      <div>
        <p class="annee">{{ o.annee }}</p>
        <h2><RouterLink :to="`/salles/${o.salle.id}#${o.id}`">{{ o.titre }}</RouterLink></h2>
        <p class="lieu">{{ o.lieu }}, {{ o.salle.nom }}</p>
        <p v-if="o.futur" class="statut">Souvenir du futur{{ estSauve(o.id) ? ', sauvé dans votre carnet' : ', pas encore sauvé' }}</p>
      </div>
    </li>
  </ul>
  <div v-else class="panneau">
    <p>Aucune œuvre ne correspond à ces filtres. Essayez un autre mot, ou toutes les salles.</p>
    <button type="button" class="secondary" @click="effacer">Effacer les filtres</button>
  </div>
</template>
