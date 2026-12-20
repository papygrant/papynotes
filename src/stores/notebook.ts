// État de l'application et toutes les actions qui le modifient.
// Les composants lisent `notebook` et appellent ces actions ; ils ne modifient
// jamais l'état directement. Chaque action enregistre ce qui a changé.
import { reactive } from "vue";
import { BLANK_FICHE, DEFAULT_FICHE, PRESETS } from "../data/presets";
import { TWO_PLAYERS_SETTING } from "../data/blocks";
import { ficheFromSeed, listFicheNames } from "../domain/fiche";
import { addCustomOption } from "../domain/options";
import { applyFiche, createRow, createSeed, findRow, renameAfterFiche, setBlockVisible, placeBlock } from "../domain/seed";
import type { Player, SavedLibrary, Seed } from "../domain/types";
import { createAccountSync } from "../storage/accountSync";
import { loadLibrary, loadSeed, saveLibrary, saveSeed } from "../storage/browserStorage";
import { claudeHost } from "../storage/claudeHost";
import { readLibrary, readSeed, writeLibrary, writeSeed, type StoredLibrary, type StoredSeed } from "../storage/storedFormat";

const UNDO_LIMIT = 60;
export const DEFAULT_STATUS = "Seed non enregistrée";
const DEFAULT_STATUS_TOOLTIP = "Les fiches et les ajouts aux listes sont gardés dans ce navigateur. La seed en cours n'est pas enregistrée : elle disparaît quand tu fermes l'onglet.";

/**
 * Une fiche enregistrée après la dernière modification de la seed (dans un autre
 * onglet, ou avant de rouvrir la page) remplace les blocs et leur emplacement de
 * la seed. Les lignes déjà remplies sont gardées.
 */
function followNewerFiche(seed: Seed, library: SavedLibrary): void {
  if (library.updatedAt > seed.updatedAt && listFicheNames(library).includes(seed.ficheName)) applyFiche(seed, library, seed.ficheName);
}

function initialState() {
  const library = loadLibrary();
  const loaded = loadSeed(library);
  if (loaded) followNewerFiche(loaded, library);
  const seed = loaded || createSeed(library, DEFAULT_FICHE);
  return { library, seed, status: DEFAULT_STATUS, statusTooltip: DEFAULT_STATUS_TOOLTIP };
}

export const notebook = reactive(initialState());

const undoStack: string[] = [];

// ---------- enregistrement ----------
const accountSync = createAccountSync({
  getLibrary: () => notebook.library,
  replaceLibrary: library => { notebook.library = library; saveLibrary(library) },
  setStatus: text => { notebook.status = text },
  setStatusTooltip: text => { notebook.statusTooltip = text },
});

/** Forme gardée par l'hôte Artifact lors d'un rechargement (même format qu'avant). */
interface HotSnapshot { S: StoredLibrary & { sessions: Record<string, StoredSeed>; cur: string } }
const hot = claudeHost()?.hot as import("../storage/claudeHost").HostHotReload<HotSnapshot> | undefined;

function save(libraryChanged = false): void {
  saveLibrary(notebook.library);
  saveSeed(notebook.seed);
  hot?.snapshot?.(() => ({ S: { ...writeLibrary(notebook.library), sessions: { [notebook.seed.id]: writeSeed(notebook.seed) }, cur: notebook.seed.id } }));
  // une fiche enregistrée ou supprimée part tout de suite sur le compte
  accountSync.scheduleSend(libraryChanged, libraryChanged);
}

// Fiche enregistrée dans un autre onglet : cet onglet la reprend tout de suite.
if (typeof window !== "undefined") window.addEventListener("storage", event => {
  if (event.storageArea !== localStorage || event.key !== "ootnotes.v1") return;
  notebook.library = loadLibrary();
  followNewerFiche(notebook.seed, notebook.library);
  saveSeed(notebook.seed);
});

function markLibraryChanged(): void {
  notebook.library.updatedAt = Date.now();
}

/** La seed a changé : date de modification, puis enregistrement. */
function seedChanged(): void {
  notebook.seed.updatedAt = Date.now();
  save();
}

// ---------- annulation ----------
export function rememberForUndo(): void {
  undoStack.push(JSON.stringify(notebook.seed));
  if (undoStack.length > UNDO_LIMIT) undoStack.shift();
}

/** Toute modification de la seed passe par ici : annulable et enregistrée. */
function changeSeed(mutate: (seed: Seed) => void): void {
  rememberForUndo();
  mutate(notebook.seed);
  seedChanged();
}

export function undo(): void {
  const previous = undoStack.pop();
  if (!previous) return;
  notebook.seed = JSON.parse(previous);
  save();
}

// ---------- lignes ----------
export function setCellValue(blockId: string, rowId: string, columnKey: string, value: string): void {
  changeSeed(seed => { const row = findRow(seed, blockId, rowId); if (row) row.values[columnKey] = value });
}

/** Passe une cellule en saisie libre (choix « Autre (texte libre)… »). */
export function switchCellToFreeText(blockId: string, rowId: string, columnKey: string): void {
  changeSeed(seed => { const row = findRow(seed, blockId, rowId); if (!row) return; row.values[columnKey] = ""; row.freeText[columnKey] = true });
}

/** Choix d'un objet dans le sélecteur ; "" efface la cellule. */
export function chooseItem(blockId: string, rowId: string, columnKey: string, item: string): void {
  changeSeed(seed => { const row = findRow(seed, blockId, rowId); if (!row) return; row.values[columnKey] = item; delete row.freeText[columnKey] });
}

