<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStored } from '../composables/useStored.js'
import { useMascotteEvenements, signaler, humeurDe } from '../composables/useMascotte.js'
import { useRaccourcis, horsRaccourci } from '../composables/useRaccourcis.js'

// Niveaux : 0 muette · 1 discrète (aide utile seulement) · 2 normale · 3 « mode Clippy » insistant.
const NIVEAUX = ['Muette', 'Discrète', 'Normale', 'Mode Clippy (insistant)']
const niveau = useStored('mnemo.niveau', 2)
const reduite = useStored('mnemo.reduite', false)
const ouverte = ref(false)
const reglages = ref(false)
const message = ref('')
const action = ref(null)
const humeur = ref('calme')
const historique = ref([])
const parle = ref(false)
const nonLu = ref(false)
const raccourcis = useRaccourcis()
// Petit écran : seule l'aide utile ouvre la bulle d'elle-même, le reste attend sous une pastille.
const petitEcran = matchMedia('(max-width: 40rem)')

const route = useRoute()
const router = useRouter()
const evenements = useMascotteEvenements()

// Accueil de chaque page. Les salles et la 3D envoient le leur, avec un geste utile à proposer.
const ACCUEILS = {
  accueil: 'Bienvenue au musée ! Je suis Mnémo, le gardien de tes souvenirs. Touche « ? » pour mes raccourcis clavier.',
  collection: 'Tape un mot, une année ou un lieu : je fouille toute la collection pour toi.',
  visite: 'Le compteur de places te semble juste ? Clique sur « Vérifier ce chiffre » pour enquêter.',
  labo: 'Ici, le capteur Gardien-Air surveille les vitrines. Au-delà du seuil, je te préviens.',
  mentions: 'Aucun traceur ici : tes réglages restent dans ton navigateur.'
}
const AIDE = 'Raccourcis : « ? » affiche cette aide, « m » réduit ou ouvre Mnémo, « n » et « p » changent de salle, Échap ferme la bulle. Ils se désactivent dans Réglages.'

// `demande` : le visiteur a lui-même demandé (aide, question) — la réponse passe même si Mnémo est muet.
function dire (texte, priorite = 2, geste = null, type = 'contexte', demande = false) {
  if (!demande && priorite > niveau.value) return
  message.value = texte
  action.value = geste
  humeur.value = humeurDe(type)
  if (historique.value[0] !== texte) historique.value = [texte, ...historique.value].slice(0, 6)
  if (!reduite.value && (priorite === 1 || !petitEcran.matches)) ouverte.value = true
  else if (!ouverte.value) nonLu.value = true
  parle.value = false
  requestAnimationFrame(() => { parle.value = true })
}
function agir () {
  const geste = action.value
  action.value = null
  ouverte.value = false
  geste?.faire()
}

watch(ouverte, o => { if (o) nonLu.value = false })
watch(evenements, e => e && dire(e.message, e.priorite, e.action, e.type))

// Mnémo se souvient : où le visiteur s'était arrêté (une salle, la 3D), pour l'y ramener à la visite suivante.
const derniere = useStored('mnemo.derniere', null)
let premiere = true
watch(() => route.fullPath, async () => {
  const nom = route.name
  if (premiere && nom === 'accueil' && derniere.value) {
    const { chemin, titre } = derniere.value
    dire(`Re-bonjour ! La dernière fois, tu t’étais arrêté : ${titre}.`, 2, { libelle: 'Y retourner', faire: () => router.push(chemin) }, 'retour')
  } else if (ACCUEILS[nom]) dire(ACCUEILS[nom], 2)
  premiere = false
  if (nom === 'salle' || nom === 'immersion') {
    await nextTick()
    derniere.value = { chemin: route.path, titre: document.title.split(' · ')[0] }
  }
}, { immediate: true })

// Inactivité : rappel utile en normal (30 s), harcèlement assumé en mode Clippy (20 s).
let minuteur
const RELANCES = [
  'Tu es toujours là ? Les souvenirs du futur s’effacent…',
  'Astuce : la vitrine du Grand Patch, salle Numérique, attend d’être ouverte.',
  'Ton carnet d’enquête, sur l’accueil, garde les failles que tu as repérées.'
]
const RELANCES_CLIPPY = [
  'Il semblerait que tu visites un musée. Veux-tu de l’aide ?',
  'Il semblerait que tu lises un cartel. Veux-tu que je le lise à ta place ?',
  'Tu n’as rien fait depuis 20 secondes. Tout va bien ? Cligne deux fois.',
  'Savais-tu que tu peux me faire taire ? Non ? Tant mieux.',
  'Je suis toujours là ! Juste au cas où.'
]
function relancer () {
  clearTimeout(minuteur)
  if (niveau.value < 2) return
  minuteur = setTimeout(() => {
    const liste = niveau.value === 3 ? RELANCES_CLIPPY : RELANCES
    dire(liste[Math.floor(Math.random() * liste.length)], niveau.value === 3 ? 3 : 2)
    relancer()
  }, niveau.value === 3 ? 20000 : 30000)
}
const activite = () => relancer()

