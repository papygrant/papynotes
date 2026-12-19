<script setup lang="ts">
// Recherche « Où est… » : liste les notes qui contiennent le texte (les lignes trouvées sont encadrées).
import { computed } from "vue";
import { MAX_SEARCH_RESULTS } from "../domain/search";
import { searchResults, ui } from "../stores/ui";

const shownResults = computed(() => searchResults.value.slice(0, MAX_SEARCH_RESULTS));
const hasQuery = computed(() => !!ui.searchQuery.trim());
</script>

<template>
  <div class="search-box relative ms-auto max-w-80 flex-[1_1_180px]">
    <UInput id="find" v-model="ui.searchQuery" type="search" size="sm" icon="i-lucide-search" placeholder="Où est… (objet, lieu, boss)"
      aria-label="Rechercher" class="w-full" @keydown.esc="ui.searchQuery = ''" />
    <div id="found" aria-live="polite" :class="hasQuery ? 'absolute inset-x-0 top-[calc(100%+4px)] max-h-[60vh] overflow-auto rounded-lg border border-default bg-elevated px-2.5 py-1.5 shadow-xl' : 'hidden'">
      <template v-if="hasQuery">
        <div v-for="(result, index) in shownResults" :key="index" class="border-t border-default py-1 first:border-t-0">{{ result.label }}</div>
        <div v-if="!shownResults.length" class="py-1">Rien de noté pour « {{ ui.searchQuery.trim() }} ».</div>
      </template>
    </div>
  </div>
</template>