/** Frappe dans un champ texte : modifie sans nouvelle étape d'annulation (voir typingSession). */
export function typeCellValue(blockId: string, rowId: string, columnKey: string, value: string): void {
  const row = findRow(notebook.seed, blockId, rowId);
  if (!row) return;
  row.values[columnKey] = value;
  seedChanged();
}

/** Saisie libre validée : rejoint la liste ; une cellule remplie revient au menu. */
export function commitFreeText(blockId: string, rowId: string, columnKey: string, sourceKey: string, rawValue: string): void {
  const libraryChanged = addCustomOption(notebook.library, sourceKey, rawValue);
  if (libraryChanged) markLibraryChanged();
  const value = rawValue.trim();
  if (!value) { save(libraryChanged); return }
  rememberForUndo();
  const row = findRow(notebook.seed, blockId, rowId);
  if (row) { row.values[columnKey] = value; delete row.freeText[columnKey] }
  notebook.seed.updatedAt = Date.now();
  save(libraryChanged);
}

export function setRowPlayer(blockId: string, rowId: string, player: Player | ""): void {
  changeSeed(seed => { const row = findRow(seed, blockId, rowId); if (row) row.player = player });
}

export function toggleRowDone(blockId: string, rowId: string): void {
  changeSeed(seed => { const row = findRow(seed, blockId, rowId); if (row) row.done = !row.done });
}

export function deleteRow(blockId: string, rowId: string): void {
  changeSeed(seed => { const rows = seed.rowsByBlock[blockId] || []; const index = rows.findIndex(row => row.id === rowId); if (index >= 0) rows.splice(index, 1) });
}

/** Ajoute une ligne vide et renvoie son identifiant. */
export function addRow(blockId: string): string {
  const row = createRow();
  changeSeed(seed => { (seed.rowsByBlock[blockId] || (seed.rowsByBlock[blockId] = [])).push(row) });
  return row.id;
}

// ---------- blocs et settings ----------
export function showBlock(blockId: string, visible: boolean): void {
  changeSeed(seed => setBlockVisible(seed, blockId, visible));
}

/** Glisser-déposer : place un bloc à l'endroit d'un autre (`layout` : colonne actuelle de chaque bloc). */
export function moveBlock(movedId: string, targetId: string, layout: Record<string, number>): void {
  if (layout[targetId] === undefined) return;
  changeSeed(seed => placeBlock(seed, movedId, layout[targetId], targetId, layout));
}

/** Glisser-déposer : met un bloc en bas d'une colonne. */
export function moveBlockToColumn(movedId: string, column: number, layout: Record<string, number>): void {
  changeSeed(seed => placeBlock(seed, movedId, column, null, layout));
}

/** Case de la fenêtre Settings : un bloc, ou « Deux joueurs ». */
export function setSetting(settingId: string, checked: boolean): void {
  changeSeed(seed => { if (settingId === TWO_PLAYERS_SETTING) seed.twoPlayers = checked; else setBlockVisible(seed, settingId, checked) });
}

type SeedTextField = "freeNotes" | "settingsSummary" | "player1Name" | "player2Name";
export function typeSeedText(field: SeedTextField, value: string): void {
  notebook.seed[field] = value;
  seedChanged();
}

// ---------- seed et fiches ----------
export const ficheNames = (): string[] => listFicheNames(notebook.library);

export function switchFiche(ficheName: string): void {
  changeSeed(seed => { renameAfterFiche(seed, ficheName); applyFiche(seed, notebook.library, ficheName) });
}

/** Repart d'une seed vide sur la fiche choisie (annulable). */
export function startNewSeed(ficheName: string): void {
  changeSeed(seed => { const fresh = createSeed(notebook.library, ficheName || DEFAULT_FICHE); Object.assign(seed, fresh, { id: seed.id }) });
}

export function saveFiche(name: string): void {
  const library = notebook.library;
  library.fiches[name] = ficheFromSeed(notebook.seed);
  library.hiddenPresets = library.hiddenPresets.filter(hidden => hidden !== name);
  markLibraryChanged();
  rememberForUndo();
  renameAfterFiche(notebook.seed, name);
  notebook.seed.ficheName = name;
  notebook.seed.updatedAt = Date.now();
  save(true);
  notebook.status = "Fiche « " + name + " » enregistrée";
}

/** Supprime une fiche ; une fiche d'origine est masquée (rétablissable). */
export function deleteFiche(name: string): void {
  const library = notebook.library;
  delete library.fiches[name];
  if (PRESETS[name] && !library.hiddenPresets.includes(name)) library.hiddenPresets.push(name);
  markLibraryChanged();
  save(true);
  notebook.status = "Fiche « " + name + " » supprimée";
}

export function restorePresets(): void {
  notebook.library.hiddenPresets = [];
  markLibraryChanged();
  save(true);
}

export const canDeleteFiche = (name: string): boolean => ficheNames().includes(name) && name !== BLANK_FICHE;

// ---------- démarrage ----------
export function startStorage(): void {
  // les anciennes versions gardaient les seeds dans localStorage : réécrire la bibliothèque les retire
  saveLibrary(notebook.library);
  saveSeed(notebook.seed);
  hot?.ready?.(saved => {
    const stored = saved?.S;
    if (!stored?.sessions?.[stored.cur]) return;
    // ne jamais revenir à des fiches plus anciennes que celles du navigateur
    const savedLibrary = readLibrary(stored);
    if (savedLibrary.updatedAt >= notebook.library.updatedAt) notebook.library = savedLibrary;
    notebook.seed = readSeed(stored.sessions[stored.cur], notebook.library);
    saveLibrary(notebook.library);
    saveSeed(notebook.seed);
  });
  accountSync.start();
}

export type { SavedLibrary };
