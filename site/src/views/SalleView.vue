<script setup>
import { computed, defineAsyncComponent, nextTick, onMounted, onBeforeUnmount, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SALLES, OEUVRES, salleParId } from '../data/salles.js'
import { useCarnet } from '../composables/useCarnet.js'
import { signaler } from '../composables/useMascotte.js'
import MiroirWebb from '../components/MiroirWebb.vue'
import GravurePicto from '../components/GravurePicto.vue'
import TexteDecode from '../components/TexteDecode.vue'
import SignalAnomalie from '../components/SignalAnomalie.vue'
import { useEnquete } from '../composables/useEnquete.js'
import { plaqueDe } from '../lib/enquete.js'
import { horsRaccourci } from '../composables/useRaccourcis.js'

// L'escape game n'est téléchargé que dans la salle qui l'expose.
const CyberEscape = defineAsyncComponent(() => import('../components/CyberEscape.vue'))

const route = useRoute()
const router = useRouter()
const salle = computed(() => salleParId(route.params.id))
const index = computed(() => SALLES.indexOf(salle.value))
const oeuvres = computed(() => OEUVRES.filter(o => o.salle === salle.value))

const carnet = useCarnet()
const { trouvees } = useEnquete()
// Un souvenir du futur reste effacé tant que le visiteur ne l'a pas ravivé. Ravivé = sauvé dans le carnet.
const ravives = reactive(new Set())
const lisible = o => !o.futur || carnet.estSauve(o.id)
async function raviver (o) {
  ravives.add(o.id)
  if (!carnet.estSauve(o.id)) carnet.basculer(o.id)
  const n = carnet.nombre.value
  signaler('souvenir', n === carnet.total
    ? `Les ${n} souvenirs sont revenus. Une lettre de 2046 t’attend sur l’accueil.`
    : `Souvenir ravivé : ${n} sur ${carnet.total}. Les autres s’effacent encore.`, 2)
  // Le bouton disparaît : le focus va au texte retrouvé.
  await nextTick()
  document.getElementById(`texte-${o.id}`)?.focus({ preventScroll: true })
}
const voisine = d => SALLES[(index.value + d + SALLES.length) % SALLES.length]

function clavier (e) {
  if (horsRaccourci(e)) return
  if (e.key === 'n') router.push(`/salles/${voisine(1).id}`)
  if (e.key === 'p') router.push(`/salles/${voisine(-1).id}`)
}
// Mnémo accueille la salle avec un geste utile : aller au souvenir qui s'efface, ou passer à la salle suivante.
watch(salle, s => {
  if (!s) return
  const efface = oeuvres.value.find(o => !lisible(o))
  if (efface) {
    signaler('guide', `${s.nom}. Un souvenir s’efface ici : « ${efface.titre} ». Les touches « n » et « p » changent de salle.`, 2, {
      libelle: 'Aller au souvenir qui s’efface',
      faire: () => {
        const bloc = document.getElementById(efface.id)
        bloc?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
        bloc?.querySelector('.raviver')?.focus({ preventScroll: true })
      }
    })
  } else {
    signaler('guide', `${s.nom}. Tous ses souvenirs sont sauvés. La touche « n » passe à la salle suivante.`, 2, {
      libelle: `Aller à la ${voisine(1).nom}`, faire: () => router.push(`/salles/${voisine(1).id}`)
    })
  }
}, { immediate: true })
onMounted(() => addEventListener('keydown', clavier))
onBeforeUnmount(() => removeEventListener('keydown', clavier))
</script>

<template>
  <article v-if="salle">
    <p class="cartel">Salle {{ index + 1 }} sur {{ SALLES.length }}</p>
    <h1>{{ salle.nom }}</h1>
    <p class="lead">{{ salle.accroche }}</p>

    <div class="oeuvres">
      <section
        v-for="o in oeuvres" :id="o.id" :key="o.id" class="oeuvre"
        :class="{ futur: o.futur, efface: !lisible(o) }" :aria-labelledby="`titre-${o.id}`"
      >
        <div class="medaillon" :class="{ futur: o.futur }">
          <MiroirWebb v-if="o.illu === 'webb'" />
          <GravurePicto v-else-if="o.picto" :nom="o.picto" />
        </div>
        <div class="cartel-oeuvre">
          <p class="meta"><span class="annee">{{ o.annee }}</span> <span class="lieu">{{ o.lieu }}</span></p>
          <h2 :id="`titre-${o.id}`">{{ o.titre }}</h2>
          <template v-if="lisible(o)">
            <TexteDecode :id="`texte-${o.id}`" :texte="o.texte" :anime="ravives.has(o.id)" />
            <p v-if="plaqueDe(o, trouvees)" class="plaque">
              {{ plaqueDe(o, trouvees).texte }} <span v-if="plaqueDe(o, trouvees).restauree" class="restaure">restaurée</span>
            </p>
            <p v-if="o.futur" class="statut">Souvenir du futur, ravivé et sauvé dans ton carnet</p>
            <SignalAnomalie :cible="o.id" />
          </template>
          <div v-else class="brume">
            <div class="brouillard" aria-hidden="true"><span /><span /><span /></div>
            <p class="statut">Souvenir du futur. Il s’efface…</p>
            <button type="button" class="raviver" @click="raviver(o)">Raviver ce souvenir</button>
          </div>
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
