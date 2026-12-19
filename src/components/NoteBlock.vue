<script setup lang="ts">
// Un bloc de notes : titre, boutons, en-têtes de colonnes et lignes (ou texte libre).
import { computed, ref } from "vue";
import type { BlockDefinition, Seed } from "../domain/types";
import { addRow, moveBlock, notebook, showBlock, typeSeedText } from "../stores/notebook";
import { gridTemplate, naturalBlockWidth } from "../ui/blockLayout";
import { draggedBlockId, layoutColumns } from "../stores/ui";
import { focusCell } from "../ui/focus";
import NoteRowView from "./NoteRowView.vue";

const props = defineProps<{ block: BlockDefinition; seed: Seed }>();

const rows = computed(() => props.seed.rowsByBlock[props.block.id] || []);
const gridColumns = computed(() => gridTemplate(props.block, props.seed.twoPlayers, notebook.library.customOptions));
const blockWidth = computed(() => props.block.fullWidth ? naturalBlockWidth(props.block, props.seed.twoPlayers, notebook.library.customOptions) + "px" : undefined);

// déplacer un bloc : maintenir son titre et le lâcher sur un autre bloc
const dropHere = ref(false);
function onDragStart(event: DragEvent) {
  draggedBlockId.value = props.block.id;
  event.dataTransfer?.setData("text/plain", props.block.id);
  if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
}
function onDragOver(event: DragEvent) {
  if (!draggedBlockId.value || draggedBlockId.value === props.block.id) return;
  event.preventDefault();
  dropHere.value = true;
}
function onDrop(event: DragEvent) {
  event.preventDefault();
  event.stopPropagation();
  dropHere.value = false;
  if (draggedBlockId.value && draggedBlockId.value !== props.block.id) moveBlock(draggedBlockId.value, props.block.id, layoutColumns.value);
  draggedBlockId.value = "";
}

function addRowAndFocus() {
  const rowId = addRow(props.block.id);
  focusCell(rowId, undefined, { scroll: true });
}
</script>

<template>
  <section class="note-block" :class="{ wide: block.fullWidth, 'drop-target': dropHere, dragging: draggedBlockId === block.id }" :id="'b-' + block.id"
    :style="{ width: blockWidth }" @dragover="onDragOver" @dragleave="dropHere = false" @drop="onDrop">
    <div class="mb-1 flex items-center gap-1.5">
      <h2 class="block-handle flex-1 text-[17px]" draggable="true" title="Maintenir et glisser pour déplacer le bloc"
        @dragstart="onDragStart" @dragend="draggedBlockId = ''">{{ block.title }}</h2>
      <UButton v-if="!block.isFreeText" label="Ligne" icon="i-lucide-plus" size="xs" color="neutral" variant="soft" title="Ajouter une ligne"
        @click="addRowAndFocus" />
      <UButton icon="i-lucide-x" size="xs" color="neutral" variant="ghost" title="Retirer ce bloc" :aria-label="'Retirer le bloc ' + block.title"
        @click="showBlock(block.id, false)" />
    </div>
    <UTextarea v-if="block.isFreeText" id="notes" :model-value="seed.freeNotes" placeholder="Routing, trucs à vérifier…" :rows="3" autoresize
      class="w-full" @update:model-value="typeSeedText('freeNotes', String($event))" />
    <template v-else>
      <div v-if="rows.length" class="cols" :style="{ gridTemplateColumns: gridColumns }">
        <span v-for="column in block.columns" :key="column.key">{{ column.label }}</span>
        <span v-if="seed.twoPlayers">Joueur</span>
      </div>
      <div class="rows">
        <NoteRowView v-for="row in rows" :key="row.id" :block="block" :row="row" :grid-columns="gridColumns" :two-players="seed.twoPlayers" />
        <p v-if="!rows.length" class="p-0.5 text-muted">Aucune ligne.</p>
      </div>
    </template>
  </section>
</template>
