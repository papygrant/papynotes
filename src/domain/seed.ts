// La seed en cours : création, changement de fiche, blocs affichés.
import { BLOCKS, BLOCKS_BY_ID } from "../data/blocks";
import { createId, todayLabel } from "./ids";
import { getFiche, hasAnswers } from "./fiche";
import type { NoteRow, SavedLibrary, Seed } from "./types";

export const createRow = (values: Record<string, string> = {}, freeText: Record<string, true> = {}): NoteRow =>
  ({ id: createId(), done: false, player: "", values: { ...values }, freeText: { ...freeText } });

export const findRow = (seed: Seed, blockId: string, rowId: string): NoteRow | undefined =>
  (seed.rowsByBlock[blockId] || []).find(row => row.id === rowId);

/** Ajoute les lignes de départ des blocs affichés qui n'en ont pas, et les lignes fixes manquantes. */
export function addStartRows(seed: Seed): void {
  for (const blockId of seed.visibleBlocks) {
    const block = BLOCKS_BY_ID[blockId];
    if (!block || block.isFreeText) continue;
    const rows = seed.rowsByBlock[blockId] || (seed.rowsByBlock[blockId] = []);
    if (block.fixedRows) {
      const labelKey = block.columns[0].key;
      for (const label of block.fixedRows) if (!rows.some(row => row.values[labelKey] === label)) rows.push(createRow({ [labelKey]: label }));
      continue;
    }
    if (!rows.length) for (let i = 0; i < (block.startRows || 0); i++) rows.push(createRow());
  }
}

/** Passe la seed sur une fiche. Les blocs qui ont déjà des réponses les gardent. */
export function applyFiche(seed: Seed, library: SavedLibrary, ficheName: string): void {
  const fiche = getFiche(library, ficheName);
  seed.ficheName = ficheName;
  seed.visibleBlocks = [...fiche.visibleBlocks];
  seed.twoPlayers = fiche.twoPlayers;
  for (const [blockId, ficheRows] of Object.entries(fiche.rowsByBlock || {})) {
    if (!hasAnswers(seed.rowsByBlock[blockId], blockId)) seed.rowsByBlock[blockId] = ficheRows.map(row => createRow(row.values, row.freeText));
  }
  addStartRows(seed);
}

export function createSeed(library: SavedLibrary, ficheName: string): Seed {
  const seed: Seed = {
    id: createId(), name: ficheName + " " + todayLabel(), ficheName, visibleBlocks: [], twoPlayers: false,
    createdAt: Date.now(), updatedAt: Date.now(), settingsSummary: "", player1Name: "", player2Name: "", freeNotes: "", rowsByBlock: {},
  };
  applyFiche(seed, library, ficheName);
  return seed;
}

/** Affiche ou retire un bloc ; les blocs restent dans l'ordre de data/blocks.ts. */
export function setBlockVisible(seed: Seed, blockId: string, visible: boolean): void {
  const visibleIds = new Set(seed.visibleBlocks);
  if (visible) visibleIds.add(blockId); else visibleIds.delete(blockId);
  seed.visibleBlocks = BLOCKS.map(block => block.id).filter(id => visibleIds.has(id));
  addStartRows(seed);
}

/** Le nom par défaut d'une seed suit sa fiche : « Standard 19/12 » devient « RSL 19/12 ». */
export function renameAfterFiche(seed: Seed, newFicheName: string): void {
  if (seed.name.startsWith(seed.ficheName + " ") && / \d\d\/\d\d$/.test(seed.name)) {
    seed.name = newFicheName + seed.name.slice(seed.ficheName.length);
  }
}
