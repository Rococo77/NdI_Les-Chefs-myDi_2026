<script setup>
import { computed, ref } from 'vue'
import { SALLES, OEUVRES } from '../data/salles.js'
import { LETTRE } from '../data/recit.js'
import GravurePicto from '../components/GravurePicto.vue'
import MiroirWebb from '../components/MiroirWebb.vue'
import { useDetective } from '../composables/useDetective.js'
import { oeuvreDuJour } from '../lib/collection.js'
import { useCarnet } from '../composables/useCarnet.js'
import { usePrologue } from '../composables/usePrologue.js'
import { useEnquete } from '../composables/useEnquete.js'
import { ANOMALIES, INDICES, phrase, prochainIndice } from '../lib/enquete.js'
import { signaler } from '../composables/useMascotte.js'
import { useStoredGlobal } from '../composables/useStored.js'

// Même chiffre que la page de visite, corrections acceptées comprises.
const { affichees: places } = useDetective()
const duJour = oeuvreDuJour(OEUVRES, new Date())
const carnet = useCarnet()
const { rejouer } = usePrologue()
const enquete = useEnquete()
// Indices à la demande : Mnémo dit où chercher la prochaine faille, jamais ce qu'elle est.
const indicesPris = useStoredGlobal('enquete.indices', 0)
// Chaque faille rend un mot ; la salle oubliée, une fois signalée, rejoint le compte des salles.
const mots = computed(() => phrase(enquete.trouvees.value))
const salle0 = computed(() => enquete.trouvees.value.includes('salle0'))
const indice = ref('')
function demanderIndice () {
  const id = prochainIndice(enquete.trouvees.value)
  if (!id) return
  indicesPris.value++
  indice.value = INDICES[id]
  signaler('indice', `Un indice : ${INDICES[id]}`, 2)
}
const souvenirsDe = s => OEUVRES.filter(o => o.salle === s && o.futur)
const ravivesDe = s => souvenirsDe(s).filter(o => carnet.estSauve(o.id)).length
const lettre = ref(null)

const FRISE = [
  { an: 2006, quoi: 'Le point de départ' },
  { an: 2016, quoi: 'Archives vérifiées' },
  { an: 2026, quoi: 'Aujourd’hui', maintenant: true },
  { an: 2036, quoi: 'Souvenirs rapportés', futur: true },
  { an: 2046, quoi: 'Ce que nous avons vu', futur: true }
]
</script>

