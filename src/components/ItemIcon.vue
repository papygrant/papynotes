<script setup lang="ts">
// Icône d'un objet : sprite s'il existe, sinon pictogramme dessiné.
import { computed } from "vue";
import { pictogramSvg, spriteUrl } from "../data/itemIcons";

const props = defineProps<{ item: string }>();
const sprite = computed(() => spriteUrl(props.item));
// les pictogrammes viennent de data/itemIcons.ts (jamais d'une saisie) : v-html est sûr
const pictogram = computed(() => (sprite.value ? null : pictogramSvg(props.item)));
</script>

<template>
  <img v-if="sprite" :src="sprite" alt="" width="24" height="24" style="object-fit:contain">
  <svg v-else-if="pictogram" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" v-html="pictogram"></svg>
</template>
