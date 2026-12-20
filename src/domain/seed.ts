// La seed en cours : création, changement de fiche, blocs affichés.
import { BLOCKS_BY_ID } from "../data/blocks";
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

/** Blocs à lignes libres : il reste toujours une ligne vide à la fin pour la note suivante. */
const KEEPS_EMPTY_LAST_ROW = (blockId: string): boolean => {
  const block = BLOCKS_BY_ID[blockId];
  return !!block && !block.isFreeText && !block.fixedRows && blockId !== "always"; // Always : ses checks viennent de la fiche
};
export function keepEmptyLastRows(seed: Seed): void {
  for (const blockId of seed.visibleBlocks) {
    if (!KEEPS_EMPTY_LAST_ROW(blockId)) continue;
    const rows = seed.rowsByBlock[blockId] || (seed.rowsByBlock[blockId] = []);
    const last = rows[rows.length - 1];
    if (!last || Object.values(last.values).some(Boolean)) rows.push(createRow());
  }
}

/** Passe la seed sur une fiche. Les blocs qui ont déjà des réponses les gardent. */
export function applyFiche(seed: Seed, library: SavedLibrary, ficheName: string): void {
  const fiche = getFiche(library, ficheName);
  seed.ficheName = ficheName;
  seed.visibleBlocks = [...fiche.visibleBlocks];
  seed.blockColumns = { ...(fiche.blockColumns || {}) };
  seed.twoPlayers = fiche.twoPlayers;
  for (const [blockId, ficheRows] of Object.entries(fiche.rowsByBlock || {})) {
    if (!hasAnswers(seed.rowsByBlock[blockId], blockId)) seed.rowsByBlock[blockId] = ficheRows.map(row => createRow(row.values, row.freeText));
  }
  addStartRows(seed);
}

export function createSeed(library: SavedLibrary, ficheName: string): Seed {
  const seed: Seed = {
    id: createId(), name: ficheName + " " + todayLabel(), ficheName, visibleBlocks: [], blockColumns: {}, twoPlayers: false,
    createdAt: Date.now(), updatedAt: Date.now(), settingsSummary: "", player1Name: "", player2Name: "", freeNotes: "", rowsByBlock: {},
  };
  applyFiche(seed, library, ficheName);
  return seed;
}

/** Affiche ou retire un bloc. L'ordre de visibleBlocks est l'ordre d'affichage : un bloc ajouté va à la fin. */
export function setBlockVisible(seed: Seed, blockId: string, visible: boolean): void {
  if (!BLOCKS_BY_ID[blockId] || seed.visibleBlocks.includes(blockId) === visible) return;
  const others = seed.visibleBlocks.filter(id => id !== blockId);
  if (!visible) { const { [blockId]: _removed, ...columns } = seed.blockColumns; seed.blockColumns = columns }
  seed.visibleBlocks = visible ? [...others, blockId] : others;
  addStartRows(seed);
}

/**
 * Glisser-déposer : le bloc rejoint une colonne, avant ou après `targetId` (ou en
 * bas de la colonne sans cible). `layout` est la colonne actuelle de chaque bloc
 * affiché : on la fige pour que les autres blocs ne bougent pas.
 */
export function placeBlock(seed: Seed, movedId: string, column: number, targetId: string | null, layout: Record<string, number>): void {
  if (!seed.visibleBlocks.includes(movedId)) return;
  seed.blockColumns = { ...layout, [movedId]: column };
  if (targetId) { moveBlockBefore(seed, movedId, targetId); return }
  seed.visibleBlocks = [...seed.visibleBlocks.filter(id => id !== movedId), movedId];
}

/** Déplace un bloc à la place d'un autre dans l'ordre des blocs. */
export function moveBlockBefore(seed: Seed, movedId: string, targetId: string): void {
  const from = seed.visibleBlocks.indexOf(movedId), to = seed.visibleBlocks.indexOf(targetId);
  if (from < 0 || to < 0 || from === to) return;
  const order = seed.visibleBlocks.filter(id => id !== movedId);
  // vers le bas : se place après la cible ; vers le haut : avant
  order.splice(order.indexOf(targetId) + (from < to ? 1 : 0), 0, movedId);
  seed.visibleBlocks = order;
}

/** Le nom par défaut d'une seed suit sa fiche : « Standard 19/12 » devient « RSL 19/12 ». */
export function renameAfterFiche(seed: Seed, newFicheName: string): void {
  if (seed.name.startsWith(seed.ficheName + " ") && / \d\d\/\d\d$/.test(seed.name)) {
    seed.name = newFicheName + seed.name.slice(seed.ficheName.length);
  }
}
