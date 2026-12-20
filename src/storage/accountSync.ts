// Enregistrement des fiches sur le compte quand la page tourne comme Artifact
// Claude. Sur GitHub Pages il n'y a pas de compte : rien ne se passe ici.
//
// Document du compte : data/users/<id>/_templates =
//   { kind: "templates", t: {nom: fiche}, c: {liste: [choix]}, h: [fiches d'origine supprimées], updated }
// Les autres documents sont d'anciennes seeds enregistrées : on les efface.
import type { SavedLibrary } from "../domain/types";
import { claudeHost, type HostDatabase } from "./claudeHost";
import { readLibrary, writeLibrary } from "./storedFormat";

const SEND_DELAY_MS = 700;
const LIBRARY_DOC = "_templates";

export interface AccountSyncHooks {
  getLibrary(): SavedLibrary;
  /** Le compte a une bibliothèque plus récente : la remplacer. */
  replaceLibrary(library: SavedLibrary): void;
  setStatus(text: string): void;
  setStatusTooltip(text: string): void;
}

export function createAccountSync(hooks: AccountSyncHooks) {
  let database: HostDatabase | null = null;
  let userId: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let libraryToSend = false;
  const oldSeedsToDelete = new Set<string>();
  const docPath = (id: string) => "data/users/" + userId + "/" + id;

  async function send(): Promise<void> {
    if (!database || !userId) return;
    const seedIds = [...oldSeedsToDelete]; oldSeedsToDelete.clear();
    const sendLibrary = libraryToSend; libraryToSend = false;
    if (!seedIds.length && !sendLibrary) return;
    hooks.setStatus("Sauvegarde…");
    try {
      for (const id of seedIds) await database.doc(docPath(id)).delete();
      if (sendLibrary) {
        const stored = writeLibrary(hooks.getLibrary());
        await database.doc(docPath(LIBRARY_DOC)).set({ kind: "templates", t: stored.templates, c: stored.custom, h: stored.hidden, updated: stored.tplUpdated });
      }
      hooks.setStatus("Fiches enregistrées");
    } catch {
      seedIds.forEach(id => oldSeedsToDelete.add(id));
      if (sendLibrary) libraryToSend = true;
      hooks.setStatus("Échec d'envoi des fiches, gardées dans ce navigateur");
    }
  }

  /** À appeler après chaque modification : envoi groupé un peu plus tard (tout de suite si `now`). */
  function scheduleSend(libraryChanged: boolean, now = false): void {
    if (libraryChanged) libraryToSend = true;
    clearTimeout(timer);
    if (now) void send(); else timer = setTimeout(send, SEND_DELAY_MS);
  }

  // la page se ferme ou passe en arrière-plan : envoyer ce qui attend
  window.addEventListener("pagehide", () => { if (libraryToSend) { clearTimeout(timer); void send() } });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && libraryToSend) { clearTimeout(timer); void send() } });

  /** Au chargement : récupère la bibliothèque du compte si elle est plus récente, puis envoie le reste. */
  async function start(): Promise<void> {
    try {
      const host = claudeHost();
      const [db, user] = await Promise.all([host?.use?.("db"), host?.use?.("user")]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      database = db; userId = id;
      hooks.setStatusTooltip("Tes fiches et tes ajouts aux listes sont enregistrés sur ton compte. La seed en cours n'est pas enregistrée.");
      const snapshot = await db.collection("data/users/" + id).get();
      if (snapshot.metadata?.fromCache && !snapshot.docs.length) return;
      let foundLibrary = false;
      for (const doc of snapshot.docs) {
        const data = doc.data();
        if (!data) continue;
        if (data.kind === "templates") {
          foundLibrary = true;
          const local = hooks.getLibrary(), remoteUpdatedAt = data.updated || 0;
          if (remoteUpdatedAt > local.updatedAt) hooks.replaceLibrary(readLibrary({ templates: data.t, custom: data.c, hidden: data.h, tplUpdated: remoteUpdatedAt }));
          else if (remoteUpdatedAt < local.updatedAt) libraryToSend = true;
          continue;
        }
        oldSeedsToDelete.add(doc.id || data.id);
      }
      const local = hooks.getLibrary();
      if (!foundLibrary && (Object.keys(local.fiches).length || Object.keys(local.customOptions).length || local.hiddenPresets.length)) libraryToSend = true;
      await send();
    } catch { /* pas de compte joignable : tout reste dans le navigateur */ }
  }

  return { start, scheduleSend };
}
