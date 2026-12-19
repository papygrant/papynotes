// État de l'interface qui n'est pas enregistré : recherche, sélecteur d'objets.
import { computed, reactive, ref } from "vue";
import { searchSeed } from "../domain/search";
import { notebook } from "./notebook";

export interface CellAddress { blockId: string; rowId: string; columnKey: string }

export const ui = reactive({
  searchQuery: "",
  /** Cellule dont le sélecteur d'objets est ouvert, et le bouton qui l'a ouvert. */
  picker: null as (CellAddress & { anchor: HTMLElement }) | null,
});

/** Bloc en cours de déplacement (glisser-déposer). */
export const draggedBlockId = ref("");

export const searchResults = computed(() => searchSeed(notebook.seed, ui.searchQuery));
export const highlightedRowIds = computed(() => new Set(searchResults.value.map(result => result.rowId).filter(Boolean)));
