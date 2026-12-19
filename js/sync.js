// Enregistrement sur le compte quand la page tourne comme Artifact Claude
// (window.claude). Sur GitHub Pages, window.claude n'existe pas : rien ne
// se passe ici et tout reste dans le navigateur (store.js).
import { S, pending, onPersist, replaceState, saveLocal, hot } from "./store.js";
import { clearOptionCache } from "./options.js";
import { render } from "./render.js";
import { $ } from "./util.js";

let db = null, userId = null, timer = null;
const clone = o => JSON.parse(JSON.stringify(o));
const docPath = id => "data/users/" + userId + "/" + id;

async function flush() {
  if (!db || !userId) return;
  const ids = [...pending.seeds]; pending.seeds.clear(); // seeds à effacer du compte
  const tpl = pending.templates; pending.templates = false;
  if (!ids.length && !tpl) return;
  $("status").textContent = "Sauvegarde…";
  try {
    for (const id of ids) {
      await db.doc(docPath(id)).delete();
    }
    if (tpl) await db.doc(docPath("_templates")).set({ kind: "templates", t: clone(S.templates), c: clone(S.custom), h: [...S.hidden], updated: S.tplUpdated });
    $("status").textContent = "Fiches enregistrées";
  } catch (e) {
    ids.forEach(i => pending.seeds.add(i));
    if (tpl) pending.templates = true;
    $("status").textContent = "Échec d'envoi des fiches, gardées dans ce navigateur";
  }
}

// après chaque enregistrement local, envoi groupé au bout de 700 ms
onPersist(() => { clearTimeout(timer); timer = setTimeout(flush, 700) });

export function startSync() {
  hot?.ready?.(d => { if (d?.S?.sessions && d.S.sessions[d.S.cur]) { replaceState(d.S); saveLocal(); render() } });
  pull();
}

// au chargement : récupère ce qui est plus récent sur le compte, puis envoie le reste
async function pull() {
  try {
    const [d, u] = await Promise.all([window.claude?.use?.("db"), window.claude?.use?.("user")]);
    if (!d || !u) return;
    const id = await u.id();
    if (!id) return;
    db = d; userId = id;
    $("status").title = "Tes fiches et tes ajouts aux listes sont enregistrés sur ton compte. La seed en cours n'est pas enregistrée.";
    const snap = await db.collection("data/users/" + id).get();
    if (snap.metadata?.fromCache && !snap.docs.length) return;
    let changed = false;
    const remote = new Set();
    for (const doc of snap.docs) {
      const r = doc.data();
      if (!r) continue;
      if (r.kind === "templates") {
        if ((r.updated || 0) > (S.tplUpdated || 0)) {
          S.templates = clone(r.t || {}); S.custom = clone(r.c || {}); S.hidden = [...(r.h || [])];
          clearOptionCache(); S.tplUpdated = r.updated; changed = true;
        } else if ((r.updated || 0) < (S.tplUpdated || 0)) pending.templates = true;
        remote.add("_templates");
        continue;
      }
      // anciennes seeds enregistrées sur le compte : à effacer
      pending.seeds.add(doc.id || r.id);
    }
    if (!remote.has("_templates") && (Object.keys(S.templates).length || Object.keys(S.custom).length || S.hidden.length)) pending.templates = true;
    if (changed) { saveLocal(); render() }
    flush();
  } catch (e) {}
}
