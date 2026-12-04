<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { SALLES, OEUVRES } from '../data/salles.js'
import { useCarnet } from '../composables/useCarnet.js'
import { signaler } from '../composables/useMascotte.js'
import { horsRaccourci } from '../composables/useRaccourcis.js'
import TexteDecode from '../components/TexteDecode.vue'
import SignalAnomalie from '../components/SignalAnomalie.vue'
import { useEnquete } from '../composables/useEnquete.js'
import { plaqueDe } from '../lib/enquete.js'
import { useStoredGlobal } from '../composables/useStored.js'
import { MESURES } from '../lib/sim.js'
import { PAS_H, ESCALADE, flotte, mesurer as mesurer1, forcerPic, niveauGlobal } from '../lib/gardien.js'
import { creerMusee, renduLogiciel, webglDisponible } from '../lib/musee3d.js'
import { creerAmbiance } from '../lib/ambiance.js'

// Visite en 3D (three.js). La scène est décorative (aria-hidden) : tout le contenu est dans le cartel
// et les commandes, utilisables au clavier et lus par les lecteurs d'écran.
const etapes = [{ type: 'atrium' }, ...SALLES.flatMap(salle => [
  { type: 'porte', salle },
  ...OEUVRES.filter(o => o.salle === salle).map(oeuvre => ({ type: 'oeuvre', salle, oeuvre }))
])].map((e, i) => ({ ...e, i }))

const pos = ref(0)
const etape = computed(() => etapes[pos.value])
const toile = ref(null)
const sans3d = !webglDisponible()
const logiciel = !sans3d && renduLogiciel()
let musee

const carnet = useCarnet()
const { trouvees } = useEnquete()
const ravives = reactive(new Set())
const lisible = o => !o.futur || carnet.estSauve(o.id)
async function raviver (o) {
  ravives.add(o.id)
  if (!carnet.estSauve(o.id)) carnet.basculer(o.id)
  const n = carnet.nombre.value
  signaler('souvenir', n === carnet.total
    ? `Les ${n} souvenirs sont revenus. Une lettre de 2046 t’attend sur l’accueil.`
    : `Souvenir ravivé : ${n} sur ${carnet.total}.`, 2)
  musee?.memoire(lisible, o.id)
  await nextTick()
  document.getElementById(`texte3d-${o.id}`)?.focus({ preventScroll: true })
}

// Gardien-Air dans chaque salle : même boîtier que le laboratoire, décalé d'une salle à l'autre.
// 1 trame = 2 s réelles = 10 min simulées. Pause possible (RGAA 13.8).
const PAS_MS = 2000
let heure = new Date().getHours() + new Date().getMinutes() / 60
const capteurs = shallowRef(flotte(SALLES))
const capteursEnPause = ref(false)
const fmt = (k, v) => `${v.toLocaleString('fr-FR', { minimumFractionDigits: MESURES[k].decimales, maximumFractionDigits: MESURES[k].decimales })} ${MESURES[k].unite}`
function afficher () {
  capteurs.value.forEach((g, r) => musee?.capteur(r, {
    id: g.id, niveau: niveauGlobal(g), alerte: g.regulation, panne: g.panne > 0, astreinte: g.dureeAlerte >= ESCALADE,
    lignes: Object.keys(MESURES).map(k => fmt(k, g.mesures[k].valeur))
  }))
}
function mesurer () {
  if (document.hidden) return // onglet caché : rien à afficher, on économise
  heure += PAS_H
  capteurs.value = capteurs.value.map((g, r) => {
    const { gardien, alertes } = mesurer1(g, heure)
    const k = alertes[0]
    if (k && !g.regulation) {
      signaler('alerte', `Gardien-Air, ${SALLES[r].nom} : ${MESURES[k].label.toLowerCase()} à ${fmt(k, gardien.mesures[k].valeur)} (seuil ${fmt(k, MESURES[k].seuil)}). Volets fermés, climatisation activée.`, 1)
    }
    return gardien
  })
  afficher()
}
let minuteur
const lancerCapteurs = () => { clearInterval(minuteur); if (!capteursEnPause.value) minuteur = setInterval(mesurer, PAS_MS) }
function basculerCapteurs () { capteursEnPause.value = !capteursEnPause.value; lancerCapteurs() }
function simulerDepassement (salle) {
  const r = SALLES.indexOf(salle)
  capteurs.value = capteurs.value.map((g, i) => (i === r ? forcerPic(g, 'humidite') : g))
  mesurer()
}
const capteurSalle = computed(() => etape.value.salle && capteurs.value[SALLES.indexOf(etape.value.salle)])

