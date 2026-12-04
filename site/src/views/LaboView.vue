<script setup>
import { computed, ref, shallowRef, onMounted, onBeforeUnmount } from 'vue'
import { SALLES } from '../data/salles.js'
import { MESURES } from '../lib/sim.js'
import { PAS_H, HISTORIQUE, ESCALADE, SCENARIOS, flotte, mesurer, forcerPic, jouerScenario, niveauGlobal, heureSimulee, trame, versCsv } from '../lib/gardien.js'
import { signaler } from '../composables/useMascotte.js'

// Jumeaux numériques des boîtiers « Gardien-Air », un par salle. 1 trame = 2 s réelles = 10 min simulées.
const PAS_MS = 2000
const W = 200
const H = 48
const LIBELLES = { ok: 'Normal', vigilance: 'Vigilance', alerte: 'Alerte' }

let t = new Date().getHours() + new Date().getMinutes() / 60
const heure = ref(t)
const gardiens = shallowRef(flotte(SALLES))
const choisi = ref(2) // GA-0307, salle Numérique : le boîtier présenté par défaut
const gardien = computed(() => gardiens.value[choisi.value])
// RGAA 13.8 : les mesures se mettent à jour seules, l'utilisateur doit pouvoir les arrêter.
const enPause = ref(false)
const journal = ref([])
const aPiquer = ref('humidite')

const nomSalle = g => SALLES.find(s => s.id === g.salle).nom
const fmt = (cle, v) => `${v.toLocaleString('fr-FR', { minimumFractionDigits: MESURES[cle].decimales, maximumFractionDigits: MESURES[cle].decimales })} ${MESURES[cle].unite}`
const global = computed(() => niveauGlobal(gardien.value))
const topic = computed(() => `musee/${gardien.value.salle}/vitrine-07/gardien-air`)
const derniereTrame = computed(() => JSON.stringify(trame(gardien.value, heure.value), null, 2))
const lignesTableau = computed(() => {
  const m = gardien.value.mesures
  return m.temperature.historique.map((h, i) => ({ t: h.t, ...Object.fromEntries(Object.keys(MESURES).map(k => [k, m[k].historique[i].v])) })).slice(-10).reverse()
})

function noter (msg, grave = false) {
  journal.value = [{ heure: heureSimulee(heure.value), msg, grave }, ...journal.value].slice(0, 8)
}

function tick () {
  if (document.hidden) return // onglet caché : rien à afficher, on économise
  t += PAS_H
  heure.value = t
  gardiens.value = gardiens.value.map(g => {
    const r = mesurer(g, t)
    const n = r.gardien
    for (const k of r.alertes) {
      const msg = `${n.id} : ${MESURES[k].label.toLowerCase()} à ${fmt(k, n.mesures[k].valeur)} (seuil ${fmt(k, MESURES[k].seuil)}). ${n.panne ? 'Volets fermés, climatisation en panne.' : 'Volets fermés, climatisation activée.'}`
      noter(msg, true)
      signaler('alerte', `Alerte conservation, ${nomSalle(n)} ! ${msg}`, 1)
    }
    if (r.escalade) {
      const msg = `${n.id} : alerte depuis 1 h. Astreinte prévenue, le régisseur des collections reçoit un SMS.`
      noter(msg, true)
      signaler('alerte', msg, 1)
    }
    for (const k of r.retours) {
      noter(`${n.id} : ${MESURES[k].label.toLowerCase()} revenue à ${fmt(k, n.mesures[k].valeur)}.${n.regulation ? '' : ' Volets rouverts, climatisation à l’arrêt.'}`)
    }
    return n
  })
}

function basculerPause () {
  enPause.value = !enPause.value
  clearInterval(minuteur)
  if (!enPause.value) minuteur = setInterval(tick, PAS_MS)
}

function modifier (f) {
  gardiens.value = gardiens.value.map((g, i) => (i === choisi.value ? f(g) : g))
  tick()
}
const simulerDepassement = () => modifier(g => forcerPic(g, aPiquer.value))
function jouer (cle) {
  noter(`${gardien.value.id}, scénario « ${SCENARIOS[cle].label} » : ${SCENARIOS[cle].effet}`)
  modifier(g => jouerScenario(g, cle))
}

