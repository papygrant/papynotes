<script setup lang="ts">
// Les blocs affichés de la seed, puis le menu « + Ajouter un bloc… ».
import { computed } from "vue";
import { BLOCKS } from "../data/blocks";
import { notebook, showBlock } from "../stores/notebook";
import { scrollToBlock } from "../ui/focus";
import NoteBlock from "./NoteBlock.vue";

const visibleBlocks = computed(() => BLOCKS.filter(block => notebook.seed.visibleBlocks.includes(block.id)));
const hiddenBlocks = computed(() => BLOCKS.filter(block => !notebook.seed.visibleBlocks.includes(block.id)));

function addBlock(event: Event) {
  const select = event.target as HTMLSelectElement, blockId = select.value;
  if (!blockId) return;
  select.value = "";
  showBlock(blockId, true);
  scrollToBlock(blockId);
}
</script>

<template>
  <div class="blocks" id="blocks">
    <NoteBlock v-for="block in visibleBlocks" :key="block.id" :block="block" :seed="notebook.seed" />
    <div v-if="hiddenBlocks.length" class="addb">
      <select id="addBlock" aria-label="Ajouter un bloc" @change="addBlock">
        <option value="">+ Ajouter un bloc…</option>
        <option v-for="block in hiddenBlocks" :key="block.id" :value="block.id">{{ block.title }}</option>
      </select>
    </div>
  </div>
</template>
