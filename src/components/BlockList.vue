<script setup lang="ts">
// Les blocs affichés de la seed, sur deux colonnes de même largeur qui remplissent
// la page (largeur maximale fixe, centrée). Quand la fenêtre devient trop étroite,
// les deux colonnes s'empilent : d'abord les blocs de gauche, puis ceux de droite.
// Un bloc placé à la main garde sa colonne (seed.blockColumns) ; les autres vont
// dans la colonne la moins remplie.
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from "vue";
import { BLOCKS, BLOCKS_BY_ID } from "../data/blocks";
import { moveBlockToColumn, notebook, showBlock } from "../stores/notebook";
import { draggedBlockId, layoutColumns } from "../stores/ui";
import { scrollToBlock } from "../ui/focus";
import NoteBlock from "./NoteBlock.vue";

const COLUMNS = 2;
/** En dessous de cette largeur (px), une seule colonne. */
const ONE_COLUMN_BELOW = 1000;

const shownBlocks = computed(() => notebook.seed.visibleBlocks.map(id => BLOCKS_BY_ID[id]).filter(Boolean));
const hiddenBlockItems = computed(() =>
  BLOCKS.filter(block => !notebook.seed.visibleBlocks.includes(block.id)).map(block => ({ label: block.title, value: block.id })));

// largeur de la fenêtre de travail
const container = ref<HTMLElement | null>(null);
const availableWidth = ref(window.innerWidth);
let observer: ResizeObserver | null = null;
onMounted(() => {
  const main = container.value?.parentElement;
  if (!main) return;
  const measure = () => { availableWidth.value = main.clientWidth };
  observer = new ResizeObserver(measure);
  observer.observe(main);
  measure();
});
onBeforeUnmount(() => observer?.disconnect());
const stacked = computed(() => availableWidth.value < ONE_COLUMN_BELOW);

// colonne de chaque bloc (toujours calculée sur deux colonnes)
const columns = computed(() => {
  const result = Array.from({ length: COLUMNS }, () => [] as typeof shownBlocks.value);
  const weight = Array(COLUMNS).fill(0);
  for (const block of shownBlocks.value) {
    const chosen = notebook.seed.blockColumns[block.id];
    const column = chosen !== undefined ? Math.min(chosen, COLUMNS - 1) : weight.indexOf(Math.min(...weight));
    result[column].push(block);
    // poids approximatif : en-tête + lignes
    weight[column] += 2 + (block.isFreeText ? 3 : (notebook.seed.rowsByBlock[block.id] || []).length);
  }
  return result;
});
watchEffect(() => {
  const layout: Record<string, number> = {};
  columns.value.forEach((blocks, column) => blocks.forEach(block => { layout[block.id] = column }));
  layoutColumns.value = layout;
});
// à l'écran : deux colonnes, ou une seule qui les met bout à bout
const shownColumns = computed(() => (stacked.value ? [columns.value.flat()] : columns.value));

// lâcher un bloc dans le vide d'une colonne : il va en bas de cette colonne
const dropColumn = ref(-1);
watchEffect(() => { if (!draggedBlockId.value) dropColumn.value = -1 });
function onColumnDragOver(event: DragEvent, column: number) {
  if (!draggedBlockId.value || stacked.value) return;
  event.preventDefault();
  dropColumn.value = column;
}
function onColumnDrop(event: DragEvent, column: number) {
  event.preventDefault();
  dropColumn.value = -1;
  const moved = draggedBlockId.value;
  draggedBlockId.value = "";
  if (moved && !stacked.value) moveBlockToColumn(moved, column, layoutColumns.value);
}

function addBlock(blockId: string) {
  showBlock(blockId, true);
  scrollToBlock(blockId);
}
</script>

<template>
  <div ref="container" class="blocks" id="blocks">
    <div class="block-columns" :class="{ stacked }">
      <div v-for="(blocks, column) in shownColumns" :key="column" class="block-column" :class="{ 'drop-target': dropColumn === column }"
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
