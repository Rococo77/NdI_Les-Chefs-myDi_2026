<script setup>
import { ref, nextTick, defineAsyncComponent } from 'vue'
import { useRouter } from 'vue-router'
import MascotteMnemo from './components/MascotteMnemo.vue'
import HorlogeMusee from './components/HorlogeMusee.vue'
import SignalAnomalie from './components/SignalAnomalie.vue'
import { usePrologue } from './composables/usePrologue.js'

const PrologueVoyage = defineAsyncComponent(() => import('./components/PrologueVoyage.vue'))

const LIENS = [
  { to: '/', label: 'Accueil' },
  { to: '/immersion', label: 'Musée en 3D' },
  { to: '/collection', label: 'Collection' },
  { to: '/visite', label: 'Visite guidée' },
  { to: '/labo', label: 'Laboratoire' },
  { to: '/mentions', label: 'Mentions' }
]

// Accessibilité : après chaque navigation, le focus va au contenu (lecteurs d'écran informés du changement).
const main = ref(null)
const router = useRouter()
let premiere = true
const prologue = usePrologue()
// Menu burger (petits écrans) : refermé à chaque navigation et par Échap.
const menu = ref(false)
const burger = ref(null)
function echap (e) {
  if (e.key !== 'Escape' || !menu.value) return
  menu.value = false
  burger.value?.focus()
}
router.afterEach(async to => {
  menu.value = false
  if (premiere) {
    premiere = false
    // Première visite de l'accueil : le voyage commence.
    if (to.name === 'accueil' && !prologue.vu.value) prologue.ouvert.value = true
    return
  }
  await nextTick()
  main.value?.focus()
})
</script>

<template>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  <header class="site-header">
    <div class="bar">
      <RouterLink class="brand" to="/">Musée des réussites de l’Humanité<small>Collections 2006 – 2046</small></RouterLink>
      <nav class="nav" :class="{ ouvert: menu }" aria-label="Navigation principale" @keydown="echap">
        <button ref="burger" type="button" class="burger" :aria-expanded="menu" aria-controls="menu-principal" @click="menu = !menu">
          <span class="burger-traits" aria-hidden="true"><span /><span /><span /></span>
          Menu
        </button>
        <ul id="menu-principal">
          <li v-for="l in LIENS" :key="l.to"><RouterLink :to="l.to">{{ l.label }}</RouterLink></li>
        </ul>
      </nav>
    </div>
  </header>
  <main id="contenu" ref="main" tabindex="-1">
    <RouterView />
  </main>
  <footer class="site-footer">
    <div class="bar">
      <div class="horloge"><HorlogeMusee /> <SignalAnomalie cible="horloge" libelle="Cette date cloche ?" /></div>
      <span>Nuit de l’Info 2026 · équipe Les Chefs myDi** · <RouterLink to="/mentions">Mentions légales</RouterLink></span>
    </div>
  </footer>
  <MascotteMnemo />
  <PrologueVoyage v-if="prologue.ouvert.value" />
</template>
