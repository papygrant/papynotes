<script setup lang="ts">
// Les blocs affichés de la seed, sur deux colonnes de même largeur qui remplissent
// la page (largeur maximale fixe, centrée). Quand la fenêtre devient trop étroite,
// les deux colonnes s'empilent : d'abord les blocs de gauche, puis ceux de droite.
// Un bloc placé à la main garde sa colonne (seed.blockColumns) ; les autres vont
// dans la colonne la moins remplie. Si les blocs dépassent la hauteur de la
// fenêtre, ils sont réduits (zoom) pour tout voir sans faire défiler.
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from "vue";
import { BLOCKS, BLOCKS_BY_ID } from "../data/blocks";
import { moveBlockToColumn, notebook, showBlock } from "../stores/notebook";
import { draggedBlockId, layoutColumns } from "../stores/ui";
import { scrollToBlock } from "../ui/focus";
import NoteBlock from "./NoteBlock.vue";

const COLUMNS = 2;
/** En dessous de cette largeur (px), une seule colonne. */
const ONE_COLUMN_BELOW = 760;
/** Réduction la plus forte pour faire tenir les blocs en hauteur ; au-delà, on fait défiler. */
const MIN_ZOOM = 0.5;
/** Sous cette largeur de fenêtre (téléphone), pas de réduction : la page défile. */
const NO_ZOOM_BELOW = 700;
/** Largeur maximale de la zone des blocs (px), centrée. */
const MAX_WIDTH = 1400;

const shownBlocks = computed(() => notebook.seed.visibleBlocks.map(id => BLOCKS_BY_ID[id]).filter(Boolean));
const hiddenBlockItems = computed(() =>
  BLOCKS.filter(block => !notebook.seed.visibleBlocks.includes(block.id)).map(block => ({ label: block.title, value: block.id })));

// largeur de la fenêtre de travail
const container = ref<HTMLElement | null>(null);
const availableWidth = ref(window.innerWidth);
const zoom = ref(1);
let observer: ResizeObserver | null = null;
let fitting = false;

/** Cherche le zoom qui fait tenir les blocs dans la hauteur de la zone de travail. */
function fitHeight(main: HTMLElement, blocks: HTMLElement): void {
  if (fitting) return;
  fitting = true;
  const style = getComputedStyle(main);
  // marge de sécurité : marges des derniers éléments, arrondis
  const availableHeight = main.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - 12;
  const contentWidth = Math.min(MAX_WIDTH, main.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
  // réduit d'un facteur z, le bloc doit être 1/z fois plus large pour garder la largeur de la page
  const apply = (z: number) => { blocks.style.zoom = String(z); blocks.style.width = contentWidth / z + "px" };
  let z = 1;
  if (window.innerWidth >= NO_ZOOM_BELOW) {
    // la hauteur dépend de la largeur (le texte se replie) : quelques essais suffisent
    for (let attempt = 0; attempt < 6; attempt++) {
      apply(z);
      const height = blocks.getBoundingClientRect().height;
      if (height <= availableHeight + 1 && (z >= 1 || height > availableHeight - 4)) break;
      const next = Math.min(1, Math.max(MIN_ZOOM, z * availableHeight / height));
      if (Math.abs(next - z) < 0.004) break;
      z = next;
    }
  }
  apply(z);
  zoom.value = z;
  fitting = false;
}

onMounted(() => {
  const blocks = container.value, main = blocks?.parentElement;
  if (!blocks || !main) return;
  const measure = () => {
    availableWidth.value = main.clientWidth;
    fitHeight(main, blocks);
  };
  observer = new ResizeObserver(measure);
  observer.observe(main);
  // le contenu change aussi de hauteur (lignes ajoutées, blocs affichés)
  observer.observe(blocks.querySelector(".block-columns") as HTMLElement);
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
