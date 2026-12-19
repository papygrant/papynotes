<script setup lang="ts">
// Les blocs affichés de la seed, puis le menu « + Ajouter un bloc… ».
import { computed } from "vue";
import { BLOCKS } from "../data/blocks";
import { notebook, showBlock } from "../stores/notebook";
import { scrollToBlock } from "../ui/focus";
import NoteBlock from "./NoteBlock.vue";

import { BLOCKS_BY_ID } from "../data/blocks";
const visibleBlocks = computed(() => notebook.seed.visibleBlocks.map(id => BLOCKS_BY_ID[id]).filter(Boolean));
const hiddenBlockItems = computed(() =>
  BLOCKS.filter(block => !notebook.seed.visibleBlocks.includes(block.id)).map(block => ({ label: block.title, value: block.id })));

function addBlock(blockId: string) {
  showBlock(blockId, true);
  scrollToBlock(blockId);
}
</script>

<template>
  <div class="blocks" id="blocks">
    <NoteBlock v-for="block in visibleBlocks" :key="block.id" :block="block" :seed="notebook.seed" />
    <div v-if="hiddenBlockItems.length" class="add-block">
      <!-- toujours vide : le choix ajoute le bloc -->
      <USelect id="addBlock" :model-value="undefined" :items="hiddenBlockItems" placeholder="+ Ajouter un bloc…" size="sm" color="neutral"
        variant="soft" class="w-56" aria-label="Ajouter un bloc" @update:model-value="addBlock($event as string)" />
    </div>
  </div>
</template>
