<script setup lang="ts">
// Menu d'une cellule : liste avec recherche. Taper un nom absent de la liste
// propose « Ajouter » : il rejoint la liste pour les fois suivantes.
import { computed } from "vue";
import { isGrouped, optionsFor } from "../domain/options";
import { notebook } from "../stores/notebook";

const props = defineProps<{ source: string; value: string }>();
const emit = defineEmits<{ choose: [value: string]; create: [value: string] }>();

type MenuItem = string | { type: "label"; label: string };

/** Les groupes deviennent des titres dans la liste. */
const items = computed<MenuItem[] | MenuItem[][]>(() => {
  const options = optionsFor(props.source, notebook.library.customOptions);
  if (!isGrouped(options)) return options;
  return options.map(([groupLabel, groupOptions]) => [...(groupLabel ? [{ type: "label" as const, label: groupLabel }] : []), ...groupOptions]);
});
</script>

<template>
  <USelectMenu :model-value="value || undefined" :items="items" size="xs" placeholder="—" :search-input="{ placeholder: 'Chercher ou ajouter…' }"
    :clear="{ 'aria-label': 'Effacer' }" create-item :ui="{ content: 'min-w-64' }" @update:model-value="emit('choose', ($event as string | null) || '')" @create="emit('create', $event)" />
</template>