// Vitrine des Nuitudiants : la réussite que le visiteur imagine pour 2046, exposée dans l'atrium.
const contribution = useStoredGlobal('atrium.contribution', '')
const brouillon = ref(contribution.value)
function deposer () {
  const texte = brouillon.value.trim().slice(0, 90)
  if (!texte) return
  contribution.value = texte
  musee?.contribution(texte, true)
  signaler('contribution', 'Ta réussite est exposée dans l’atrium, à droite de la salle 2. C’est à toi de la construire, maintenant.', 2)
}

const aller = d => { pos.value = Math.min(etapes.length - 1, Math.max(0, pos.value + d)) }

// Marche libre : flèches ou touches physiques W A S D (Z Q S D en AZERTY), tenues enfoncées.
// Sans 3D, les flèches gardent la visite étape par étape.
const CLES = { ArrowUp: 'avant', KeyW: 'avant', ArrowDown: 'arriere', KeyS: 'arriere', KeyA: 'gauche', KeyD: 'droite', ArrowLeft: 'tourneG', ArrowRight: 'tourneD' }
const pousser = (nom, actif) => musee?.pousser(nom, actif)
const toutRelacher = () => Object.values(CLES).forEach(nom => pousser(nom, false))
function clavier (e) {
  if (horsRaccourci(e)) return
  if (!musee) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); aller(1) }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); aller(-1) }
    return
  }
  if (!CLES[e.code]) return
  e.preventDefault()
  pousser(CLES[e.code], true)
}
const lacher = e => { if (CLES[e.code]) pousser(CLES[e.code], false) }
const PAD = [
  { nom: 'tourneG', signe: '↶', zone: 'g' }, { nom: 'avant', signe: '▲', zone: 'h' },
  { nom: 'tourneD', signe: '↷', zone: 'd' }, { nom: 'arriere', signe: '▼', zone: 'b' }
]

