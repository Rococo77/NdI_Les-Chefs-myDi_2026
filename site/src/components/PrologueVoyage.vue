<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { VISIONS } from '../data/recit.js'
import { usePrologue } from '../composables/usePrologue.js'
import { signaler } from '../composables/useMascotte.js'
import GravurePicto from './GravurePicto.vue'

// Prologue jouable : la requête à l'IA, le saut vers 2046, trois visions, le retour en 2026.
// <dialog> natif : focus piégé, arrière-plan inerte, Échap = passer. Mouvement réduit : aucune animation.
const { vu, ouvert } = usePrologue()
const router = useRouter()
const boite = ref(null)
const titre = ref(null)
const etape = ref('invite')
const requete = ref('')
const annee = ref(2026)
const vision = ref(0)
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches

// Monté seulement quand le voyage commence (chargé à la demande, hors du premier téléchargement).
onMounted(() => boite.value?.showModal())

async function aller (e) {
  etape.value = e
  await nextTick()
  titre.value?.focus()
}

function defiler (de, a, duree, fin) {
  if (calme) { annee.value = a; fin(); return }
  const t0 = performance.now()
  const pas = t => {
    const k = Math.min(1, (t - t0) / duree)
    annee.value = Math.round(de + (a - de) * (1 - (1 - k) ** 3))
    k < 1 ? requestAnimationFrame(pas) : fin()
  }
  requestAnimationFrame(pas)
}

function envoyer () {
  if (!requete.value.trim()) requete.value = 'n’importe quoi'
  aller('saut')
  defiler(2026, 2046, 2600, () => setTimeout(() => aller('futur'), calme ? 0 : 500))
}

function suivante () {
  if (vision.value < VISIONS.length - 1) { vision.value++; titre.value?.focus(); return }
  aller('retour')
  defiler(2046, 2026, 1400, () => {})
}

function terminer (entrer = false) {
  vu.value = true
  boite.value?.close()
  ouvert.value = false
  signaler('prologue', 'Tu es de retour. Huit souvenirs du futur s’effacent dans les salles : ravive-les avant qu’il soit trop tard.', 1)
  if (entrer) router.push('/immersion')
}
</script>

<template>
  <dialog ref="boite" class="prologue" :class="`etape-${etape}`" aria-labelledby="prologue-titre" @cancel.prevent="terminer()">
    <div class="tunnel" aria-hidden="true"><span v-for="i in 7" :key="i" :style="{ '--i': i }" /></div>
    <button type="button" class="passer" @click="terminer()">Passer l’introduction</button>

    <div class="prologue-scene">
      <template v-if="etape === 'invite'">
        <p class="horodatage">Jeudi 3 décembre 2026, 16 h 38</p>
        <h2 id="prologue-titre" ref="titre" tabindex="-1">Une IA attend ta question.</h2>
        <p>Tape n’importe quoi. Vraiment n’importe quoi.</p>
        <form class="invite" @submit.prevent="envoyer">
          <label for="requete" class="visually-hidden">Ta requête à l’IA</label>
          <span class="chevron" aria-hidden="true">&gt;</span>
          <input id="requete" v-model="requete" type="text" autocomplete="off" spellcheck="false" maxlength="80" placeholder="Écris ici…" autofocus>
          <button type="submit">Envoyer</button>
        </form>
      </template>

      <template v-else-if="etape === 'saut'">
        <h2 id="prologue-titre" ref="titre" tabindex="-1" class="erreur">« {{ requete }} » : requête incomprise.<br>Paradoxe temporel.</h2>
        <p class="compteur" aria-hidden="true">{{ annee }}</p>
        <p class="visually-hidden" aria-live="assertive">Saut dans le temps vers 2046.</p>
      </template>

      <template v-else-if="etape === 'futur'">
        <p class="horodatage">Vingt ans plus tard</p>
        <h2 id="prologue-titre" ref="titre" tabindex="-1">2046. Ce que tu vois, tu ne l’oublieras jamais.</h2>
        <figure :key="vision" class="vision">
          <div class="medaillon grand"><GravurePicto :nom="VISIONS[vision].picto" /></div>
          <figcaption>{{ VISIONS[vision].texte }}</figcaption>
        </figure>
        <p class="avance">Vision {{ vision + 1 }} sur {{ VISIONS.length }}</p>
        <button type="button" @click="suivante">{{ vision < VISIONS.length - 1 ? 'Vision suivante' : 'Revenir en 2026' }}</button>
      </template>

      <template v-else>
        <p class="compteur petit" aria-hidden="true">{{ annee }}</p>
        <h2 id="prologue-titre" ref="titre" tabindex="-1" class="glitch" data-texte="16 h 39. Tu es de retour.">16 h 39. Tu es de retour.</h2>
        <p>La Nuit de l’Info commence dans quelques minutes. Et déjà, tes souvenirs de 2046 se brouillent.</p>
        <p>Il reste un endroit pour les mettre à l’abri : ce musée. Ravive-les, salle après salle, avant qu’ils disparaissent.</p>
        <button type="button" @click="terminer(true)">Entrer dans le musée</button>
      </template>
    </div>
  </dialog>
</template>
