<script setup>
import { useRoute } from 'vue-router'
import SignalAnomalie from '../components/SignalAnomalie.vue'
import { useEnquete } from '../composables/useEnquete.js'

const route = useRoute()
const { trouvees } = useEnquete()
</script>

<template>
  <template v-if="route.path === '/salles/oubliees' && trouvees.includes('salle0')">
    <h1>Salle 0 : les réussites oubliées</h1>
    <p class="lead">Tu as remarqué qu’elle manquait au compte : elle existe de nouveau. Elle attend ce qui aurait dû marcher et dont personne ne se souvient. À toi de la remplir.</p>
  </template>
  <template v-else>
    <h1>Cette salle n’existe pas (encore)</h1>
    <p class="lead">Ce souvenir s’est effacé pendant le voyage retour. Peut-être sera-t-elle construite d’ici 2046.</p>
  </template>
  <SignalAnomalie v-if="route.path === '/salles/oubliees'" cible="salle0" libelle="Cette salle devrait-elle exister ?" />
  <p><RouterLink to="/">Revenir au plan du musée</RouterLink></p>
</template>