// En marchant, l'œuvre devant laquelle on s'arrête devient l'étape courante, sans déplacer la caméra.
let depuisScene = false
function surProche (i) {
  if (pos.value === i) return
  depuisScene = true
  pos.value = i
}
// Mnémo propose de guider le visiteur jusqu'au prochain souvenir qui s'efface.
function guider () {
  const e = etapes.find(x => x.type === 'oeuvre' && !lisible(x.oeuvre))
  if (!e) {
    signaler('guide', 'Tous les souvenirs sont sauvés. Promène-toi librement, ou cherche ce qui cloche encore.', 2)
    return
  }
  signaler('guide', 'Promène-toi avec les flèches ou Z Q S D, fais glisser la scène pour regarder. Des souvenirs s’effacent sur les murs.', 2, {
    libelle: 'Me guider vers un souvenir qui s’efface', faire: () => { pos.value = e.i }
  })
}
onMounted(() => {
  guider()
  addEventListener('keydown', clavier)
  addEventListener('keyup', lacher)
  addEventListener('blur', toutRelacher)
  mesurer()
  lancerCapteurs()
  if (sans3d) return
  musee = creerMusee(toile.value, etapes, {
    calme: matchMedia('(prefers-reduced-motion: reduce)').matches,
    logiciel,
    surClic: i => { pos.value = i },
    surProche
  })
  musee.memoire(lisible)
  musee.reparer(trouvees.value)
  musee.contribution(contribution.value)
  afficher()
  musee.viser(pos.value)
})
watch(trouvees, t => musee?.reparer(t))
watch(pos, i => {
  if (depuisScene) { depuisScene = false; return }
  musee?.viser(i)
})
// Musique d'ambiance : coupée par défaut, lancée seulement par le bouton ; sa tonalité suit la salle visitée.
const ambiance = creerAmbiance()
const musique = ref(false)
const lieuMusical = computed(() => (etape.value.salle ? SALLES.indexOf(etape.value.salle) + 1 : 0))
watch(lieuMusical, i => ambiance.lieu(i), { immediate: true })
function basculerMusique () {
  musique.value = !musique.value
  musique.value ? ambiance.demarrer() : ambiance.arreter()
}
onBeforeUnmount(() => { removeEventListener('keydown', clavier); removeEventListener('keyup', lacher); removeEventListener('blur', toutRelacher); clearInterval(minuteur); musee?.detruire(); ambiance.detruire() })
const titreEtape = e => (e.type === 'atrium' ? 'Atrium' : e.type === 'porte' ? `Entrée : ${e.salle.nom}` : `${e.oeuvre.annee}, ${e.oeuvre.titre}`)
</script>

