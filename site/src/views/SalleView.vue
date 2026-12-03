<script setup>
import { computed, defineAsyncComponent, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SALLES, OEUVRES, salleParId } from '../data/salles.js'
import { useCarnet } from '../composables/useCarnet.js'
import { signaler } from '../composables/useMascotte.js'
import MiroirWebb from '../components/MiroirWebb.vue'
import GravurePicto from '../components/GravurePicto.vue'
import { horsRaccourci } from '../composables/useRaccourcis.js'

// L'escape game n'est téléchargé que dans la salle qui l'expose.
const CyberEscape = defineAsyncComponent(() => import('../components/CyberEscape.vue'))

const route = useRoute()
const router = useRouter()
const salle = computed(() => salleParId(route.params.id))
const index = computed(() => SALLES.indexOf(salle.value))
const oeuvres = computed(() => OEUVRES.filter(o => o.salle === salle.value))

const carnet = useCarnet()
function sauver (o) {
  carnet.basculer(o.id)
  if (!carnet.estSauve(o.id)) return
  const n = carnet.nombre.value
  signaler('souvenir', n === carnet.total
    ? `Les ${n} souvenirs du futur sont à l’abri. Merci, ils ne s’effaceront plus.`
    : `Souvenir sauvé : ${n} sur ${carnet.total}. Les autres s’effacent encore.`, 2)
}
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
      <section v-for="o in oeuvres" :id="o.id" :key="o.id" class="oeuvre" :class="{ futur: o.futur, sauve: o.futur && carnet.estSauve(o.id) }" :aria-labelledby="`titre-${o.id}`">
        <div>
          <p class="annee">{{ o.annee }}</p>
          <p class="lieu">{{ o.lieu }}</p>
          <p v-if="o.futur" class="statut">Souvenir du futur</p>
        </div>
        <div>
          <h2 :id="`titre-${o.id}`">{{ o.titre }}</h2>
          <p>{{ o.texte }}</p>
          <p v-if="o.plaque" class="plaque">{{ o.plaque }}</p>
          <button v-if="o.futur" type="button" class="secondary sauver" :aria-pressed="carnet.estSauve(o.id)" @click="sauver(o)">
            Sauver ce souvenir
          </button>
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
