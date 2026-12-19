// Traduction entre le modèle en mémoire (domain/types.ts) et le format
// enregistré. Le format enregistré est celui des premières versions de l'outil :
// il est gardé tel quel pour relire les fiches déjà enregistrées dans les
// navigateurs et sur les comptes. Toute évolution passe par ce fichier.
//
//   bibliothèque (localStorage "ootnotes.v1")
//     { templates: {nom: fiche}, custom: {liste: [choix]}, hidden: [noms], tplUpdated }
//   fiche  { on: [blocs], players, rows: {bloc: [ligne]} }
//   seed   { id, v: 3, name, preset, on, players, created, updated, stext, p1, p2, notes, b: {bloc: [ligne]} }
//   ligne  { id, done, pl, <storedKey de colonne>: valeur, _<storedKey>: 1 si texte libre }
import { BLOCKS_BY_ID } from "../data/blocks";
import { BLANK_FICHE, DEFAULT_FICHE, PRESETS } from "../data/presets";
import { createSeed } from "../domain/seed";
import { PLAYERS, type Fiche, type FicheRow, type NoteRow, type Player, type SavedLibrary, type Seed } from "../domain/types";

export const SEED_FORMAT_VERSION = 3;

type StoredRow = Record<string, unknown>;
type StoredRows = Record<string, StoredRow[]>;
export interface StoredFiche { on: string[]; cols?: Record<string, number>; players: boolean; rows: StoredRows }
export interface StoredSeed {
  id: string; v: number; name: string; preset: string; on: string[]; cols?: Record<string, number>; players: boolean;
  created: number; updated: number; stext: string; p1: string; p2: string; notes: string; b: StoredRows;
}
export interface StoredLibrary { templates: Record<string, StoredFiche>; custom: Record<string, string[]>; hidden: string[]; tplUpdated: number }

const text = (value: unknown): string => (value == null ? "" : String(value));
const knownBlocks = (ids: unknown): string[] => (Array.isArray(ids) ? ids.filter(id => BLOCKS_BY_ID[id]) : []);
const blockColumns = (cols: unknown): Record<string, number> =>
  Object.fromEntries(Object.entries(cols && typeof cols === "object" ? cols : {}).filter(([id, column]) => BLOCKS_BY_ID[id] && Number.isInteger(column) && (column as number) >= 0));

// ---------- lignes ----------
function readRowContent(blockId: string, stored: StoredRow): FicheRow {
  const content: FicheRow = { values: {}, freeText: {} };
  for (const column of BLOCKS_BY_ID[blockId].columns) {
    if (stored[column.storedKey] != null) content.values[column.key] = text(stored[column.storedKey]);
    if (stored["_" + column.storedKey]) content.freeText[column.key] = true;
  }
  return content;
}

function writeRowContent(blockId: string, content: FicheRow, stored: StoredRow): StoredRow {
  for (const column of BLOCKS_BY_ID[blockId].columns) {
    if (content.values[column.key] != null) stored[column.storedKey] = content.values[column.key];
    if (content.freeText[column.key]) stored["_" + column.storedKey] = 1;
  }
  return stored;
}

function readRows<T>(rows: unknown, read: (blockId: string, row: StoredRow) => T): Record<string, T[]> {
  const result: Record<string, T[]> = {};
  if (!rows || typeof rows !== "object") return result;
  for (const [blockId, blockRows] of Object.entries(rows as StoredRows)) {
    if (BLOCKS_BY_ID[blockId] && Array.isArray(blockRows)) result[blockId] = blockRows.map(row => read(blockId, row || {}));
  }
  return result;
}

function readNoteRow(blockId: string, stored: StoredRow): NoteRow {
  const player = PLAYERS.includes(stored.pl as Player) ? (stored.pl as Player) : "";
  return { id: text(stored.id), done: !!stored.done, player, ...readRowContent(blockId, stored) };
}

function writeNoteRow(blockId: string, row: NoteRow): StoredRow {
  const stored: StoredRow = { id: row.id };
  if (row.done) stored.done = true;
  if (row.player) stored.pl = row.player;
  return writeRowContent(blockId, row, stored);
}