<template>
  <div class="immersion">
    <h1 class="visually-hidden">Visite du musée en 3D</h1>

    <div class="vue3d">
      <canvas v-if="!sans3d" ref="toile" aria-hidden="true" />
      <div v-if="!sans3d" class="pad" aria-hidden="true">
        <button
          v-for="b in PAD" :key="b.nom" type="button" tabindex="-1" :class="b.zone"
          @pointerdown.prevent="pousser(b.nom, true)" @pointerup="pousser(b.nom, false)"
          @pointerleave="pousser(b.nom, false)" @pointercancel="pousser(b.nom, false)" @contextmenu.prevent
        >
          {{ b.signe }}
        </button>
      </div>
      <p v-else class="sans3d">Ton navigateur n’affiche pas la 3D (WebGL). Le cartel ci-dessous et les commandes permettent quand même toute la visite.</p>
      <nav class="commandes" aria-label="Se déplacer dans le musée">
        <button type="button" class="secondary" :disabled="pos === 0" @click="aller(-1)">Reculer</button>
        <label class="aller">
          <span class="visually-hidden">Aller à</span>
          <select v-model.number="pos">
            <option :value="0">Atrium</option>
            <optgroup v-for="s in SALLES" :key="s.id" :label="s.nom">
              <option v-for="e in etapes.filter(x => x.salle === s)" :key="e.i" :value="e.i">{{ titreEtape(e) }}</option>
            </optgroup>
          </select>
        </label>
        <button type="button" :disabled="pos === etapes.length - 1" @click="aller(1)">Avancer</button>
        <button type="button" class="secondary musique" :aria-pressed="musique" @click="basculerMusique">
          <span aria-hidden="true">♪</span> <span class="texte">Musique d’ambiance</span>
        </button>
      </nav>
    </div>

    <section class="hud" :class="{ futur: etape.oeuvre?.futur }" aria-labelledby="hud-titre">
      <template v-if="etape.type === 'atrium'">
        <p class="numero">Atrium</p>
        <h2 id="hud-titre">Bienvenue au musée</h2>
        <p>{{ SALLES.length }} salles s’ouvrent autour de l’atrium. La sphère au centre garde tes souvenirs de 2046. Promène-toi librement ou avance d’œuvre en œuvre.</p>
        <form class="deposer" @submit.prevent="deposer">
          <label for="ma-reussite">Et toi, quelle réussite veux-tu voir exposée en 2046 ?</label>
          <div class="ligne">
            <input id="ma-reussite" v-model="brouillon" type="text" maxlength="90" required placeholder="Ex. : des trains de nuit dans toute l’Europe">
            <button type="submit">L’exposer dans l’atrium</button>
          </div>
          <p v-if="contribution" class="statut">Exposée : « {{ contribution }} »</p>
        </form>
      </template>
      <template v-else-if="etape.type === 'porte'">
        <p class="numero">Salle {{ SALLES.indexOf(etape.salle) + 1 }} sur {{ SALLES.length }}</p>
        <h2 id="hud-titre">{{ etape.salle.nom }}</h2>
        <p>{{ etape.salle.accroche }} Avance pour découvrir ses œuvres.</p>
      </template>
      <template v-else>
        <p class="meta"><span class="annee">{{ etape.oeuvre.annee }}</span> <span class="lieu">{{ etape.oeuvre.lieu }}</span></p>
        <h2 id="hud-titre">{{ etape.oeuvre.titre }}</h2>
        <template v-if="lisible(etape.oeuvre)">
          <TexteDecode :id="`texte3d-${etape.oeuvre.id}`" :key="etape.oeuvre.id" :texte="etape.oeuvre.texte" :anime="ravives.has(etape.oeuvre.id)" />
          <p v-if="plaqueDe(etape.oeuvre, trouvees)" class="plaque">
            {{ plaqueDe(etape.oeuvre, trouvees).texte }} <span v-if="plaqueDe(etape.oeuvre, trouvees).restauree" class="restaure">restaurée</span>
          </p>
          <SignalAnomalie :key="`signal-${etape.oeuvre.id}`" :cible="etape.oeuvre.id" contexte="3d" />
        </template>
        <div v-else class="brume">
          <div class="brouillard" aria-hidden="true"><span /><span /><span /></div>
          <p class="statut">Souvenir du futur. Il s’efface…</p>
          <button type="button" class="raviver" @click="raviver(etape.oeuvre)">Raviver ce souvenir</button>
        </div>
      </template>
      <details v-if="capteurSalle" class="gardien" :class="{ alerte: capteurSalle.regulation }">
        <summary>
          <strong>Gardien-Air</strong>
          {{ fmt('temperature', capteurSalle.mesures.temperature.valeur) }}, {{ fmt('humidite', capteurSalle.mesures.humidite.valeur) }}, {{ fmt('lumiere', capteurSalle.mesures.lumiere.valeur) }}
          <span v-if="capteurSalle.regulation" class="alerte-texte">: seuil dépassé, volets fermés, climatisation activée</span>
        </summary>
        <div class="gardien-actions">
          <button type="button" class="secondary" @click="simulerDepassement(etape.salle)">Simuler un dépassement</button>
          <button type="button" class="secondary" :aria-pressed="capteursEnPause" @click="basculerCapteurs">{{ capteursEnPause ? 'Reprendre les mesures' : 'Mettre les mesures en pause' }}</button>
          <RouterLink to="/labo">Courbes au laboratoire</RouterLink>
        </div>
      </details>
    </section>

    <p class="visually-hidden" aria-live="polite">Étape {{ pos + 1 }} sur {{ etapes.length }} : {{ titreEtape(etape) }}</p>
    <p v-if="logiciel" class="aide3d">Ton navigateur dessine la 3D sans carte graphique : qualité réduite pour rester fluide. Active « l’accélération graphique » dans ses paramètres pour en profiter pleinement.</p>
    <p v-if="!sans3d" class="aide3d">Marche avec les flèches ou Z Q S D, regarde autour en faisant glisser la scène. La liste et les boutons t’emmènent devant chaque œuvre. <RouterLink to="/salles/sante">Préférer la visite classique</RouterLink></p>
    <p v-else class="aide3d">Flèches du clavier ou boutons pour avancer. <RouterLink to="/salles/sante">Préférer la visite classique</RouterLink></p>
  </div>
</template>
