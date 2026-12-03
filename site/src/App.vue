<script setup>
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import MascotteMnemo from './components/MascotteMnemo.vue'
import HorlogeMusee from './components/HorlogeMusee.vue'

const LIENS = [
  { to: '/', label: 'Accueil' },
  { to: '/collection', label: 'Collection' },
  { to: '/visite', label: 'Visite guidée' },
  { to: '/labo', label: 'Laboratoire' },
  { to: '/mentions', label: 'Mentions' }
]

// Accessibilité : après chaque navigation, le focus va au contenu (lecteurs d'écran informés du changement).
const main = ref(null)
const router = useRouter()
let premiere = true
router.afterEach(async () => {
  if (premiere) { premiere = false; return }
  await nextTick()
  main.value?.focus()
})
</script>

<template>
  <a class="skip-link" href="#contenu">Aller au contenu</a>
  <header class="site-header">
    <div class="bar">
      <RouterLink class="brand" to="/">Musée des réussites de l’Humanité<small>Collections 2006 – 2046</small></RouterLink>
      <nav class="nav" aria-label="Navigation principale">
        <ul>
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
      <HorlogeMusee />
      <span>Nuit de l’Info 2026 · équipe Les Chefs myDi** · <RouterLink to="/mentions">Mentions légales</RouterLink></span>
    </div>
  </footer>
  <MascotteMnemo />
</template>