function telecharger () {
  const url = URL.createObjectURL(new Blob([versCsv(gardien.value)], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `${gardien.value.id}-mesures.csv` })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Courbe : échelle fixe (base ± marge) pour que les variations restent lisibles et le seuil visible.
function echelle (cfg) {
  const min = cfg.base - cfg.amplitude * 2
  const max = Math.max(cfg.seuil * 1.15, cfg.base + cfg.amplitude * 2)
  return v => H - ((Math.min(Math.max(v, min), max) - min) / (max - min)) * H
}
const points = (cle, m) => m.historique.map((h, i) => `${(i * W) / (HISTORIQUE - 1)},${echelle(MESURES[cle])(h.v).toFixed(1)}`).join(' ')
const y = (cle, v) => echelle(MESURES[cle])(v).toFixed(1)

let minuteur
onMounted(() => {
  // Les 40 dernières trames sont recalculées : les courbes sont pleines dès l'arrivée.
  for (let i = HISTORIQUE - 1; i > 0; i--) gardiens.value = gardiens.value.map(g => mesurer(g, t - i * PAS_H).gardien)
  tick()
  minuteur = setInterval(tick, PAS_MS)
})
onBeforeUnmount(() => clearInterval(minuteur))
</script>

<template>
  <h1>Laboratoire de conservation</h1>
  <p>Un boîtier Gardien-Air veille dans chaque salle du musée. Choisis-en un, puis fais dépasser un seuil ou joue un scénario : il ferme les volets de la vitrine et lance la climatisation tout seul.</p>

  <ul class="flotte-boitiers" aria-label="Boîtiers du musée">
    <li v-for="(g, i) in gardiens" :key="g.id">
      <button type="button" class="boitier-carte" :class="niveauGlobal(g)" :aria-pressed="i === choisi" @click="choisi = i">
        <span class="voyant" aria-hidden="true" />
        <span class="boitier-nom">{{ nomSalle(g).replace('Salle ', '') }}</span>
        <span class="cartel">{{ g.id }} · <span class="niveau-texte">{{ g.panne ? 'Panne de climatisation' : LIBELLES[niveauGlobal(g)] }}</span></span>
        <span class="boitier-mesures">{{ fmt('temperature', g.mesures.temperature.valeur) }} · {{ fmt('humidite', g.mesures.humidite.valeur) }} · {{ fmt('lumiere', g.mesures.lumiere.valeur) }}</span>
      </button>
    </li>
  </ul>

  <section class="panneau detail" aria-labelledby="detail-titre">
    <div class="detail-tete">
      <svg class="boitier" viewBox="0 0 132 132" aria-hidden="true">
        <rect class="coque" x="12" y="6" width="108" height="108" rx="20" />
        <rect class="ecran" x="28" y="22" width="76" height="46" rx="5" />
        <text class="ecran-txt" x="66" y="41">{{ fmt('temperature', gardien.mesures.temperature.valeur) }}</text>
        <text class="ecran-txt" x="66" y="59">{{ fmt('humidite', gardien.mesures.humidite.valeur) }}</text>
        <circle class="voyant-svg" :class="global" cx="66" cy="90" r="7" />
        <path class="aerations" d="M30 84h18M30 90h18M30 96h18M84 84h18M84 90h18M84 96h18" />
        <path class="cote" d="M12 126h108M12 122v8M120 122v8" />
        <text class="cote-txt" x="66" y="124">5 cm</text>
      </svg>
      <div>
        <h2 id="detail-titre">{{ gardien.id }}, {{ gardien.emplacement }}</h2>
        <p class="cartel">Sujet MQTT <code>{{ topic }}</code> · trame n° {{ gardien.seq }} · batterie {{ Math.round(gardien.batterie * 100) }} % · signal {{ gardien.rssi }} dBm</p>
        <p class="status" :class="global" role="status">
          <template v-if="gardien.panne && gardien.regulation">Climatisation en panne : volets fermés, mais la vitrine continue de se dégrader.<template v-if="gardien.dureeAlerte >= ESCALADE"> Astreinte prévenue.</template></template>
          <template v-else-if="gardien.regulation">Alerte : volets fermés et climatisation activés automatiquement.<template v-if="gardien.dureeAlerte >= ESCALADE"> Astreinte prévenue.</template></template>
          <template v-else-if="gardien.panne">Climatisation en panne, réparation en cours.</template>
          <template v-else-if="global === 'vigilance'">Vigilance : une mesure approche de son seuil.</template>
          <template v-else>Conditions normales : volets ouverts, climatisation à l’arrêt.</template>
        </p>
      </div>
    </div>

    <div class="row">
      <label class="visually-hidden" for="pic-mesure">Mesure à faire dépasser</label>
      <select id="pic-mesure" v-model="aPiquer" class="choix-pic">
        <option v-for="(cfg, cle) in MESURES" :key="cle" :value="cle">{{ cfg.label }}</option>
      </select>
      <button type="button" @click="simulerDepassement">Simuler un dépassement</button>
      <button type="button" class="secondary" :aria-pressed="enPause" @click="basculerPause">{{ enPause ? 'Reprendre les mesures' : 'Mettre les mesures en pause' }}</button>
    </div>
    <div class="row scenarios" role="group" aria-labelledby="scenarios-titre">
      <span id="scenarios-titre" class="cartel">Scénarios :</span>
      <button v-for="(sc, cle) in SCENARIOS" :key="cle" type="button" class="secondary" :title="sc.effet" @click="jouer(cle)">{{ sc.label }}</button>
    </div>

    <div class="gauges">
      <section v-for="(m, cle) in gardien.mesures" :key="cle" class="panneau gauge" :class="m.niveau" :aria-labelledby="`g-${cle}`">
        <h3 :id="`g-${cle}`">{{ MESURES[cle].label }} <span class="niveau-badge" :class="m.niveau">{{ LIBELLES[m.niveau] }}</span></h3>
        <p class="value">{{ m.valeur.toLocaleString('fr-FR', { minimumFractionDigits: MESURES[cle].decimales, maximumFractionDigits: MESURES[cle].decimales }) }} <small>{{ MESURES[cle].unite }}</small></p>
        <p class="cartel">Vigilance {{ fmt(cle, MESURES[cle].vigilance) }} · seuil {{ fmt(cle, MESURES[cle].seuil) }}</p>
        <svg class="spark" :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" aria-hidden="true">
          <line class="vigilance" x1="0" :y1="y(cle, MESURES[cle].vigilance)" :x2="W" :y2="y(cle, MESURES[cle].vigilance)" />
          <line x1="0" :y1="y(cle, MESURES[cle].seuil)" :x2="W" :y2="y(cle, MESURES[cle].seuil)" />
          <polyline :points="points(cle, m)" />
        </svg>
      </section>
    </div>
  </section>

  <div class="labo-bas">
    <section class="panneau" aria-labelledby="trame-titre">
      <h2 id="trame-titre">Dernière trame reçue</h2>
      <pre aria-label="Contenu de la dernière trame, format JSON">{{ derniereTrame }}</pre>
    </section>

    <section class="panneau" aria-labelledby="journal-labo">
      <h2 id="journal-labo">Journal des alertes</h2>
      <p v-if="!journal.length" class="cartel">Aucune alerte depuis l’ouverture de la page. Essaie « Simuler un dépassement » ou un scénario.</p>
      <ul v-else class="journal">
        <li v-for="(j, i) in journal" :key="i" :class="{ grave: j.grave }"><strong>{{ j.heure }}</strong> {{ j.msg }}</li>
      </ul>
    </section>
  </div>

  <section class="panneau" aria-labelledby="objet-titre">
    <h2 id="objet-titre">Gardien-Air, capteur de conservation des vitrines</h2>
    <dl class="fiche-objet">
      <dt>Ce qu’il mesure</dt><dd>Température, humidité relative et éclairement à l’intérieur d’une vitrine.</dd>
      <dt>Où</dt><dd>Un boîtier de 5 cm aimanté au fond de chaque vitrine du musée, un par salle sur cette page. Celui-ci : <strong class="sans-coupure">{{ gardien.id }}</strong>, {{ gardien.emplacement }}.</dd>
      <dt>Pourquoi</dt><dd>Un musée qui expose 2006 à 2046 doit garder ses objets intacts pour 2046 : trop d’humidité, de chaleur ou de lumière les abîme. Nos souvenirs du futur sont fragiles, on les protège.</dd>
      <dt>Ce qu’il fait seul</dt><dd>Au-delà du seuil, il ferme les volets de la vitrine et lance la climatisation, jusqu’au retour sous le seuil moins une marge (hystérésis, pour ne pas clignoter). Si l’alerte dure une heure, il prévient l’astreinte.</dd>
      <dt>Fabrication</dt><dd>Boîtier imprimé en 3D au fablab, capteur de température et d’humidité, capteur de lumière, microcontrôleur basse consommation, module radio LoRa et pile lithium : une vingtaine d’euros de composants.</dd>
      <dt>Réseau</dt><dd>Une trame radio (LoRaWAN) toutes les 10 min, sur pile pour plusieurs années. Ici simulées : une trame toutes les 2 s.</dd>
      <dt>Données</dt><dd>Simulées (jumeau numérique) : cycle jour/nuit, dérive lente, bruit de mesure et pics, freinés par la régulation quand elle agit. Chaque salle est décalée, comme de vraies salles.</dd>
    </dl>
  </section>

  <details class="panneau historique">
    <summary>Les 10 dernières mesures de {{ gardien.id }} en tableau</summary>
    <div class="table-scroll">
      <table>
        <caption class="visually-hidden">Dix dernières mesures du boîtier {{ gardien.id }}, la plus récente en premier</caption>
        <thead>
          <tr><th scope="col">Heure simulée</th><th v-for="(cfg, cle) in MESURES" :key="cle" scope="col">{{ cfg.label }}</th></tr>
        </thead>
        <tbody>
          <tr v-for="l in lignesTableau" :key="l.t">
            <th scope="row">{{ heureSimulee(l.t) }}</th>
            <td v-for="(cfg, cle) in MESURES" :key="cle" :class="{ warn: l[cle] > cfg.seuil }">{{ fmt(cle, l[cle]) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <button type="button" class="secondary" @click="telecharger">Télécharger l’historique (CSV)</button>
  </details>
</template>
