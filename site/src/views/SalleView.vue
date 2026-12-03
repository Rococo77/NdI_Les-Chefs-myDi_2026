<script setup>
import { computed, defineAsyncComponent, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SALLES, salleParId } from '../data/salles.js'
import MiroirWebb from '../components/MiroirWebb.vue'
import GravurePicto from '../components/GravurePicto.vue'
import { horsRaccourci } from '../composables/useRaccourcis.js'

// L'escape game n'est téléchargé que dans la salle qui l'expose.
const CyberEscape = defineAsyncComponent(() => import('../components/CyberEscape.vue'))

const route = useRoute()
const router = useRouter()
const salle = computed(() => salleParId(route.params.id))
const index = computed(() => SALLES.indexOf(salle.value))
const voisine = d => SALLES[(index.value + d + SALLES.length) % SALLES.length]

function clavier (e) {
  if (horsRaccourci(e)) return
  if (e.key === 'n') router.push(`/salles/${voisine(1).id}`)
  if (e.key === 'p') router.push(`/salles/${voisine(-1).id}`)
}
onMounted(() => addEventListener('keydown', clavier))
onBeforeUnmount(() => removeEventListener('keydown', clavier))
</script>

<template>
  <article v-if="salle">
    <p class="cartel">Salle {{ index + 1 }} sur {{ SALLES.length }}</p>
    <h1>{{ salle.nom }}</h1>
    <p class="lead">{{ salle.accroche }}</p>

    <div class="oeuvres">
      <section v-for="(o, i) in salle.oeuvres" :key="o.titre" class="oeuvre" :class="{ futur: o.futur }" :aria-labelledby="`oeuvre-${i}`">
        <div>
          <p class="annee">{{ o.annee }}</p>
          <p class="lieu">{{ o.lieu }}</p>
          <p v-if="o.futur" class="statut">Souvenir du futur</p>
        </div>
        <div>
          <h2 :id="`oeuvre-${i}`">{{ o.titre }}</h2>
          <p>{{ o.texte }}</p>
          <p v-if="o.plaque" class="plaque">{{ o.plaque }}</p>
        </div>
        <div class="vitrine-oeuvre">
          <MiroirWebb v-if="o.illu === 'webb'" />
          <GravurePicto v-else-if="o.picto" :nom="o.picto" />
        </div>
      </section>
    </div>

    <CyberEscape v-if="salle.id === 'numerique'" />

    <nav class="voisines" aria-label="Salles voisines">
      <RouterLink :to="`/salles/${voisine(-1).id}`" rel="prev">Salle précédente : {{ voisine(-1).nom }}</RouterLink>
      <RouterLink :to="`/salles/${voisine(1).id}`" rel="next">Salle suivante : {{ voisine(1).nom }}</RouterLink>
    </nav>
  </article>
</template>
