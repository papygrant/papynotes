// Recherche « Où est… » dans la seed en cours.
import { BLOCKS } from "../data/blocks";
import type { Seed } from "./types";

export interface SearchResult {
  /** Texte affiché : « Bloc : valeur → valeur (J1) ». */
  label: string;
  /** Ligne trouvée, à encadrer (absente pour les notes libres). */
  rowId?: string;
}

export const MAX_SEARCH_RESULTS = 14;

export function searchSeed(seed: Seed, rawQuery: string): SearchResult[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];
  const results: SearchResult[] = [];
  for (const block of BLOCKS) {
    if (!seed.visibleBlocks.includes(block.id)) continue;
    for (const row of seed.rowsByBlock[block.id] || []) {
      const values = block.columns.map(column => row.values[column.key]).filter(Boolean);
      // une ligne fixe sans réponse ne contient que son libellé : on l'ignore
      const minimumValues = block.fixedRows ? 1 : 0;
      if (values.length > minimumValues && values.some(value => String(value).toLowerCase().includes(query))) {
        results.push({ label: `${block.title} : ${values.join(" → ")}${row.player ? " (" + row.player + ")" : ""}`, rowId: row.id });
      }
    }
  }
  if (seed.freeNotes.toLowerCase().includes(query)) results.push({ label: "Notes libres" });
  return results;
}
