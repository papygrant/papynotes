// Fiches : intégrées (data/presets.ts) ou enregistrées par l'utilisateur.
import { BLOCKS_BY_ID } from "../data/blocks";
import { ALWAYS_CHECKS, BLANK_FICHE, DEFAULT_FICHE, PRESETS } from "../data/presets";
import type { Fiche, FicheRow, NoteRow, SavedLibrary, Seed } from "./types";

/** Fiches proposées : celles d'origine non supprimées, puis celles de l'utilisateur par ordre alphabétique. */
export function listFicheNames(library: SavedLibrary): string[] {
  const userFiches = Object.keys(library.fiches).filter(name => !PRESETS[name]).sort();
  return [...Object.keys(PRESETS).filter(name => !library.hiddenPresets.includes(name)), ...userFiches];
}

/** Une fiche enregistrée par l'utilisateur, sinon la fiche intégrée (Standard si le nom est inconnu). */
export function getFiche(library: SavedLibrary, name: string): Fiche {
  const saved = library.fiches[name];
  if (saved) return saved;
  const preset = PRESETS[name] || PRESETS[DEFAULT_FICHE];
  const alwaysChecks = ALWAYS_CHECKS[preset.alwaysChecksFrom || name];
  return {
    visibleBlocks: [...preset.visibleBlocks],
    twoPlayers: preset.twoPlayers,
    rowsByBlock: alwaysChecks ? { always: alwaysChecks.map(check => ({ values: { check }, freeText: {} })) } : {},
  };
}

export const ficheColumnsOf = (blockId: string): string[] => BLOCKS_BY_ID[blockId]?.ficheColumns || [];

/** Garde la structure de la seed (blocs, lignes, colonnes de fiche) sans les réponses. */
export function ficheFromSeed(seed: Seed): Fiche {
  const rowsByBlock: Record<string, FicheRow[]> = {};
  for (const blockId of seed.visibleBlocks) {
    const rows = seed.rowsByBlock[blockId];
    if (!rows || BLOCKS_BY_ID[blockId].isFreeText) continue;
    rowsByBlock[blockId] = rows.map(row => {
      const ficheRow: FicheRow = { values: {}, freeText: {} };
      for (const key of ficheColumnsOf(blockId)) {
        if (!row.values[key]) continue;
        ficheRow.values[key] = row.values[key];
        if (row.freeText[key]) ficheRow.freeText[key] = true;
      }
      return ficheRow;
    });
  }
  return { visibleBlocks: [...seed.visibleBlocks], blockColumns: { ...seed.blockColumns }, twoPlayers: seed.twoPlayers, rowsByBlock };
}

/** Le bloc contient-il des réponses (autre chose que la structure de la fiche) ? */
export function hasAnswers(rows: NoteRow[] | undefined, blockId: string): boolean {
  const ficheColumns = ficheColumnsOf(blockId);
  return (rows || []).some(row => !!row.player || Object.entries(row.values).some(([key, value]) => value && !ficheColumns.includes(key)));
}

export const isBlankFiche = (name: string): boolean => name === BLANK_FICHE;
