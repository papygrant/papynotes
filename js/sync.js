// Enregistrement sur le compte quand la page tourne comme Artifact Claude
// (window.claude). Sur GitHub Pages, window.claude n'existe pas : rien ne
// se passe ici et tout reste dans le navigateur (store.js).
import { S, pending, migrate, onPersist, replaceState, saveLocal, hot } from "./store.js";
import { clearOptionCache } from "./options.js";
import { render } from "./render.js";
import { $ } from "./util.js";

let db = null, userId = null, timer = null;
const clone = o => JSON.parse(JSON.stringify(o));
const docPath = id => "data/users/" + userId + "/" + id;

async function flush() {
  if (!db || !userId) { $("status").textContent = "Sauvegardé dans ce navigateur"; return }
  const ids = [...pending.seeds]; pending.seeds.clear();
  const tpl = pending.templates; pending.templates = false;
  $("status").textContent = "Sauvegarde…";
  try {
    for (const id of ids) {
      const s = S.sessions[id], ref = db.doc(docPath(id));
      if (s) await ref.set(clone(s)); else await ref.delete();
    }
    if (tpl) await db.doc(docPath("_templates")).set({ kind: "templates", t: clone(S.templates), c: clone(S.custom), updated: S.tplUpdated });
    $("status").textContent = "Sauvegardé";
  } catch (e) {
    ids.forEach(i => pending.seeds.add(i));
    if (tpl) pending.templates = true;
    $("status").textContent = "Échec de sauvegarde, gardé dans ce navigateur";
  }
}

// après chaque enregistrement local, envoi groupé au bout de 700 ms
onPersist(() => { clearTimeout(timer); timer = setTimeout(flush, 700) });

export function startSync() {
  hot?.ready?.(d => { if (d?.S?.sessions && d.S.sessions[d.S.cur]) { replaceState(d.S); render() } });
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
    $("status").title = "Tes seeds et tes fiches sont enregistrées sur ton compte et restent privées.";
    const snap = await db.collection("data/users/" + id).get();
    if (snap.metadata?.fromCache && !snap.docs.length) return;
    let changed = false;
    const remote = new Set();
    for (const doc of snap.docs) {
      const r = doc.data();
      if (!r) continue;
      if (r.kind === "templates") {
        if ((r.updated || 0) > (S.tplUpdated || 0)) {
          S.templates = clone(r.t || {}); S.custom = clone(r.c || {});
          clearOptionCache(); S.tplUpdated = r.updated; changed = true;
        } else if ((r.updated || 0) < (S.tplUpdated || 0)) pending.templates = true;
        remote.add("_templates");
        continue;
      }
      if (!r.id) continue;
      remote.add(r.id);
      const l = S.sessions[r.id];
      if (!l || (r.updated || 0) > (l.updated || 0)) { S.sessions[r.id] = migrate(clone(r)); changed = true }
    }
    if (!remote.has("_templates") && (Object.keys(S.templates).length || Object.keys(S.custom).length)) pending.templates = true;
    Object.keys(S.sessions).forEach(k => { if (!remote.has(k)) pending.seeds.add(k) });
    if (changed) { if (!S.sessions[S.cur]) S.cur = Object.keys(S.sessions)[0]; saveLocal(); render() }
    flush();
  } catch (e) { $("status").textContent = "Sauvegardé dans ce navigateur" }
}
