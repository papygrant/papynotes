<script setup lang="ts">
// Un bloc de notes : titre, boutons, en-têtes de colonnes et lignes (ou texte libre).
import { computed } from "vue";
import type { BlockDefinition, Seed } from "../domain/types";
import { addRow, showBlock, typeSeedText } from "../stores/notebook";
import { focusCell } from "../ui/focus";
import NoteRowView from "./NoteRowView.vue";

const props = defineProps<{ block: BlockDefinition; seed: Seed }>();

const ITEM_COLUMN_WIDTH = "36px";
const rows = computed(() => props.seed.rowsByBlock[props.block.id] || []);
const gridColumns = computed(() =>
  props.block.columns.map(column => (column.source === "ITEM" ? ITEM_COLUMN_WIDTH : `minmax(0,${column.width}fr)`)).join(" ")
  + (props.seed.twoPlayers ? " minmax(0,.55fr)" : "") + " auto");

function addRowAndFocus() {
  const rowId = addRow(props.block.id);
  focusCell(rowId, undefined, { scroll: true });
}
</script>

<template>
  <section class="note-block" :class="{ wide: block.fullWidth }" :id="'b-' + block.id">
    <div class="mb-1 flex items-center gap-1.5">
      <h2 class="flex-1 text-[17px]">{{ block.title }}</h2>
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
        <span class="w-[58px]"></span>
      </div>
      <div class="rows">
        <NoteRowView v-for="row in rows" :key="row.id" :block="block" :row="row" :grid-columns="gridColumns" :two-players="seed.twoPlayers" />
        <p v-if="!rows.length" class="p-0.5 text-muted">Aucune ligne.</p>
      </div>
    </template>
  </section>
</template>
