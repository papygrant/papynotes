<script setup lang="ts">
// Menu déroulant d'une cellule, avec « — » (vide) et « Autre (texte libre)… ».
import { computed } from "vue";
import { FREE_TEXT_CHOICE, isGrouped, listContains, optionsFor } from "../domain/options";
import { notebook } from "../stores/notebook";

const props = defineProps<{ source: string; value: string }>();
const emit = defineEmits<{ choose: [value: string] }>();

const options = computed(() => optionsFor(props.source, notebook.library.customOptions));
const groups = computed(() => (isGrouped(options.value) ? options.value : null));
// une valeur qui n'est dans aucune liste reste affichée en tête
const valueOutsideList = computed(() => !!props.value && !listContains(options.value, props.value));
</script>

<template>
  <select @change="emit('choose', ($event.target as HTMLSelectElement).value)">
    <option value="">—</option>
    <option v-if="valueOutsideList" selected>{{ value }}</option>
    <template v-if="groups">
      <optgroup v-for="[groupLabel, groupOptions] in groups" :key="groupLabel" :label="groupLabel">
        <option v-for="(option, index) in groupOptions" :key="index" :selected="option === value">{{ option }}</option>
      </optgroup>
    </template>
    <template v-else>
      <option v-for="(option, index) in (options as string[])" :key="index" :selected="option === value">{{ option }}</option>
    </template>
    <option :value="FREE_TEXT_CHOICE">Autre (texte libre)…</option>
  </select>
</template>
