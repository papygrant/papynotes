<script setup lang="ts">
// Un bloc de notes : titre, boutons, en-têtes de colonnes et lignes (ou texte libre).
import { computed } from "vue";
import type { BlockDefinition, Seed } from "../domain/types";
import { addRow, showBlock, typeSeedText } from "../stores/notebook";
import { focusCell } from "../ui/focus";
import NoteRowView from "./NoteRowView.vue";

const props = defineProps<{ block: BlockDefinition; seed: Seed }>();

const rows = computed(() => props.seed.rowsByBlock[props.block.id] || []);
const gridColumns = computed(() =>
  props.block.columns.map(column => (column.source === "ITEM" ? "36px" : `minmax(0,${column.width}fr)`)).join(" ")
  + (props.seed.twoPlayers ? " minmax(0,.55fr)" : "") + " auto");

function addRowAndFocus() {
  const rowId = addRow(props.block.id);
  focusCell(rowId, undefined, { scroll: true });
}
</script>

<template>
  <section class="block" :class="{ wide: block.fullWidth }" :id="'b-' + block.id">
    <div class="bh">
      <h2>{{ block.title }}</h2>
      <button v-if="!block.isFreeText" title="Ajouter une ligne" @click="addRowAndFocus">+ Ligne</button>
      <button title="Retirer ce bloc" :aria-label="'Retirer le bloc ' + block.title" @click="showBlock(block.id, false)">✕</button>
    </div>
    <textarea v-if="block.isFreeText" id="notes" placeholder="Routing, trucs à vérifier…" :value="seed.freeNotes"
      @input="typeSeedText('freeNotes', ($event.target as HTMLTextAreaElement).value)"></textarea>
    <template v-else>
      <div v-if="rows.length" class="cols" :style="{ gridTemplateColumns: gridColumns }">
        <span v-for="column in block.columns" :key="column.key">{{ column.label }}</span>
        <span v-if="seed.twoPlayers">Joueur</span>
        <span style="width:58px"></span>
      </div>
      <div class="rows">
        <NoteRowView v-for="row in rows" :key="row.id" :block="block" :row="row" :grid-columns="gridColumns" :two-players="seed.twoPlayers" />
        <p v-if="!rows.length" class="empty">Aucune ligne.</p>
      </div>
    </template>
  </section>
</template>