// ---------- fiches ----------
export function readFiche(stored: Partial<StoredFiche>): Fiche {
  return { visibleBlocks: knownBlocks(stored.on), blockColumns: blockColumns(stored.cols), twoPlayers: !!stored.players, rowsByBlock: readRows(stored.rows, readRowContent) };
}

export function writeFiche(fiche: Fiche): StoredFiche {
  const rows: StoredRows = {};
  for (const [blockId, blockRows] of Object.entries(fiche.rowsByBlock)) rows[blockId] = blockRows.map(row => writeRowContent(blockId, row, {}));
  const stored: StoredFiche = { on: [...fiche.visibleBlocks], players: fiche.twoPlayers, rows };
  if (Object.keys(fiche.blockColumns || {}).length) stored.cols = { ...fiche.blockColumns };
  return stored;
}

// ---------- seeds ----------
export function readSeed(stored: Partial<StoredSeed> & { settings?: string }, library: SavedLibrary): Seed {
  if ((stored.v || 0) < SEED_FORMAT_VERSION) {
    // très anciennes seeds (avant les blocs) : on repart de leur fiche en gardant le texte
    const seed = createSeed(library, stored.preset && PRESETS[stored.preset] ? stored.preset : DEFAULT_FICHE);
    return {
      ...seed, id: stored.id || seed.id, name: stored.name || seed.name, createdAt: stored.created || seed.createdAt,
      updatedAt: stored.updated || Date.now(), freeNotes: stored.notes || "", settingsSummary: stored.settings || "",
      player1Name: stored.p1 || "", player2Name: stored.p2 || "", twoPlayers: !!stored.players,
    };
  }
  return {
    id: text(stored.id),
    name: text(stored.name),
    ficheName: stored.preset === "Perso" ? BLANK_FICHE : text(stored.preset),
    visibleBlocks: knownBlocks(stored.on),
    blockColumns: blockColumns(stored.cols),
    twoPlayers: !!stored.players,
    createdAt: stored.created || 0,
    updatedAt: stored.updated || 0,
    settingsSummary: text(stored.stext),
    player1Name: text(stored.p1),
    player2Name: text(stored.p2),
    freeNotes: text(stored.notes),
    rowsByBlock: readRows(stored.b, readNoteRow),
  };
}

export function writeSeed(seed: Seed): StoredSeed {
  const b: StoredRows = {};
  for (const [blockId, rows] of Object.entries(seed.rowsByBlock)) b[blockId] = rows.map(row => writeNoteRow(blockId, row));
  const stored: StoredSeed = {
    id: seed.id, v: SEED_FORMAT_VERSION, name: seed.name, preset: seed.ficheName, on: [...seed.visibleBlocks], players: seed.twoPlayers,
    created: seed.createdAt, updated: seed.updatedAt, stext: seed.settingsSummary, p1: seed.player1Name, p2: seed.player2Name, notes: seed.freeNotes, b,
  };
  if (Object.keys(seed.blockColumns).length) stored.cols = { ...seed.blockColumns };
  return stored;
}

// ---------- bibliothèque ----------
export function readLibrary(stored: Partial<StoredLibrary> | null | undefined): SavedLibrary {
  const fiches: Record<string, Fiche> = {};
  for (const [name, fiche] of Object.entries(stored?.templates || {})) fiches[name] = readFiche(fiche || {});
  return {
    fiches,
    customOptions: { ...(stored?.custom || {}) },
    hiddenPresets: [...(stored?.hidden || [])],
    updatedAt: stored?.tplUpdated || 0,
  };
}

export function writeLibrary(library: SavedLibrary): StoredLibrary {
  const templates: Record<string, StoredFiche> = {};
  for (const [name, fiche] of Object.entries(library.fiches)) templates[name] = writeFiche(fiche);
  return { templates, custom: JSON.parse(JSON.stringify(library.customOptions)), hidden: [...library.hiddenPresets], tplUpdated: library.updatedAt };
}