function clavier (e) {
  if (e.key === 'Escape') { ouverte.value = false; return }
  if (horsRaccourci(e)) return
  if (e.key === '?') { reduite.value = false; dire(AIDE, 1, null, 'aide', true) }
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

// Questions libres : Mnémo consulte un modèle de langage via la fonction serveur /api/mnemo (clé jamais exposée).
// Sans serveur (conteneur local) ou en cas de panne, il le dit et renvoie vers l'aide, qui reste toujours là.
const question = ref('')
const reflechit = ref(false)
async function demander () {
  const q = question.value.trim()
  if (!q || reflechit.value) return
  reflechit.value = true
  humeur.value = 'pense'
  message.value = 'Je fouille mes archives…'
  try {
    const r = await fetch('/api/mnemo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q, page: `${document.title} (${route.path})` })
    })
    const donnees = await r.json().catch(() => ({}))
    if (r.ok && donnees.reponse) {
      question.value = ''
      dire(donnees.reponse, 1, null, 'aide', true)
    } else dire(donnees.erreur ?? 'Ma liaison avec les archives est coupée. L’aide (« ? ») et le carnet d’enquête restent là.', 1, null, 'erreur', true)
  } catch {
    dire('Ma liaison avec les archives est coupée. L’aide (« ? ») et le carnet d’enquête restent là.', 1, null, 'erreur', true)
  } finally {
    reflechit.value = false
  }
}

const visage = computed(() => (niveau.value === 0 ? 'dort' : humeur.value))
const libelle = computed(() => (ouverte.value ? 'Fermer la bulle de Mnémo' : 'Ouvrir Mnémo, le guide du musée'))
</script>

<template>
  <aside class="mascotte" aria-label="Mnémo, guide du musée">
    <!-- Région live toujours présente : un message apparu dans un élément masqué ne serait pas annoncé. -->
    <p class="visually-hidden" aria-live="polite">{{ ouverte && !reduite ? message : '' }}</p>
    <div v-show="ouverte && !reduite" id="mnemo-bulle" class="mascotte-bulle" :class="`humeur-${visage}`">
      <p>{{ message }}</p>
      <button v-if="action" type="button" class="mascotte-geste" @click="agir">{{ action.libelle }}</button>
      <form class="mascotte-question" @submit.prevent="demander">
        <label for="mnemo-question">Pose-moi une question</label>
        <div class="ligne">
          <input id="mnemo-question" v-model="question" type="text" maxlength="300" autocomplete="off" aria-describedby="mnemo-ia">
          <button type="submit" :disabled="reflechit || !question.trim()">{{ reflechit ? 'Je cherche…' : 'Demander' }}</button>
        </div>
        <p id="mnemo-ia" class="mascotte-note">Réponse générée par une IA (OpenRouter) : peut se tromper. N’écris rien de personnel.</p>
      </form>
      <div class="mascotte-actions">
        <button type="button" class="secondary" @click="dire(AIDE, 1, null, 'aide', true)">Aide</button>
        <button type="button" class="secondary" :aria-expanded="reglages" aria-controls="mnemo-reglages" @click="reglages = !reglages">Réglages</button>
        <button type="button" class="secondary" @click="niveau = 0; ouverte = false">Me taire</button>
        <button type="button" class="secondary" @click="basculer">Réduire</button>
      </div>
      <div v-show="reglages" id="mnemo-reglages" class="mascotte-reglages">
        <label for="mnemo-niveau">Bavardage : {{ NIVEAUX[niveau] }}</label>
        <input id="mnemo-niveau" v-model.number="niveau" type="range" min="0" max="3" step="1" :aria-valuetext="NIVEAUX[niveau]">
        <label class="case"><input v-model="raccourcis" type="checkbox"> Raccourcis clavier à une touche</label>
      </div>
      <details v-if="historique.length > 1" class="mascotte-historique">
        <summary>Messages précédents</summary>
        <ol>
          <li v-for="(t, k) in historique.slice(1)" :key="k">{{ t }}</li>
        </ol>
      </details>
    </div>
    <button
      type="button" class="mascotte-btn" :class="[{ parle }, `humeur-${visage}`]" :aria-label="libelle"
      :aria-expanded="ouverte && !reduite" aria-controls="mnemo-bulle"
      @click="reduite ? (reduite = false, ouverte = true) : (ouverte = !ouverte)"
    >
      <!-- Visage de Mnémo : l'humeur suit le message (calme, joie, inquiet, pense) ; il dort quand on le fait taire. -->
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <line x1="20" y1="10" x2="20" y2="5" stroke="currentColor" stroke-width="2" />
        <circle class="antenne" cx="20" cy="4" r="2.4" />
        <rect x="8" y="10" width="24" height="20" rx="6" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2" />
        <g class="yeux" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <template v-if="visage === 'joie'">
            <path d="M13 20 q3 -4 6 0" /><path d="M21 20 q3 -4 6 0" />
          </template>
          <template v-else-if="visage === 'dort'">
            <path d="M13 19 h6" /><path d="M21 19 h6" />
          </template>
          <template v-else-if="visage === 'inquiet'">
            <path d="M12 14 l6 2" /><path d="M28 14 l-6 2" />
            <circle cx="16" cy="20" r="2.2" fill="currentColor" /><circle cx="24" cy="20" r="2.2" fill="currentColor" />
          </template>
          <template v-else-if="visage === 'pense'">
            <circle cx="17" cy="18" r="2.6" fill="currentColor" /><circle cx="25" cy="18" r="2.6" fill="currentColor" />
          </template>
          <template v-else>
            <circle cx="16" cy="19" r="3" fill="currentColor" /><circle cx="24" cy="19" r="3" fill="currentColor" />
          </template>
        </g>
        <path
          fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
          :d="{ joie: 'M14 24 q6 6 12 0', inquiet: 'M16 27 q4 -3 8 0', pense: 'M17 26 h6', dort: 'M18 26 q2 1 4 0' }[visage] ?? 'M15 25 q5 4 10 0'"
        />
        <text v-if="visage === 'dort'" class="zzz" x="30" y="10" font-size="7" fill="currentColor">z</text>
      </svg>
      <span v-if="nonLu" class="pastille"><span class="visually-hidden">Nouveau message</span></span>
    </button>
  </aside>
</template>
