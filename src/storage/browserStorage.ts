// Enregistrement dans le navigateur.
// - La bibliothèque (fiches, ajouts aux listes) : localStorage, gardée.
// - La seed en cours : sessionStorage, pour survivre à un rechargement ;
//   elle disparaît quand on ferme l'onglet (choix de l'utilisateur).
import type { SavedLibrary, Seed } from "../domain/types";
import { readLibrary, readSeed, writeLibrary, writeSeed } from "./storedFormat";

const LIBRARY_KEY = "ootnotes.v1";
const SEED_KEY = "ootnotes.seed";

function readJson(storage: Storage, key: string): any {
  try { const raw = storage.getItem(key); return raw ? JSON.parse(raw) : null } catch { return null }
}
function writeJson(storage: Storage, key: string, value: unknown): void {
  try { storage.setItem(key, JSON.stringify(value)) } catch { /* stockage plein ou interdit : on continue sans */ }
}

export const loadLibrary = (): SavedLibrary => readLibrary(readJson(localStorage, LIBRARY_KEY));

export function loadSeed(library: SavedLibrary): Seed | null {
  const stored = readJson(sessionStorage, SEED_KEY);
  try { return stored ? readSeed(stored, library) : null } catch { return null }
}

/** Écrit la bibliothèque seule : les anciennes versions y gardaient aussi les seeds, ainsi effacées. */
export const saveLibrary = (library: SavedLibrary): void => writeJson(localStorage, LIBRARY_KEY, writeLibrary(library));
export const saveSeed = (seed: Seed): void => writeJson(sessionStorage, SEED_KEY, writeSeed(seed));
