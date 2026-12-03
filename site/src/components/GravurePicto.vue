<script setup>
import { PICTOS } from '../data/pictos.js'

// Gravure décorative : le titre de l'œuvre la décrit déjà (RGAA 1.2, image de décoration ignorée).
defineProps({ nom: { type: String, required: true } })
</script>

<template>
  <svg class="gravure" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path :d="PICTOS[nom]" />
  </svg>
</template>
