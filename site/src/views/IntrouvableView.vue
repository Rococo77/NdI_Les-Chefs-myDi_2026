<script setup>
import { useRoute } from 'vue-router'
import SignalAnomalie from '../components/SignalAnomalie.vue'

const route = useRoute()
</script>

<template>
  <h1>Cette salle n’existe pas (encore)</h1>
  <p class="lead">Ce souvenir s’est effacé pendant le voyage retour. Peut-être sera-t-elle construite d’ici 2046.</p>
  <SignalAnomalie v-if="route.path === '/salles/oubliees'" cible="salle0" libelle="Cette salle devrait-elle exister ?" />
  <p><RouterLink to="/">Revenir au plan du musée</RouterLink></p>
</template>
