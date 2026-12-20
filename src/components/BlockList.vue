<script setup lang="ts">
// Les blocs affichés de la seed : les blocs larges (Path) en haut, à la largeur de
// leur contenu, puis les autres en colonnes de même largeur, et le menu
// « + Ajouter un bloc… ». Un bloc placé à la main garde sa colonne (seed.blockColumns).
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from "vue";
import { BLOCKS, BLOCKS_BY_ID } from "../data/blocks";
import { moveBlockToColumn, notebook, showBlock } from "../stores/notebook";
import { draggedBlockId, layoutColumns } from "../stores/ui";
import { BLOCK_GAP, naturalBlockWidth } from "../ui/blockLayout";
import { scrollToBlock } from "../ui/focus";
import NoteBlock from "./NoteBlock.vue";

const shownBlocks = computed(() => notebook.seed.visibleBlocks.map(id => BLOCKS_BY_ID[id]).filter(Boolean));
const wideBlocks = computed(() => shownBlocks.value.filter(block => block.fullWidth));
const columnBlocks = computed(() => shownBlocks.value.filter(block => !block.fullWidth));
const hiddenBlockItems = computed(() =>
  BLOCKS.filter(block => !notebook.seed.visibleBlocks.includes(block.id)).map(block => ({ label: block.title, value: block.id })));

// largeur commune : celle du plus large bloc en colonne
const blockWidth = computed(() =>
  Math.max(0, ...columnBlocks.value.map(block => naturalBlockWidth(block, notebook.seed.twoPlayers, notebook.library.customOptions, notebook.seed.rowsByBlock[block.id] || []))));

// nombre de colonnes qui tiennent dans la largeur disponible
const container = ref<HTMLElement | null>(null);
const availableWidth = ref(window.innerWidth);
let observer: ResizeObserver | null = null;
onMounted(() => {
  const main = container.value?.parentElement;
  if (!main) return;
  const measure = () => {
    const style = getComputedStyle(main);
    availableWidth.value = main.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  };
  observer = new ResizeObserver(measure);
  observer.observe(main);
  measure();
});
onBeforeUnmount(() => observer?.disconnect());
const columnCount = computed(() => Math.max(1, Math.floor((availableWidth.value + BLOCK_GAP) / (blockWidth.value + BLOCK_GAP))));

// colonne de chaque bloc : celle choisie à la main, sinon à tour de rôle
const columns = computed(() => {
  const result = Array.from({ length: columnCount.value }, () => [] as typeof columnBlocks.value);
  columnBlocks.value.forEach((block, index) => {
    const chosen = notebook.seed.blockColumns[block.id];
    result[Math.min(chosen ?? index % columnCount.value, columnCount.value - 1)].push(block);
  });
  return result;
});
watchEffect(() => {
  const layout: Record<string, number> = {};
  columns.value.forEach((blocks, column) => blocks.forEach(block => { layout[block.id] = column }));
  layoutColumns.value = layout;
});

// lâcher un bloc dans le vide d'une colonne : il va en bas de cette colonne
const dropColumn = ref(-1);
watchEffect(() => { if (!draggedBlockId.value) dropColumn.value = -1 });
function onColumnDragOver(event: DragEvent, column: number) {
  if (!draggedBlockId.value) return;
  event.preventDefault();
  dropColumn.value = column;
}
function onColumnDrop(event: DragEvent, column: number) {
  event.preventDefault();
  dropColumn.value = -1;
  const moved = draggedBlockId.value;
  draggedBlockId.value = "";
  if (moved && !BLOCKS_BY_ID[moved]?.fullWidth) moveBlockToColumn(moved, column, layoutColumns.value);
}

function addBlock(blockId: string) {
  showBlock(blockId, true);
  scrollToBlock(blockId);
}
</script>

<template>
  <div ref="container" class="blocks" id="blocks" :style="{ '--block-width': blockWidth + 'px' }">
    <NoteBlock v-for="block in wideBlocks" :key="block.id" :block="block" :seed="notebook.seed" />
    <div class="block-columns">
      <div v-for="(blocks, column) in columns" :key="column" class="block-column" :class="{ 'drop-target': dropColumn === column }"
        @dragover="onColumnDragOver($event, column)" @dragleave="dropColumn = -1" @drop="onColumnDrop($event, column)">
        <NoteBlock v-for="block in blocks" :key="block.id" :block="block" :seed="notebook.seed" />
      </div>
    </div>
    <div v-if="hiddenBlockItems.length" class="add-block">
      <!-- toujours vide : le choix ajoute le bloc -->
      <USelect id="addBlock" :model-value="undefined" :items="hiddenBlockItems" placeholder="+ Ajouter un bloc…" size="sm" color="neutral"
        variant="soft" class="w-56" aria-label="Ajouter un bloc" @update:model-value="addBlock($event as string)" />
    </div>
  </div>
</template>