<template>
  <section class="scene" aria-labelledby="titre-accueil">
    <div class="scene-texte">
      <p class="horodatage">Jeudi 3 décembre 2026, 16 h 39</p>
      <h1 id="titre-accueil">Tu reviens de 2046. Tes souvenirs s’effacent.</h1>
      <p class="lead">
        Une requête absurde à une IA, et te voilà projeté vingt ans plus tard, dans un monde qui a appris à vivre
        intelligemment. Tu en es revenu les yeux pleins d’images, mais elles se brouillent déjà. Ce musée est ta seule
        chance de les transmettre : {{ SALLES.length + (salle0 ? 1 : 0) }} salles ouvertes à toutes et à tous, de 2006 à 2046.
      </p>
      <div class="actions">
        <RouterLink class="btn" to="/immersion">Entrer dans le musée en 3D</RouterLink>
        <RouterLink class="btn secondary" to="/salles/sante">Visite classique</RouterLink>
        <button type="button" class="secondary" @click="rejouer">Revivre le voyage</button>
      </div>
    </div>
    <div class="portail" aria-hidden="true">
      <div class="anneau" />
      <div class="coeur" />
      <span class="flotte f1"><GravurePicto nom="lune" /></span>
      <span class="flotte f2"><GravurePicto nom="fusion" /></span>
      <span class="flotte f3"><GravurePicto nom="crispr" /></span>
    </div>
  </section>

  <ol class="frise" aria-label="Période couverte par le musée">
    <li v-for="p in FRISE" :key="p.an" :class="{ maintenant: p.maintenant, futur: p.futur }" :aria-current="p.maintenant ? 'date' : undefined">
      <span class="an">{{ p.an }}</span>
      <span class="quoi">{{ p.quoi }}</span>
    </li>
  </ol>

  <section aria-labelledby="titre-parcours">
    <h2 id="titre-parcours">Le parcours</h2>
    <p class="intro">Chaque salle garde deux souvenirs du futur sur le point de disparaître. Retrouve-les tous.</p>
    <ol class="parcours">
      <li v-for="(s, i) in SALLES" :key="s.id" class="etape">
        <div class="medaillon"><GravurePicto :nom="s.embleme" /></div>
        <p class="numero">Salle {{ i + 1 }}</p>
        <h3><RouterLink :to="`/salles/${s.id}`">{{ s.nom }}</RouterLink></h3>
        <p>{{ s.accroche }}</p>
        <p class="progression" :class="{ complet: ravivesDe(s) === souvenirsDe(s).length }">
          {{ ravivesDe(s) }} / {{ souvenirsDe(s).length }} souvenirs ravivés
        </p>
      </li>
      <li class="etape oubliee">
        <div class="medaillon"><GravurePicto nom="oubliees" /></div>
        <p class="numero">Salle 0<span v-if="salle0" class="restaure">retrouvée</span></p>
        <h3><RouterLink to="/salles/oubliees">Les réussites oubliées</RouterLink></h3>
        <p>Ce qui aurait dû marcher, et dont personne ne se souvient.</p>
      </li>
    </ol>
  </section>

  <section class="memoire" aria-labelledby="titre-carnet">
    <div class="fiole" aria-hidden="true" :style="{ '--niveau': carnet.nombre.value / carnet.total }">
      <span class="liquide" />
    </div>
    <div>
      <h2 id="titre-carnet">Ta fiole de mémoire</h2>
      <p class="lead">
        <span class="chiffre">{{ carnet.nombre.value }}</span> sur {{ carnet.total }}
        {{ carnet.nombre.value > 1 ? 'souvenirs du futur ravivés' : 'souvenir du futur ravivé' }}.
      </p>
      <template v-if="carnet.nombre.value === carnet.total">
        <p>Tous les souvenirs sont revenus. Quelqu’un t’a écrit depuis 2046.</p>
        <button type="button" @click="lettre.showModal()">Lire la lettre de 2046</button>
      </template>
      <template v-else>
        <p>Chaque souvenir ravivé remplit la fiole. Quand elle sera pleine, un message t’attend.</p>
        <RouterLink to="/collection?periode=futur">Retrouver ceux qui s’effacent</RouterLink>
      </template>
    </div>
  </section>

  <section class="enquete" aria-labelledby="titre-enquete">
    <h2 id="titre-enquete">Ton carnet d’enquête</h2>
    <p class="lead"><span class="chiffre">{{ enquete.nombre.value }}</span> sur {{ enquete.total }} failles de mémoire consignées.</p>
    <p>Le voyage a laissé des traces : des détails se contredisent, d’autres manquent. Quand quelque chose cloche sur un cartel, en salle ou en 3D, signale-le. Certaines failles se cachent hors des cadres.</p>
    <div v-if="enquete.nombre.value < enquete.total" class="indice">
      <button type="button" class="secondary" @click="demanderIndice">Demander un indice à Mnémo</button>
      <p v-if="indice" class="indice-texte">{{ indice }}</p>
      <p v-if="indicesPris" class="discret">Indices demandés : {{ indicesPris }}</p>
    </div>
    <p class="fragments">
      <span class="visually-hidden">Phrase de mémoire, un mot par faille :</span>
      <span v-for="(m, k) in mots" :key="k" :class="{ manque: !m }">{{ m ?? '…' }}</span>
    </p>
    <ol v-if="enquete.nombre.value" class="failles">
      <li v-for="id in enquete.trouvees.value" :key="id">{{ ANOMALIES[id] }}</li>
    </ol>
    <div v-if="enquete.nombre.value === enquete.total" class="epilogue">
      <p><strong>Enquête bouclée.</strong> Chaque faille est réparée là où tu l’as trouvée.</p>
      <p>En 2046, personne ne m’a dit que l’avenir était écrit. On m’a montré des archives, des mesures, des preuves recoupées. Les réussites que tu as vues ici ont tenu parce que quelqu’un a vérifié avant d’y croire. C’est ce que tu viens de faire.</p>
    </div>
  </section>

  <section aria-labelledby="titre-jour">
    <h2 id="titre-jour">Aujourd’hui au musée</h2>
    <ul class="services">
      <li :class="{ futur: duJour.futur }">
        <div class="medaillon petit"><GravurePicto v-if="duJour.picto" :nom="duJour.picto" /><MiroirWebb v-else /></div>
        <div>
          <h3>La vitrine éphémère</h3>
          <p>Aujourd’hui seulement : {{ duJour.titre }} ({{ duJour.annee }}).</p>
          <RouterLink :to="`/salles/${duJour.salle.id}#${duJour.id}`">Voir l’œuvre du jour</RouterLink>
        </div>
      </li>
      <li>
        <div class="medaillon petit"><GravurePicto nom="billet" /></div>
        <div>
          <h3>Visite guidée de 15 h</h3>
          <p><span class="chiffre">{{ places }}</span> places restantes</p>
          <RouterLink to="/visite">Réserver ou vérifier ce chiffre</RouterLink>
        </div>
      </li>
      <li>
        <div class="medaillon petit"><GravurePicto nom="capteur" /></div>
        <div>
          <h3>Laboratoire de conservation</h3>
          <p>Un capteur veille sur l’air des vitrines, en direct.</p>
          <RouterLink to="/labo">Voir les mesures</RouterLink>
        </div>
      </li>
      <li>
        <div class="medaillon petit"><GravurePicto nom="chiffrement" /></div>
        <div>
          <h3>La vitrine verrouillée</h3>
          <p>Trois énigmes de cybersécurité gardent le Grand Patch.</p>
          <RouterLink to="/salles/numerique#escape">Tenter d’ouvrir la vitrine</RouterLink>
        </div>
      </li>
    </ul>
  </section>

  <dialog ref="lettre" class="lettre" aria-labelledby="lettre-titre">
    <p class="horodatage">Reçue le 3 décembre 2026, envoyée en 2046</p>
    <h2 id="lettre-titre">Lettre de 2046</h2>
    <p v-for="(ligne, i) in LETTRE" :key="i">{{ ligne }}</p>
    <p class="signature">Toi, dans vingt ans</p>
    <button type="button" @click="lettre.close()">Fermer la lettre</button>
  </dialog>
</template>
