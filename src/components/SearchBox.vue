<script setup lang="ts">
// Recherche « Où est… » : liste les notes qui contiennent le texte (les lignes trouvées sont encadrées).
import { computed } from "vue";
import { MAX_SEARCH_RESULTS } from "../domain/search";
import { searchResults, ui } from "../stores/ui";

const shownResults = computed(() => searchResults.value.slice(0, MAX_SEARCH_RESULTS));
const hasQuery = computed(() => !!ui.searchQuery.trim());
</script>

<template>
  <div id="findBox">
    <input id="find" v-model="ui.searchQuery" type="search" placeholder="Où est… (objet, lieu, boss)" aria-label="Rechercher"
      @keydown.esc="ui.searchQuery = ''">
    <div id="found" aria-live="polite"><template v-if="hasQuery">
      <div v-for="(result, index) in shownResults" :key="index">{{ result.label }}</div>
      <div v-if="!shownResults.length">Rien de noté pour « {{ ui.searchQuery.trim() }} ».</div>
    </template></div>
  </div>
</template>
