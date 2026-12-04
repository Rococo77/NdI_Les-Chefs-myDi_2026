<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useStored } from '../composables/useStored.js'
import { useMascotteEvenements, signaler } from '../composables/useMascotte.js'
import { useRaccourcis, horsRaccourci } from '../composables/useRaccourcis.js'

// Niveaux : 0 muette · 1 discrète (aide utile seulement) · 2 normale · 3 « mode Clippy » insistant.
const NIVEAUX = ['Muette', 'Discrète', 'Normale', 'Mode Clippy (insistant)']
const niveau = useStored('mnemo.niveau', 2)
const reduite = useStored('mnemo.reduite', false)
const ouverte = ref(false)
const reglages = ref(false)
const message = ref('')
const parle = ref(false)
const nonLu = ref(false)
const raccourcis = useRaccourcis()
// Petit écran : seule l'aide utile ouvre la bulle d'elle-même, le reste attend sous une pastille.
const petitEcran = matchMedia('(max-width: 40rem)')

const route = useRoute()
const evenements = useMascotteEvenements()

const ACCUEILS = {
  accueil: 'Bienvenue au musée ! Je suis Mnémo, le gardien de tes souvenirs. Touche « ? » pour mes raccourcis clavier.',
  salle: 'Nouvelle salle. Les touches « n » et « p » passent à la salle suivante ou précédente.',
  immersion: 'Promène-toi avec les flèches ou Z Q S D, fais glisser la scène pour regarder. Quand un souvenir s’efface sur un mur, ravive-le avant qu’il disparaisse.',
  collection: 'Tape un mot, une année ou un lieu : je fouille toute la collection pour toi.',
  visite: 'Le compteur de places te semble juste ? Clique sur « Vérifier ce chiffre » pour enquêter.',
  labo: 'Ici, le capteur Gardien-Air surveille les vitrines. Au-delà du seuil, je te préviens.',
  mentions: 'Aucun traceur ici : tes réglages restent dans ton navigateur.'
}
const AIDE = 'Raccourcis : « ? » affiche cette aide, « m » réduit ou ouvre Mnémo, « n » et « p » changent de salle, Échap ferme la bulle. Ils se désactivent dans Réglages.'

function dire (texte, priorite = 2) {
  if (priorite > niveau.value) return
  message.value = texte
  if (!reduite.value && (priorite === 1 || !petitEcran.matches)) ouverte.value = true
  else if (!ouverte.value) nonLu.value = true
  parle.value = false
  requestAnimationFrame(() => { parle.value = true })
}

watch(ouverte, o => { if (o) nonLu.value = false })
watch(evenements, e => e && dire(e.message, e.priorite))
watch(() => route.name, nom => ACCUEILS[nom] && dire(ACCUEILS[nom], 2), { immediate: true })

// Inactivité : rappel utile en normal (60 s), harcèlement assumé en mode Clippy (20 s).
let minuteur
const relances = [
  'Tu es toujours là ? Les souvenirs du futur s’effacent…',
  'Il semblerait que tu visites un musée. Veux-tu de l’aide ?',
  'Astuce : la vitrine du Grand Patch, salle Numérique, attend d’être ouverte.'
]
function relancer () {
  clearTimeout(minuteur)
  if (niveau.value < 2) return
  minuteur = setTimeout(() => {
    dire(relances[Math.floor(Math.random() * relances.length)], niveau.value === 3 ? 3 : 2)
    relancer()
  }, niveau.value === 3 ? 20000 : 60000)
}
const activite = () => relancer()

function clavier (e) {
  if (e.key === 'Escape') { ouverte.value = false; return }
  if (horsRaccourci(e)) return
  if (e.key === '?') { reduite.value = false; dire(AIDE, 1) }
  else if (e.key === 'm') basculer()
}

function basculer () {
  reduite.value = !reduite.value
  ouverte.value = !reduite.value && !!message.value
}

onMounted(() => {
  for (const ev of ['pointerdown', 'keydown', 'scroll']) addEventListener(ev, activite, { passive: true })
  addEventListener('keydown', clavier)
  relancer()
})
onBeforeUnmount(() => {
  clearTimeout(minuteur)
  for (const ev of ['pointerdown', 'keydown', 'scroll']) removeEventListener(ev, activite)
  removeEventListener('keydown', clavier)
})
watch(niveau, n => { relancer(); if (n > 0) signaler('reglage', `Réglage : ${NIVEAUX[n]}.`, 1) })

const libelle = computed(() => (ouverte.value ? 'Fermer la bulle de Mnémo' : 'Ouvrir Mnémo, le guide du musée'))
</script>

<template>
  <aside class="mascotte" aria-label="Mnémo, guide du musée">
    <!-- Région live toujours présente : un message apparu dans un élément masqué ne serait pas annoncé. -->
    <p class="visually-hidden" aria-live="polite">{{ ouverte && !reduite ? message : '' }}</p>
    <div v-show="ouverte && !reduite" id="mnemo-bulle" class="mascotte-bulle">
      <p>{{ message }}</p>
      <div class="mascotte-actions">
        <button type="button" class="secondary" @click="dire(AIDE, 1)">Aide</button>
        <button type="button" class="secondary" :aria-expanded="reglages" aria-controls="mnemo-reglages" @click="reglages = !reglages">Réglages</button>
        <button type="button" class="secondary" @click="niveau = 0; ouverte = false">Me taire</button>
        <button type="button" class="secondary" @click="basculer">Réduire</button>
      </div>
      <div v-show="reglages" id="mnemo-reglages" class="mascotte-reglages">
        <label for="mnemo-niveau">Bavardage : {{ NIVEAUX[niveau] }}</label>
        <input id="mnemo-niveau" v-model.number="niveau" type="range" min="0" max="3" step="1" :aria-valuetext="NIVEAUX[niveau]">
        <label class="case"><input v-model="raccourcis" type="checkbox"> Raccourcis clavier à une touche</label>
      </div>
    </div>
    <button
      type="button" class="mascotte-btn" :class="{ parle }" :aria-label="libelle"
      :aria-expanded="ouverte && !reduite" aria-controls="mnemo-bulle"
      @click="reduite ? (reduite = false, ouverte = true) : (ouverte = !ouverte)"
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <rect x="8" y="10" width="24" height="20" rx="6" fill="currentColor" opacity=".15" stroke="currentColor" stroke-width="2" />
        <circle cx="16" cy="19" r="3" fill="currentColor" />
        <circle cx="24" cy="19" r="3" fill="currentColor" />
        <path d="M15 25 q5 4 10 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <line x1="20" y1="10" x2="20" y2="4" stroke="currentColor" stroke-width="2" />
        <circle cx="20" cy="4" r="2" fill="currentColor" />
      </svg>
      <span v-if="nonLu" class="pastille"><span class="visually-hidden">Nouveau message</span></span>
    </button>
  </aside>
</template>
